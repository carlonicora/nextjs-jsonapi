import { kindClaims, rootKinds } from "./config";
import type { DeviceStore, StoredRecord } from "./store/DeviceStore";
import { knownRootIds, lastSyncKindOf } from "./sync/known-roots";
import type { OfflineConfig, OfflineRootKind } from "./types";

// What each root kind allows on the device (`readOnly`, `skipWriteThrough`, `claimsRoot`).
// Library-internal (not exported from the entry). A root no kind claims has the kind the last sync
// listed it under; one no list named is an ordinary one: only a kind that sets the option restricts
// it. A config whose kinds set none of them costs no read.

/** The first of `kinds` a stored root record belongs to: module and `claimsRoot`. */
export function claimantAmong(kinds: OfflineRootKind[], record: StoredRecord): OfflineRootKind | undefined {
  return kinds.find((kind) => kindClaims(kind, record));
}

/** The kind a stored root record belongs to: module and `claimsRoot`. undefined when no kind claims it. */
export function kindClaiming(config: OfflineConfig, record: StoredRecord): OfflineRootKind | undefined {
  return claimantAmong(rootKinds(config), record);
}

/** The kind of a root id: by its stored record when a kind claims it, else by the last sync's list. */
export async function kindOfRoot(
  store: DeviceStore,
  config: OfflineConfig,
  rootId: string,
): Promise<OfflineRootKind | undefined> {
  for (const type of new Set(rootKinds(config).map((kind) => kind.module.name))) {
    const record = await store.getRecord(type, rootId);
    const kind = record && kindClaiming(config, record);
    if (kind) return kind;
  }
  return lastSyncKindOf(rootId);
}

async function readOnlyRoots(
  store: DeviceStore,
  config: OfflineConfig,
): Promise<{ rootId: string; kind: OfflineRootKind }[]> {
  const readOnlyKinds = rootKinds(config).filter((kind) => kind.readOnly);
  const roots: { rootId: string; kind: OfflineRootKind }[] = [];
  for (const type of new Set(readOnlyKinds.map((kind) => kind.module.name))) {
    for (const record of await store.listRecords({ type })) {
      const kind = kindClaiming(config, record) ?? lastSyncKindOf(record.id);
      if (kind?.readOnly) roots.push({ rootId: record.id, kind });
    }
  }
  return roots;
}

/** The stored roots whose kind is read-only. */
export async function readOnlyRootIds(store: DeviceStore, config: OfflineConfig): Promise<string[]> {
  return (await readOnlyRoots(store, config)).map((root) => root.rootId);
}

async function isHeldBy(store: DeviceStore, rootId: string, type: string, id: string): Promise<boolean> {
  return (await store.listRecords({ type, rootId, ids: [id] })).length > 0;
}

/** True when a read-only root downloads the record directly (its type is not in that kind's keepIncludedTypes). */
export async function isReadOnlyRecord(
  store: DeviceStore,
  config: OfflineConfig,
  type: string,
  id: string,
): Promise<boolean> {
  for (const { rootId, kind } of await readOnlyRoots(store, config)) {
    if (kind.keepIncludedTypes?.some((module) => module.name === type)) continue;
    if (await isHeldBy(store, rootId, type, id)) return true;
  }
  return false;
}

/** The record's `rootId` when its kind does not set `option`, else another root that holds the record and does not. */
async function rootWithout(
  option: "readOnly" | "skipWriteThrough",
  store: DeviceStore,
  config: OfflineConfig,
  record: StoredRecord,
): Promise<string | undefined> {
  if (!rootKinds(config).some((kind) => kind[option])) return record.rootId;
  if (!(await kindOfRoot(store, config, record.rootId))?.[option]) return record.rootId;
  for (const rootId of await knownRootIds(store, config)) {
    if (rootId === record.rootId || !(await isHeldBy(store, rootId, record.type, record.id))) continue;
    if (!(await kindOfRoot(store, config, rootId))?.[option]) return rootId;
  }
  return undefined;
}

/** The root a local write of the record is queued under: its rootId when editable, else another editable holder. */
export async function writableRootOf(
  store: DeviceStore,
  config: OfflineConfig,
  record: StoredRecord,
): Promise<string | undefined> {
  return rootWithout("readOnly", store, config, record);
}

/** The root an online write of the record is copied for: its rootId unless its kind skips it, else another holder. */
export async function writeThroughRootOf(
  store: DeviceStore,
  config: OfflineConfig,
  record: StoredRecord,
): Promise<string | undefined> {
  return rootWithout("skipWriteThrough", store, config, record);
}
