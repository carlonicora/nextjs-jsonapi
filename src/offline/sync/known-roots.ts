import { getOfflineConfig, getOfflineStore, kindClaims, rootKinds } from "../config";
import { setOfflineState } from "../state";
import type { DeviceStore } from "../store/DeviceStore";
import { isRootLocked } from "../store/lifecycle";
import type { OfflineConfig, OfflineRootKind } from "../types";

let _lastSyncRoots: string[] = [];
let _lastExtraSyncRoots: string[] = [];
let _lastSyncKinds: ReadonlyMap<string, OfflineRootKind> = new Map();

/**
 * Remembers the root records the last online sync listed: `ids` of every kind, `extraIds` those
 * of the `extraRootKinds` among them, `kinds` the kind of each root record.
 */
export function rememberSyncRoots(
  ids: string[],
  extraIds: string[] = [],
  kinds: ReadonlyMap<string, OfflineRootKind> = new Map(),
): void {
  _lastSyncRoots = [...ids];
  _lastExtraSyncRoots = [...extraIds];
  _lastSyncKinds = new Map(kinds);
}

/** The kind the last online sync listed a root record under. */
export function lastSyncKindOf(rootId: string): OfflineRootKind | undefined {
  return _lastSyncKinds.get(rootId);
}

/**
 * Every root record the device knows of, of every kind: its stored root records, the root records
 * with waiting changes, and the last sync roots (a locked root record is never downloaded, so it
 * may have no stored record).
 */
export async function knownRootIds(store: DeviceStore, config: OfflineConfig = getOfflineConfig()): Promise<string[]> {
  const ids = new Set<string>(_lastSyncRoots);
  for (const kind of rootKinds(config)) {
    for (const record of await store.listRecords({ type: kind.module.name })) ids.add(record.id);
  }
  for (const entry of await store.queue()) ids.add(entry.rootId);
  return [...ids].sort();
}

/** The known root records of the `extraRootKinds`: stored and claimed by one, or listed by the last sync. */
async function extraRootIds(store: DeviceStore): Promise<Set<string>> {
  const ids = new Set<string>(_lastExtraSyncRoots);
  for (const kind of getOfflineConfig().extraRootKinds ?? []) {
    for (const record of await store.listRecords({ type: kind.module.name })) {
      if (kindClaims(kind, record)) ids.add(record.id);
    }
  }
  return ids;
}

/** `knownRootIds` without the root records of the `extraRootKinds` (the primary kind only). */
export async function knownPrimaryRootIds(store: DeviceStore): Promise<string[]> {
  const extra = await extraRootIds(store);
  return (await knownRootIds(store)).filter((id) => !extra.has(id));
}

/** Recomputes `lockedRootIds` from the stored sync states, now. */
export async function refreshLockedRoots(): Promise<void> {
  const config = getOfflineConfig();
  if (!config.getUserId()) return;
  const store = await getOfflineStore();
  const now = new Date();
  const locked: string[] = [];
  for (const id of await knownRootIds(store)) {
    if (isRootLocked(await store.getSyncState(id), now)) locked.push(id);
  }
  setOfflineState({ lockedRootIds: locked });
}
