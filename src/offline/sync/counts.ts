// Kept free of React, as state.ts: `directFetch` reaches this module through the drain. The hook is
// `useConflicts` in state-hooks.ts.
import { getOfflineConfig, getOfflineStore, isOfflineConfigured } from "../config";
import { setOfflineState } from "../state";
import type { Conflict, DeviceStore } from "../store/DeviceStore";

export const NO_CONFLICTS: Conflict[] = [];
let _conflicts: Conflict[] = NO_CONFLICTS;
const _listeners = new Set<() => void>();

export function subscribeConflicts(listener: () => void): () => void {
  _listeners.add(listener);
  return () => {
    _listeners.delete(listener);
  };
}

/** Re-reads the queue and the conflicts: updates `pending`/`conflicts` and the `useConflicts` list. */
export async function refreshOfflineCounts(store?: DeviceStore): Promise<void> {
  if (!store) {
    if (!isOfflineConfigured() || !getOfflineConfig().getUserId()) return;
    store = await getOfflineStore();
  }
  const entries = await store.queue();
  _conflicts = await store.conflicts();
  for (const listener of [..._listeners]) listener();
  setOfflineState({
    pending: entries.filter((entry) => entry.status !== "conflict").length,
    conflicts: _conflicts.length,
  });
}

export function getConflicts(): Conflict[] {
  return _conflicts;
}
