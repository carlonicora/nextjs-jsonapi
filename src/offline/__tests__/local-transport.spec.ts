import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configureJsonApi } from "../../unified/JsonApiRequest";
import { localTransport } from "../local-transport";
import { getOfflineState, setOfflineState } from "../state";
import type { DeviceStore } from "../store/DeviceStore";
import { NeedsConnectionError, type OfflineConfig, type OfflineRoute } from "../types";
import { setDeviceStoreOpener } from "../config";
import {
  bookConfig,
  Books,
  Factions,
  isOwnRoot,
  npc,
  offlineConfig,
  playedRootKind,
  Roots,
  Npcs,
  setUpOffline,
  tearDownOffline,
} from "./offline-fixtures";

const API = "http://api.test/";

const mergeRoute = (answer = vi.fn()): OfflineRoute => ({
  method: "POST",
  pattern: [Npcs, ":id", "merge"],
  answer: answer.mockImplementation(async ({ store, params }) => {
    await store.deleteRecord("npcs", params.id);
    return { status: 200, body: { data: { type: "npcs", id: "n2", attributes: { name: "merged" } } } };
  }),
  queue: true,
});

describe("localTransport", () => {
  let store: DeviceStore;

  beforeEach(() => {
    configureJsonApi({ apiUrl: API });
  });

  afterEach(() => {
    tearDownOffline();
  });

  it("answers a generic GET from the device in the ApiData shape", async () => {
    store = await setUpOffline();

    const response = await localTransport({ method: "GET", url: `${API}npcs/n1` });

    expect(response).toMatchObject({ ok: true, status: 200 });
    expect(response.data.data.id).toBe("n1");
  });

  it("an unknown path answers 503 with errors[0].code needs-connection", async () => {
    store = await setUpOffline();

    const response = await localTransport({ method: "POST", url: `${API}sessions/s1/recap` });

    expect(response).toMatchObject({ ok: false, status: 503 });
    expect(response.data.errors[0].code).toBe("needs-connection");
  });

  it("a device copy that cannot be opened (another tab holds it) answers 503 needs-connection, never 500", async () => {
    store = await setUpOffline();
    setDeviceStoreOpener(async () => {
      throw new Error("Access Handles cannot be created if there is another open Access Handle");
    });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    const response = await localTransport({ method: "GET", url: `${API}npcs/n1` });

    expect(response).toMatchObject({ ok: false, status: 503 });
    expect(response.data.errors[0].code).toBe("needs-connection");
    warn.mockRestore();
  });

  it("custom routes win over the generic ones", async () => {
    const custom: OfflineRoute = {
      method: "GET",
      pattern: [Npcs, ":id"],
      answer: async () => ({ status: 200, body: { data: { type: "npcs", id: "custom" } } }),
      queue: false,
    };
    store = await setUpOffline([custom]);

    const response = await localTransport({ method: "GET", url: `${API}npcs/n1` });

    expect(response.data.data.id).toBe("custom");
  });

  it("a queue:true custom route is enqueued after its answer updated the store, with the original method, path and body", async () => {
    const answer = vi.fn();
    store = await setUpOffline([mergeRoute(answer)]);
    const body = { data: { type: "npcs", id: "n2" } };

    const response = await localTransport({ method: "POST", url: `${API}npcs/n1/merge?keep=true`, body });

    expect(response.status).toBe(200);
    expect(answer).toHaveBeenCalledTimes(1);
    expect(await store.getRecord("npcs", "n1")).toBeUndefined();
    const [entry] = await store.queue();
    expect(entry).toMatchObject({ rootId: "C", method: "POST", path: "npcs/n1/merge?keep=true", body });
    expect(getOfflineState().pending).toBe(1);
  });

  it("a queue:true custom route on a locked root record answers needs-connection and runs nothing", async () => {
    const answer = vi.fn();
    store = await setUpOffline([mergeRoute(answer)]);
    setOfflineState({ lockedRootIds: ["C"] });

    const response = await localTransport({ method: "POST", url: `${API}npcs/n1/merge`, body: {} });

    expect(response.status).toBe(503);
    expect(answer).not.toHaveBeenCalled();
    expect(await store.queue()).toEqual([]);
  });

  it("a custom write that is not queued is refused on a locked root record; its GET answers stay allowed", async () => {
    const write = vi.fn(async () => ({ status: 200, body: { data: { type: "npcs", id: "n1" } } }));
    const read = vi.fn(async () => ({ status: 200, body: { data: { type: "npcs", id: "n1" } } }));
    store = await setUpOffline([
      { method: "POST", pattern: [Npcs, ":id", "pin"], answer: write, queue: false },
      { method: "GET", pattern: [Npcs, ":id", "pin"], answer: read, queue: false },
    ]);
    setOfflineState({ lockedRootIds: ["C"] });

    const refused = await localTransport({ method: "POST", url: `${API}npcs/n1/pin`, body: {} });
    const allowed = await localTransport({ method: "GET", url: `${API}npcs/n1/pin` });

    expect(refused.status).toBe(503);
    expect(refused.data.errors[0].code).toBe("needs-connection");
    expect(write).not.toHaveBeenCalled();
    expect(allowed.status).toBe(200);
    expect(read).toHaveBeenCalledTimes(1);
  });

  it("a custom answer that throws NeedsConnectionError answers 503 needs-connection", async () => {
    store = await setUpOffline([
      {
        method: "POST",
        pattern: [Roots, ":id", "sessions", "end"],
        answer: async () => {
          throw new NeedsConnectionError();
        },
        queue: false,
      },
    ]);

    const response = await localTransport({ method: "POST", url: `${API}roots/C/sessions/end` });

    expect(response.status).toBe(503);
    expect(response.data.errors[0].code).toBe("needs-connection");
  });

  it("a file upload needs a connection", async () => {
    store = await setUpOffline();

    const response = await localTransport({ method: "POST", url: `${API}npcs`, body: {}, files: new Blob(["x"]) });

    expect(response.data.errors[0].code).toBe("needs-connection");
  });

  it("a queued custom write under an extra-kind module segment takes that root", async () => {
    const answer = vi.fn(async () => ({ status: 200, body: { data: { type: "books", id: "b7" } } }));
    store = await setUpOffline(
      [{ method: "POST", pattern: [Books, ":bookId", "reorder"], answer, queue: true }],
      bookConfig,
    );

    const response = await localTransport({ method: "POST", url: `${API}books/b7/reorder`, body: {} });

    expect(response.status).toBe(200);
    const [entry] = await store.queue();
    expect(entry).toMatchObject({ rootId: "b7", method: "POST", path: "books/b7/reorder" });
  });

  describe("read-only root kinds", () => {
    const playedConfig = (routes: OfflineRoute[]): OfflineConfig => ({
      ...offlineConfig(routes),
      claimsPrimaryRoot: isOwnRoot,
      extraRootKinds: [playedRootKind({ readOnly: true, keepIncludedTypes: [Factions] })],
    });
    const done = () => vi.fn(async () => ({ status: 200, body: { data: { type: "npcs", id: "x" } } }));
    const put = (rootId: string, resource: any) =>
      store.putRecord({ type: resource.type, id: resource.id, rootId, resource, updatedAt: null });
    const root = (id: string, owner: string) => ({
      type: "roots",
      id,
      attributes: { name: id },
      relationships: { owner: { data: { type: "users", id: owner } } },
    });
    const post = (path: string, body: any = {}) => localTransport({ method: "POST", url: `${API}${path}`, body });

    async function start(routes: OfflineRoute[]): Promise<void> {
      store = await setUpOffline(routes, playedConfig);
      await put("C", root("C", "u1"));
      await put("P", root("P", "gm"));
      await put("P", npc("p1", "Shared", "P"));
      await put("P", { type: "factions", id: "shared", attributes: {} });
      await put("C", { type: "factions", id: "shared", attributes: {} });
      await put("P", { type: "factions", id: "played", attributes: {} });
    }

    it("a queued custom write under a read-only root needs a connection", async () => {
      const write = done();
      await start([
        { method: "POST", pattern: [Roots, ":id", "end"], answer: write, queue: true },
        { method: "POST", pattern: [Npcs, ":id", Npcs, ":otherId"], answer: write, queue: true },
        { method: "POST", pattern: ["tools", "import"], answer: write, queue: true },
      ]);

      const refused = [
        await post("roots/P/end"),
        await post("npcs/p1/npcs/n1"),
        // Any param, not only the first one.
        await post("npcs/n1/npcs/p1"),
        await post("tools/import", { data: npc("new", "New", "P") }),
      ];

      for (const response of refused) {
        expect(response.status).toBe(503);
        expect(response.data.errors[0].code).toBe("needs-connection");
      }
      expect(write).not.toHaveBeenCalled();
      expect(await store.queue()).toEqual([]);

      expect((await post("npcs/n1/npcs/n2")).status).toBe(200);
      expect((await store.queue()).map((entry) => entry.rootId)).toEqual(["C"]);
    });

    it("a queued custom write on a record a read-only root holds only as included goes under the editable root", async () => {
      const write = done();
      await start([{ method: "POST", pattern: [Factions, ":id", "merge"], answer: write, queue: true }]);

      expect((await post("factions/shared/merge")).status).toBe(200);
      expect((await post("factions/played/merge")).status).toBe(503);

      expect(write).toHaveBeenCalledTimes(1);
      expect((await store.queue()).map((entry) => `${entry.rootId} ${entry.path}`)).toEqual([
        "C factions/shared/merge",
      ]);
    });

    it("a custom write that is not queued still answers", async () => {
      const roll = done();
      await start([{ method: "POST", pattern: [Roots, ":id", "rolls"], answer: roll, queue: false }]);

      expect((await post("roots/P/rolls")).status).toBe(200);

      expect(roll).toHaveBeenCalledTimes(1);
      expect(await store.queue()).toEqual([]);
    });

    it("a custom write that is not queued is refused when its read-only root is locked", async () => {
      const roll = done();
      await start([
        { method: "POST", pattern: [Roots, ":id", "rolls"], answer: roll, queue: false },
        { method: "POST", pattern: [Npcs, ":id", "rolls"], answer: roll, queue: false },
        { method: "POST", pattern: ["rolls"], answer: roll, queue: false },
      ]);
      setOfflineState({ lockedRootIds: ["P"] });

      const body = { data: { type: "rolls", relationships: { roller: { data: { type: "npcs", id: "p1" } } } } };
      for (const response of [await post("roots/P/rolls"), await post("npcs/p1/rolls"), await post("rolls", body)]) {
        expect(response.status).toBe(503);
        expect(response.data.errors[0].code).toBe("needs-connection");
      }
      expect(roll).not.toHaveBeenCalled();
    });
  });
});
