import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configureOffline, resetOfflineConfig } from "../config";
import {
  isReadOnlyRecord,
  kindClaiming,
  kindOfRoot,
  readOnlyRootIds,
  writableRootOf,
  writeThroughRootOf,
} from "../root-access";
import { openMemoryDeviceStore } from "../store/lifecycle";
import type { DeviceStore, StoredRecord } from "../store/DeviceStore";
import { knownPrimaryRootIds, rememberSyncRoots } from "../sync/known-roots";
import type { OfflineConfig } from "../types";
import { Factions, isOwnRoot, npc, offlineConfig, playedRootKind } from "./offline-fixtures";

const playedKind = playedRootKind({ readOnly: true, skipWriteThrough: true, keepIncludedTypes: [Factions] });

const playedConfig = (): OfflineConfig => ({
  ...offlineConfig(),
  claimsPrimaryRoot: isOwnRoot,
  extraRootKinds: [playedKind],
});

describe("root access", () => {
  let store: DeviceStore;

  const put = (type: string, id: string, rootId: string, resource: any = { type, id }) =>
    store.putRecord({ type, id, rootId, resource, updatedAt: null });
  const putRoot = (id: string, owner?: string) =>
    put("roots", id, id, {
      type: "roots",
      id,
      ...(owner ? { relationships: { owner: { data: { type: "users", id: owner } } } } : {}),
    });
  const stored = async (type: string, id: string): Promise<StoredRecord> => (await store.getRecord(type, id))!;

  beforeEach(async () => {
    rememberSyncRoots([]);
    store = await openMemoryDeviceStore();
    await putRoot("C", "u1");
    await putRoot("P", "gm");
    await putRoot("U");
  });

  afterEach(() => rememberSyncRoots([]));

  it("kindClaiming answers the kind whose claimsRoot accepts the record, or none", async () => {
    const config = playedConfig();

    expect(kindClaiming(config, await stored("roots", "P"))).toBe(playedKind);
    expect(kindClaiming(config, await stored("roots", "C"))?.listSyncRoots).toBe(config.listSyncRoots);
    expect(kindClaiming(config, await stored("roots", "U"))).toBeUndefined();
  });

  it("without claimsRoot a kind claims every stored record of its module", async () => {
    const config = offlineConfig();

    for (const id of ["C", "P", "U"]) {
      expect(kindClaiming(config, await stored("roots", id))?.listSyncRoots).toBe(config.listSyncRoots);
    }
  });

  it("kindOfRoot reads the stored record, and the last sync's list for a root that is not stored or that no kind claims", async () => {
    const config = playedConfig();
    rememberSyncRoots(
      ["U", "L"],
      ["U", "L"],
      new Map([
        ["U", playedKind],
        ["L", playedKind],
      ]),
    );

    expect(await kindOfRoot(store, config, "P")).toBe(playedKind);
    expect(await kindOfRoot(store, config, "L")).toBe(playedKind);
    expect(await kindOfRoot(store, config, "U")).toBe(playedKind);
    expect(await kindOfRoot(store, config, "unknown")).toBeUndefined();
  });

  it("readOnlyRootIds answers the stored roots of the read-only kinds", async () => {
    expect(await readOnlyRootIds(store, playedConfig())).toEqual(["P"]);
  });

  it("an unclaimed root the last sync listed under a read-only kind is read-only; one no list named stays editable", async () => {
    await put("npcs", "n1", "U");
    const record = await stored("npcs", "n1");

    expect(await kindOfRoot(store, playedConfig(), "U")).toBeUndefined();
    expect(await isReadOnlyRecord(store, playedConfig(), "npcs", "n1")).toBe(false);
    expect(await writableRootOf(store, playedConfig(), record)).toBe("U");

    rememberSyncRoots(["U"], ["U"], new Map([["U", playedKind]]));

    expect(await readOnlyRootIds(store, playedConfig())).toEqual(["P", "U"]);
    expect(await isReadOnlyRecord(store, playedConfig(), "npcs", "n1")).toBe(true);
    expect(await writableRootOf(store, playedConfig(), record)).toBeUndefined();
  });

  it("a config with no read-only kind costs no read", async () => {
    await put("npcs", "n1", "C");
    const record = await stored("npcs", "n1");
    const reads = [vi.spyOn(store, "getRecord"), vi.spyOn(store, "listRecords"), vi.spyOn(store, "queue")];

    expect(await readOnlyRootIds(store, offlineConfig())).toEqual([]);
    expect(await isReadOnlyRecord(store, offlineConfig(), "npcs", "n1")).toBe(false);
    expect(await writableRootOf(store, offlineConfig(), record)).toBe("C");
    expect(await writeThroughRootOf(store, offlineConfig(), record)).toBe("C");
    for (const read of reads) expect(read).not.toHaveBeenCalled();
  });

  it("isReadOnlyRecord: downloaded directly by a read-only root, not held as included", async () => {
    await put("npcs", "n1", "P", npc("n1", "Alda", "P"));
    await put("npcs", "n2", "C", npc("n2", "Brom", "C"));
    await put("factions", "f1", "P");

    expect(await isReadOnlyRecord(store, playedConfig(), "npcs", "n1")).toBe(true);
    expect(await isReadOnlyRecord(store, playedConfig(), "roots", "P")).toBe(true);
    expect(await isReadOnlyRecord(store, playedConfig(), "npcs", "n2")).toBe(false);
    expect(await isReadOnlyRecord(store, playedConfig(), "factions", "f1")).toBe(false);
  });

  it("writableRootOf: the first root when editable or unclaimed, else another editable holder, else none", async () => {
    await put("npcs", "n1", "U");
    await put("factions", "both", "P");
    await put("factions", "both", "C");
    await put("factions", "played-only", "P");

    expect(await writableRootOf(store, playedConfig(), await stored("npcs", "n1"))).toBe("U");
    expect((await stored("factions", "both")).rootId).toBe("P");
    expect(await writableRootOf(store, playedConfig(), await stored("factions", "both"))).toBe("C");
    expect(await writableRootOf(store, playedConfig(), await stored("factions", "played-only"))).toBeUndefined();
  });

  it("knownPrimaryRootIds leaves out only the stored roots another kind claims", async () => {
    configureOffline(playedConfig());

    expect(await knownPrimaryRootIds(store)).toEqual(["C", "U"]);

    resetOfflineConfig();
  });
});
