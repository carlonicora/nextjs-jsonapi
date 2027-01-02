import { EndpointCreator } from "../../core/endpoint/EndpointCreator";
import { ApiRequestDataTypeInterface } from "../../core/interfaces/ApiRequestDataTypeInterface";
import { Modules } from "../../core/registry/ModuleRegistry";
import { JsonApiGet } from "../../unified/JsonApiRequest";
import {
  getOfflineConfig,
  getOfflineStore,
  isOfflineConfigured,
  isOfflineEnabledOnDevice,
  isOfflineStoreBlocked,
  kindClaims,
  rootKinds,
  writeOfflineLastSync,
  writeOfflineRootCount,
} from "../config";
import { claimantAmong, kindOfRoot } from "../root-access";
import { canReachApi, setOfflineState } from "../state";
import type { DeviceStore, SkippedRecord, StoredRecord } from "../store/DeviceStore";
import type { OfflineConfig, OfflineRootKind } from "../types";
import { cacheArtworkImage, imageUrlOf, removeArtworkImage } from "./artwork-cache";
import { knownRootIds, refreshLockedRoots, rememberSyncRoots } from "./known-roots";
import { ROOT_SYNC_ENDPOINT, RootSync } from "./models/RootSync";
import { currentLocale } from "./session-refresh";
import { recordKeyOf as keyOf, waitingRecordKeys } from "./waiting";

class SyncInterruptedError extends Error {}

function assertStillOnline(): void {
  if (!canReachApi()) throw new SyncInterruptedError("The connection dropped during the sync");
}

/**
 * Tells whether a sync started now has lost its user: signed out, replaced by another one, or
 * offline mode turned off on this device. The device copy is then deleted or about to be.
 */
function watchSyncUser(config: OfflineConfig): () => boolean {
  const userId = config.getUserId();
  return () =>
    !userId || config.getUserId() !== userId || !isOfflineEnabledOnDevice(userId) || isOfflineStoreBlocked(userId);
}

/**
 * A record the GM cannot read (403) or that is gone (404) is skipped by this sync (it never
 * blocks the sync state). It is not stored; it is remembered with its `updatedAt` from the sync
 * answer, and a later sync asks for it again only once that `updatedAt` is newer. With `strict`
 * (`OfflineRootKind.strictLists`) it fails the sync instead.
 */
const isSkippable = (status: number) => status === 403 || status === 404;

async function fetchResources(
  module: ApiRequestDataTypeInterface,
  endpoint: string,
  skipped: string[],
  included: any[],
  strict: boolean,
): Promise<any[]> {
  const response = await JsonApiGet({ classKey: module, endpoint, language: currentLocale() });
  assertStillOnline();
  if (!response.ok) {
    if (!strict && isSkippable(response.response)) {
      skipped.push(endpoint);
      return [];
    }
    throw new Error(`[offline] GET ${endpoint} answered ${response.response}`);
  }
  included.push(...(response.raw?.included ?? []));
  const data = response.raw?.data;
  if (!data) return [];
  return Array.isArray(data) ? data : [data];
}

/** How many record reads one root record's sync keeps in flight at once (after the root record). */
export const SYNC_FETCH_CONCURRENCY = 4;

type FetchTask = () => Promise<void>;

/**
 * Runs the tasks with at most `limit` in flight, starting them in list order. After the first
 * rejection no new task starts and the returned promise rejects with that error; tasks already in
 * flight may still finish, their outcome is ignored.
 */
async function runWithConcurrency(tasks: FetchTask[], limit: number): Promise<void> {
  if (tasks.length === 0) return;
  await new Promise<void>((resolve, reject) => {
    let next = 0;
    let active = 0;
    let failed = false;
    const launch = (): void => {
      if (failed) return;
      if (next >= tasks.length && active === 0) {
        resolve();
        return;
      }
      while (active < limit && next < tasks.length) {
        const task = tasks[next++];
        active += 1;
        new Promise<void>((done) => done(task())).then(
          () => {
            active -= 1;
            launch();
          },
          (error) => {
            active -= 1;
            if (failed) return;
            failed = true;
            reject(error);
          },
        );
      }
    };
    launch();
  });
}

async function imagesOfRoot(store: DeviceStore, rootId: string): Promise<{ type: string; id: string; url: string }[]> {
  const images: { type: string; id: string; url: string }[] = [];
  for (const typeConfig of getOfflineConfig().types) {
    for (const record of await store.listRecords({ type: typeConfig.module.name, rootId })) {
      const url = imageUrlOf(record.resource);
      if (url) images.push({ type: record.type, id: record.id, url });
    }
  }
  return images;
}

/**
 * Removes a root record from the device (records, links, sync state, images) unless it has waiting
 * changes. A shared record another root record still uses stays, with its image. Answers whether
 * it was removed.
 */
async function removeRootIfIdle(store: DeviceStore, rootId: string): Promise<boolean> {
  if ((await store.queue()).some((entry) => entry.rootId === rootId)) return false;
  const images = await imagesOfRoot(store, rootId);
  await store.removeRoot(rootId);
  for (const image of images) {
    if (!(await store.getRecord(image.type, image.id))) await removeArtworkImage(image.url);
  }
  return true;
}

/**
 * The records of `ids` (per type) another root holds in full: a root whose kind does not keep that
 * type as included (or that no kind claims). Their stored content is never replaced by an included one.
 */
async function heldInFullElsewhere(
  store: DeviceStore,
  rootId: string,
  ids: Map<string, string[]>,
): Promise<Set<string>> {
  const held = new Set<string>();
  if (ids.size === 0) return held;
  const config = getOfflineConfig();
  for (const otherId of await knownRootIds(store)) {
    if (otherId === rootId) continue;
    const otherKind = await kindOfRoot(store, config, otherId);
    for (const [type, typeIds] of ids) {
      if (otherKind?.keepIncludedTypes?.some((module) => module.name === type)) continue;
      for (const record of await store.listRecords({ type, rootId: otherId, ids: typeIds })) {
        held.add(keyOf(record.type, record.id));
      }
    }
  }
  return held;
}

/**
 * Brings one root record's device copy up to date with the sync answer (C2): records changed since
 * the stored server time are fetched (C3), records gone from the root record are deleted, the links
 * are replaced, and artwork images are downloaded. The root record is fetched first; the other
 * reads then run up to SYNC_FETCH_CONCURRENCY at a time. The sync state is stored only once every
 * fetch succeeded (or answered 403/404); the first failure stops the sync before anything is
 * written. A record with a waiting change is never overwritten. The options of the root kind
 * (`OfflineRootKind`) change what is read, kept and removed.
 */
export async function syncRoot(rootId: string, kind?: OfflineRootKind): Promise<void> {
  const config = getOfflineConfig();
  const rootKind = kind ?? rootKinds(config)[0];
  const isUserGone = watchSyncUser(config);
  const assertSameUser = (): void => {
    if (isUserGone()) throw new SyncInterruptedError("The user of this sync is gone");
  };
  const store = await getOfflineStore();
  const previous = await store.getSyncState(rootId);

  const syncEndpoint = new EndpointCreator({
    endpoint: rootKind.module,
    id: rootId,
    childEndpoint: rootKind.syncEndpoint ?? ROOT_SYNC_ENDPOINT,
  }).generate();
  const syncResponse = await JsonApiGet({
    classKey: rootKind.syncModule ?? Modules.RootSync,
    endpoint: syncEndpoint,
    language: currentLocale(),
  });
  assertStillOnline();
  assertSameUser();
  if (!syncResponse.ok) {
    // Deleted, or no longer the GM's: removed from the device unless changes still wait.
    if (isSkippable(syncResponse.response)) {
      await removeRootIfIdle(store, rootId);
      return;
    }
    throw new Error(`[offline] GET ${syncEndpoint} answered ${syncResponse.response}`);
  }

  const sync = syncResponse.data as RootSync;
  if (sync.locked) {
    // Locked online, locked offline: nothing is downloaded, waiting changes are kept.
    await store.setSyncState(rootId, {
      serverTime: previous.serverTime,
      locked: true,
      lockedFrom: sync.lockedFrom ?? null,
    });
    await refreshLockedRoots();
    return;
  }

  const typeNames = new Set(config.types.map((typeConfig) => typeConfig.module.name));
  const entries = sync.entries.filter((entry) => typeNames.has(entry.type));
  const entryUpdatedAt = new Map(entries.map((entry) => [keyOf(entry.type, entry.id), entry.updatedAt]));
  const since = previous.serverTime;
  /** Inside the `updatedSince` window: a list read with `updatedSince` brings it. */
  const inWindow = (entry: { updatedAt: Date }) => !since || entry.updatedAt.getTime() > since.getTime();

  // What the device holds for this root record now. A record is fetched when it changed since the
  // last sync, and also when the device does not hold it or holds it as stale (updatedAt cleared
  // while it had a waiting change, see below) — unless an earlier sync skipped it (403/404, or
  // absent from the answer) and it has not changed on the server since.
  const stored = new Map<string, StoredRecord>();
  for (const typeConfig of config.types) {
    for (const record of await store.listRecords({ type: typeConfig.module.name, rootId })) {
      stored.set(keyOf(record.type, record.id), record);
    }
  }
  const previouslySkipped = new Map(
    (await store.skippedRecords(rootId)).map((record) => [keyOf(record.type, record.id), record.updatedAt]),
  );
  const isStale = (entry: { type: string; id: string; updatedAt: Date }) => {
    const key = keyOf(entry.type, entry.id);
    const record = stored.get(key);
    if (record && record.updatedAt !== null) return false;
    const skippedAt = previouslySkipped.get(key);
    return !skippedAt || entry.updatedAt.getTime() > skippedAt.getTime();
  };
  const rootTypeName = rootKind.module.name;
  const isRootRecord = (entry: { type: string; id: string }) => entry.type === rootTypeName && entry.id === rootId;
  // A stored root record its kind does not claim (e.g. it names no owner) is read again, which repairs it.
  const storedRootRecord = stored.get(keyOf(rootTypeName, rootId));
  const isRootUnclaimed = storedRootRecord !== undefined && !kindClaims(rootKind, storedRootRecord);
  const changed = rootKind.alwaysReread
    ? entries
    : entries.filter((entry) => inWindow(entry) || isStale(entry) || (isRootUnclaimed && isRootRecord(entry)));

  const skipped: string[] = [];
  const fetched: any[] = [];
  // Records the answers include whose type the device does not sync itself (the root record's
  // owner): kept for display only, so a local answer can include them as the server does.
  const included: any[] = [];
  // The root record of the kind is fetched first and alone: a kind's `typeEndpoints` are built
  // from it. Every other read (each type's list, each by-id record, each linked-list target) then
  // runs as one flat task list, at most SYNC_FETCH_CONCURRENCY in flight.
  const rootResource = async (): Promise<StoredRecord["resource"]> => {
    const fresh = fetched.find((resource) => resource?.type === rootTypeName && resource?.id === rootId);
    if (fresh) return fresh;
    const storedRoot = await store.getRecord(rootTypeName, rootId);
    if (storedRoot) return storedRoot.resource;
    throw new Error(`[offline] ${rootTypeName} ${rootId}: the root record is needed to build the type endpoints`);
  };
  const strict = rootKind.strictLists ?? false;
  const read = async (module: ApiRequestDataTypeInterface, endpoint: string, strictRead: boolean): Promise<any[]> => {
    const resources = await fetchResources(module, endpoint, skipped, included, strictRead);
    assertSameUser();
    return resources;
  };
  const fetchTasksOf = (typeConfig: (typeof config.types)[number]): FetchTask[] => {
    const changedOfType = changed.filter((entry) => entry.type === typeConfig.module.name);
    const ownEndpoint = rootKind.rootEndpoint;
    if (ownEndpoint && changedOfType.some(isRootRecord)) {
      return [
        async () => {
          fetched.push(...(await read(typeConfig.module, ownEndpoint(rootId), false)));
        },
        ...readTasksOf(
          typeConfig,
          changedOfType.filter((entry) => !isRootRecord(entry)),
        ),
      ];
    }
    return readTasksOf(typeConfig, changedOfType);
  };
  const readTasksOf = (typeConfig: (typeof config.types)[number], changedOfType: typeof entries): FetchTask[] => {
    if (changedOfType.length === 0) return [];

    const typeEndpoint = rootKind.typeEndpoints?.find((candidate) => candidate.module.name === typeConfig.module.name);
    if (typeEndpoint) {
      // One full list read under this kind, never with `updatedSince`.
      return [
        async () => {
          const endpoint = typeEndpoint.endpoint({ id: rootId, resource: await rootResource() });
          fetched.push(...(await read(typeConfig.module, endpoint, strict)));
        },
      ];
    }
    if (typeConfig.fetch === "root-list") {
      // One list read per type. With `updatedSince` when every changed record is inside the
      // window; without it when a record older than the window is missing or stale on the
      // device, or the kind re-reads everything, so the whole list comes in the same single
      // request (never one read per record).
      const endpoint = new EndpointCreator({
        endpoint: rootKind.module,
        id: rootId,
        childEndpoint: typeConfig.module,
      }).addAdditionalParam("fetchAll", "true");
      if (since && !rootKind.alwaysReread && changedOfType.every(inWindow))
        endpoint.addAdditionalParam("updatedSince", since.toISOString());
      const generated = endpoint.generate();
      return [
        async () => {
          fetched.push(...(await read(typeConfig.module, generated, strict)));
        },
      ];
    }
    if (typeConfig.fetch === "linked-list") {
      // Read only as a list per target: the targets are the other ends of the changed records'
      // sync links of `linkKind`; each target's list is read once, and only the type's entries kept.
      if (!typeConfig.linkedList) throw new Error(`[offline] ${typeConfig.module.name}: linked-list needs linkedList`);
      const { linkKind, endpoint } = typeConfig.linkedList;
      const changedIds = new Set(changedOfType.map((entry) => entry.id));
      const targets = new Map<string, { type: string; id: string }>();
      for (const link of sync.links) {
        if (link.kind !== linkKind || link.fromType !== typeConfig.module.name || !changedIds.has(link.fromId))
          continue;
        targets.set(keyOf(link.toType, link.toId), { type: link.toType, id: link.toId });
      }
      return [...targets.values()].map((target) => async () => {
        const resources = await read(typeConfig.module, endpoint(rootId, target), strict);
        fetched.push(
          ...resources.filter((resource) => resource?.type === typeConfig.module.name && changedIds.has(resource.id)),
        );
      });
    }
    return changedOfType.map((entry) => async () => {
      const endpoint = new EndpointCreator({ endpoint: typeConfig.module, id: entry.id }).generate();
      // Strict: only the root record's own 403/404 is not a failure (the root is then removed, below).
      const strictRead = strict && !isRootRecord(entry);
      fetched.push(...(await read(typeConfig.module, endpoint, strictRead)));
    });
  };
  const rootTypes = config.types.filter((typeConfig) => typeConfig.module.name === rootTypeName);
  const otherTypes = config.types.filter((typeConfig) => typeConfig.module.name !== rootTypeName);
  await runWithConcurrency(rootTypes.flatMap(fetchTasksOf), SYNC_FETCH_CONCURRENCY);
  if (strict && skipped.length > 0) {
    // The root record answered 403/404 (any other refusal threw): not the user's any more.
    await removeRootIfIdle(store, rootId);
    return;
  }
  await runWithConcurrency(otherTypes.flatMap(fetchTasksOf), SYNC_FETCH_CONCURRENCY);

  const fetchedKeys = new Set(fetched.map((resource) => keyOf(resource?.type, resource?.id)));
  // The included records stored under the root (`keepIncludedTypes`), once each. One this sync
  // also fetched directly is stored as fetched.
  const keptTypes = new Set(rootKind.keepIncludedTypes?.map((module) => module.name));
  const keptIncluded = new Map<string, any>();
  for (const resource of included) {
    if (!resource?.id || !keptTypes.has(resource.type)) continue;
    const key = keyOf(resource.type, resource.id);
    if (!(fetchedKeys.has(key) && entryUpdatedAt.has(key))) keptIncluded.set(key, resource);
  }
  /** Whether a stored record of the root stays when it has no waiting change. */
  const staysInRoot = (type: string, key: string): boolean => {
    if (keptIncluded.has(key)) return true;
    if (rootKind.alwaysReread) return entryUpdatedAt.has(key) && fetchedKeys.has(key);
    // Only what changed was read: a kept type not included this time may belong to an unchanged record.
    return entryUpdatedAt.has(key) || keptTypes.has(type);
  };
  // The types whose records may leave the root: the synced ones, and the kept ones the device does not sync.
  const removableTypes = new Set([...typeNames, ...keptTypes]);
  const previousImageUrls = new Map<string, string>();
  const removedImageUrls: string[] = [];

  await store.transaction(async (tx) => {
    // A record with a waiting change (pending, sending, in conflict or failed) is never
    // overwritten nor deleted here. Read inside this transaction, so an edit queued while the
    // records were being fetched is seen.
    const waiting = waitingRecordKeys(await tx.queue(), typeNames);
    const keptWaiting = new Set<string>();

    for (const type of removableTypes) {
      for (const record of await tx.listRecords({ type, rootId })) {
        const key = keyOf(record.type, record.id);
        if (waiting.has(key)) {
          keptWaiting.add(key);
          // Marked stale: once the change stops waiting (sent, resolved, discarded), the next
          // sync fetches the record again, whatever its updatedAt.
          if (record.updatedAt !== null) await tx.putRecord({ ...record, updatedAt: null });
          continue;
        }
        if (staysInRoot(record.type, key)) continue;
        // Leaves this root record; deleted only when no other root record keeps it (a shared record).
        await tx.removeRecordFromRoot(record.type, record.id, rootId);
        const url = imageUrlOf(record.resource);
        if (url && !(await tx.getRecord(record.type, record.id))) removedImageUrls.push(url);
      }
    }

    for (const resource of fetched) {
      const key = keyOf(resource?.type, resource?.id);
      if (!entryUpdatedAt.has(key)) continue;
      if (waiting.has(key)) continue;
      const existing = await tx.getRecord(resource.type, resource.id);
      const previousUrl = imageUrlOf(existing?.resource);
      if (previousUrl) previousImageUrls.set(key, previousUrl);
      await tx.putRecord({
        type: resource.type,
        id: resource.id,
        rootId,
        resource,
        updatedAt: entryUpdatedAt.get(key) ?? null,
        base: null,
        localOnly: false,
      });
    }

    const keptIds = new Map<string, string[]>();
    for (const [key, resource] of keptIncluded) {
      if (!waiting.has(key)) keptIds.set(resource.type, [...(keptIds.get(resource.type) ?? []), resource.id]);
    }
    const heldInFull = await heldInFullElsewhere(tx, rootId, keptIds);
    for (const [key, resource] of keptIncluded) {
      if (waiting.has(key)) continue;
      const existing = await tx.getRecord(resource.type, resource.id);
      if (existing && heldInFull.has(key)) {
        // Put again unchanged: only this root is added to the ones that hold it.
        await tx.putRecord({ ...existing, rootId });
        continue;
      }
      const previousUrl = imageUrlOf(existing?.resource);
      if (previousUrl) previousImageUrls.set(key, previousUrl);
      await tx.putRecord({
        type: resource.type,
        id: resource.id,
        rootId,
        resource,
        updatedAt: null,
        base: null,
        localOnly: false,
      });
    }

    for (const resource of included) {
      if (!resource?.type || !resource?.id || typeNames.has(resource.type) || keptTypes.has(resource.type)) continue;
      await tx.putRecord({
        type: resource.type,
        id: resource.id,
        rootId,
        resource,
        updatedAt: null,
        base: null,
        localOnly: false,
      });
    }

    // Remembered skips: a changed record no answer brought (403/404, or absent from the list), and
    // an earlier skip still in the root record that was not asked for again. A kind that re-reads
    // everything remembers none.
    const skippedRecords: SkippedRecord[] = [];
    const changedKeys = new Set(changed.map((entry) => keyOf(entry.type, entry.id)));
    for (const entry of rootKind.alwaysReread ? [] : entries) {
      const key = keyOf(entry.type, entry.id);
      if (waiting.has(key) || fetchedKeys.has(key)) continue;
      if (changedKeys.has(key)) skippedRecords.push({ type: entry.type, id: entry.id, updatedAt: entry.updatedAt });
      else {
        const skippedAt = previouslySkipped.get(key);
        if (skippedAt) skippedRecords.push({ type: entry.type, id: entry.id, updatedAt: skippedAt });
      }
    }
    await tx.setSkippedRecords(rootId, skippedRecords);

    // A kind that re-reads everything keeps no link to a record this sync did not receive (unshared
    // between two reads). An end that is the root record, or of a type the device does not sync, is
    // never a reason to drop the link.
    const isReceived = (type: string, id: string): boolean => {
      if (!typeNames.has(type) || isRootRecord({ type, id })) return true;
      const key = keyOf(type, id);
      return staysInRoot(type, key) || keptWaiting.has(key);
    };
    await tx.replaceRootLinks(
      rootId,
      rootKind.alwaysReread
        ? sync.links.filter((link) => isReceived(link.fromType, link.fromId) && isReceived(link.toType, link.toId))
        : sync.links,
    );
    await tx.setSyncState(rootId, {
      serverTime: sync.serverTime,
      locked: false,
      lockedFrom: sync.lockedFrom ?? null,
    });
  });

  if (skipped.length > 0) {
    console.warn(`[offline] root record ${rootId}: skipped records the GM cannot read:`, skipped.join(", "));
  }

  // The images cache is deleted with the device copy: once the user is gone, touching it would
  // create it again.
  for (const url of removedImageUrls) {
    if (isUserGone()) return;
    await removeArtworkImage(url);
  }
  for (const typeConfig of config.types) {
    if (isUserGone()) return;
    for (const record of await store.listRecords({ type: typeConfig.module.name, rootId })) {
      if (isUserGone()) return;
      const url = imageUrlOf(record.resource);
      if (url) await cacheArtworkImage(url, previousImageUrls.get(keyOf(record.type, record.id)));
    }
  }

  if (isUserGone()) return;
  await refreshLockedRoots();
}

/**
 * Before `kind` syncs a root another kind of the same module still claims on the device: that copy
 * is removed, never re-labelled. False when it has unsent changes: it stays as it is, not synced.
 */
async function leavesPreviousKind(kinds: OfflineRootKind[], kind: OfflineRootKind, rootId: string): Promise<boolean> {
  if (!kinds.some((other) => other !== kind && other.module.name === kind.module.name)) return true;
  const store = await getOfflineStore();
  const record = await store.getRecord(kind.module.name, rootId);
  if (!record || kindClaims(kind, record) || !claimantAmong(kinds, record)) return true;
  return removeRootIfIdle(store, rootId);
}

/**
 * Syncs every root record of every kind (`listSyncRoots()` of the primary kind and of each
 * `extraRootKinds` entry), then removes from the device the known root records no kind lists
 * (unless they still have waiting changes). A kind whose list throws keeps its device copy
 * unchanged; the primary kind's list throwing stops the sync. A root that changed kind is removed
 * and downloaded again by its new kind, or kept as it is while it has unsent changes. A root two
 * kinds list belongs to the first one. Does nothing offline. Ends quietly, removing nothing more,
 * once the user it started for is gone.
 */
export async function syncAll(): Promise<void> {
  if (!isOfflineConfigured()) return;
  const config = getOfflineConfig();
  const userId = config.getUserId();
  if (!userId || !canReachApi()) return;

  const isUserGone = watchSyncUser(config);
  try {
    await syncEveryRoot(config, userId, isUserGone);
  } catch (error) {
    // Without its user the store and `claimsRoot` throw: this is the end of the sync, not a failure.
    if (!isUserGone()) throw error;
  }
}

async function syncEveryRoot(config: OfflineConfig, userId: string, isUserGone: () => boolean): Promise<void> {
  const kinds = rootKinds(config);
  const [primaryKind, ...extraKinds] = kinds;
  let primaryRoots: string[];
  try {
    primaryRoots = await primaryKind.listSyncRoots();
  } catch (error) {
    console.warn("[offline] could not list the root records to sync", error);
    return;
  }
  const work: { rootId: string; kind: OfflineRootKind }[] = [];
  const kindById = new Map<string, OfflineRootKind>();
  /** Adds a listed root once: the first kind that lists an id keeps it. Answers whether it was added. */
  const addWork = (rootId: string, kind: OfflineRootKind): boolean => {
    if (kindById.has(rootId)) return false;
    kindById.set(rootId, kind);
    work.push({ rootId, kind });
    return true;
  };
  for (const rootId of primaryRoots) addWork(rootId, primaryKind);
  const extraRoots: string[] = [];
  // Kinds whose list failed: their stored roots are kept as they are.
  const unlistedKinds: OfflineRootKind[] = [];
  for (const kind of extraKinds) {
    try {
      for (const rootId of await kind.listSyncRoots()) {
        if (addWork(rootId, kind)) extraRoots.push(rootId);
      }
    } catch (error) {
      console.warn(`[offline] could not list the ${kind.module.name} root records to sync`, error);
      unlistedKinds.push(kind);
    }
  }
  if (!canReachApi() || isUserGone()) return;
  const kept = new Set(work.map((item) => item.rootId));
  if (unlistedKinds.length > 0) {
    const store = await getOfflineStore();
    for (const kind of unlistedKinds) {
      for (const record of await store.listRecords({ type: kind.module.name })) {
        if (kindClaims(kind, record)) {
          if (!kindById.has(record.id)) {
            kindById.set(record.id, kind);
            extraRoots.push(record.id);
          }
        } else if (claimantAmong(kinds, record)) {
          // Another kind's root: left to that kind's own list.
          continue;
        }
        kept.add(record.id);
      }
    }
  }
  rememberSyncRoots([...kept], extraRoots, kindById);

  const total = work.length;
  setOfflineState({ syncProgress: { done: 0, total } });
  try {
    let done = 0;
    for (const { rootId, kind } of work) {
      if (isUserGone()) return;
      try {
        if (!(await leavesPreviousKind(kinds, kind, rootId))) continue;
        await syncRoot(rootId, kind);
      } catch (error) {
        if (isUserGone()) return;
        console.warn(`[offline] sync of root record ${rootId} failed`, error);
        if (!canReachApi()) return;
      } finally {
        done += 1;
        setOfflineState({ syncProgress: { done, total } });
      }
    }

    if (isUserGone()) return;

    // Every root record was tried: this counts as the device's last sync. The root count (shown as
    // the number of root records, e.g. campaigns) is the primary kind's; when another kind shares
    // its module, the stored roots of that kind are added once the unlisted ones are removed.
    const finishedAt = Date.now();
    writeOfflineLastSync(userId, finishedAt);
    const publishRootCount = (rootCount: number) => {
      writeOfflineRootCount(userId, rootCount);
      setOfflineState({ rootCount });
    };
    const sharesRootModule = extraKinds.some((kind) => kind.module.name === primaryKind.module.name);
    setOfflineState({ lastSyncedAt: finishedAt });
    if (!sharesRootModule) publishRootCount(primaryRoots.length);

    const store = await getOfflineStore();
    try {
      for (const rootId of await knownRootIds(store)) {
        if (isUserGone()) return;
        if (!kept.has(rootId)) await removeRootIfIdle(store, rootId);
      }
    } finally {
      // Also when a removal fails: the roots were synced, so their count is known.
      if (sharesRootModule && !isUserGone()) {
        const listed = new Set(primaryRoots);
        const others = (await store.listRecords({ type: primaryKind.module.name })).filter((record) => {
          const claimant = claimantAmong(kinds, record);
          return claimant !== undefined && claimant !== primaryKind && !listed.has(record.id);
        });
        // Asked again: the user may have signed out while the records were read.
        if (!isUserGone()) publishRootCount(primaryRoots.length + others.length);
      }
    }
    if (isUserGone()) return;
    await refreshLockedRoots();
  } finally {
    setOfflineState({ syncProgress: null });
  }
}
