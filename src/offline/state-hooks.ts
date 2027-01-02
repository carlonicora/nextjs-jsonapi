import { useSyncExternalStore } from "react";
import { getOfflineState, SERVER_SNAPSHOT, subscribeOfflineState, type OfflineState } from "./state";
import type { Conflict } from "./store/DeviceStore";
import { getConflicts, NO_CONFLICTS, subscribeConflicts } from "./sync/counts";

export function useOfflineState(): OfflineState {
  return useSyncExternalStore(subscribeOfflineState, getOfflineState, () => SERVER_SNAPSHOT);
}

export function useNeedsConnection(): boolean {
  return !useOfflineState().online;
}

/** The unresolved conflicts of the signed-in user's device. */
export function useConflicts(): Conflict[] {
  return useSyncExternalStore(subscribeConflicts, getConflicts, () => NO_CONFLICTS);
}
