import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openSharedDatabase, withDatabaseReleased } from "../shared-database";
import type { OpenedDatabase } from "../worker-client";

/** A minimal Web Locks manager shared by every simulated page (exclusive locks, a FIFO queue). */
function fakeLocks() {
  const held = new Set<string>();
  const queues = new Map<string, (() => void)[]>();
  const next = (name: string) => {
    const waiting = queues.get(name);
    const run = waiting?.shift();
    if (run) run();
    else held.delete(name);
  };
  return {
    request(name: string, ...args: any[]): Promise<unknown> {
      const callback = args[args.length - 1] as (lock: unknown) => Promise<unknown>;
      const options = (args.length > 1 ? args[0] : {}) as { ifAvailable?: boolean; signal?: AbortSignal };
      return new Promise((resolve, reject) => {
        const grant = () => {
          Promise.resolve(callback({ name }))
            .then(resolve, reject)
            .finally(() => next(name));
        };
        if (!held.has(name)) {
          held.add(name);
          grant();
          return;
        }
        if (options.ifAvailable) {
          Promise.resolve(callback(null)).then(resolve, reject);
          return;
        }
        const queue = queues.get(name) ?? [];
        queue.push(grant);
        queues.set(name, queue);
        options.signal?.addEventListener("abort", () => {
          const index = queue.indexOf(grant);
          if (index >= 0) queue.splice(index, 1);
          reject(Object.assign(new Error("aborted"), { name: "AbortError" }));
        });
      });
    },
    query: async () => ({ held: [...held].map((name) => ({ name })) }),
  };
}

/** A fake database recording every statement, in order, with the page that sent it. */
function fakeDatabase(log: string[], label: string): OpenedDatabase {
  return {
    created: true,
    exec: async (sql) => {
      log.push(`${label}:${sql}`);
      await new Promise((resolve) => setTimeout(resolve, 1));
      return [{ sql }];
    },
    close: vi.fn(async () => undefined),
  };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

/**
 * Opens the copy as a page of its own that can go away like a reloaded or crashed tab: the browser
 * frees its locks and its channel goes silent, without the page running any code.
 */
function pageMaker() {
  const locks = fakeLocks();
  const RealChannel = globalThis.BroadcastChannel;
  return async (userId: string, openLocal: () => Promise<OpenedDatabase>) => {
    let alive = true;
    const frees: (() => void)[] = [];
    const channels: BroadcastChannel[] = [];
    vi.stubGlobal("navigator", {
      locks: {
        request: (name: string, ...args: any[]) => {
          const callback = args.pop() as (lock: unknown) => Promise<unknown>;
          const untilGone = (lock: unknown) =>
            alive
              ? Promise.race([Promise.resolve(callback(lock)), new Promise<void>((free) => frees.push(free))])
              : Promise.resolve();
          return locks.request(name, ...args, untilGone);
        },
      },
    });
    vi.stubGlobal(
      "BroadcastChannel",
      class extends RealChannel {
        constructor(name: string) {
          super(name);
          channels.push(this);
        }
        postMessage(message: unknown) {
          if (alive) super.postMessage(message);
        }
      },
    );
    const database = await openSharedDatabase(userId, openLocal);
    const die = () => {
      alive = false;
      for (const channel of channels) channel.close();
      for (const free of frees) free();
    };
    return { ...database, die };
  };
}

/** The answer of `promise`, or "still waiting" after half a second (the turn timeout is 30 seconds). */
const soon = <T>(promise: Promise<T>) =>
  Promise.race([promise, new Promise<string>((resolve) => setTimeout(() => resolve("still waiting"), 500))]);

describe("shared device database", () => {
  beforeEach(() => {
    vi.stubGlobal("navigator", { ...navigator, locks: fakeLocks() });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("the first page holds the database; a second page sends its statements to it and gets the answers", async () => {
    const log: string[] = [];
    const openA = vi.fn(async () => fakeDatabase(log, "files"));
    const openB = vi.fn(async () => fakeDatabase(log, "never"));

    const a = await openSharedDatabase("u1", openA);
    const b = await openSharedDatabase("u1", openB);

    expect(openA).toHaveBeenCalledTimes(1);
    expect(openB).not.toHaveBeenCalled();
    expect(await b.exclusive(() => b.exec("SELECT 1"))).toEqual([{ sql: "SELECT 1" }]);
    expect(log).toEqual(["files:SELECT 1"]);

    await b.close();
    await a.close();
  });

  it("with a third page open, a page's turn is not released by the page that did not ask for it", async () => {
    const log: string[] = [];
    const a = await openSharedDatabase("u5", async () => fakeDatabase(log, "files"));
    const b = await openSharedDatabase("u5", async () => fakeDatabase(log, "never"));
    const c = await openSharedDatabase("u5", async () => fakeDatabase(log, "never"));

    expect(
      await b.exclusive(async () => {
        await b.exec("BEGIN");
        await settle();
        await b.exec("B1");
        return b.exec("COMMIT");
      }),
    ).toEqual([{ sql: "COMMIT" }]);
    expect(log).toEqual(["files:BEGIN", "files:B1", "files:COMMIT"]);

    await c.close();
    await b.close();
    await a.close();
  });

  it("a transaction of one page never interleaves with another page's statements", async () => {
    const log: string[] = [];
    const a = await openSharedDatabase("u2", async () => fakeDatabase(log, "db"));
    const b = await openSharedDatabase("u2", async () => fakeDatabase(log, "never"));

    await Promise.all([
      b.exclusive(async () => {
        await b.exec("BEGIN");
        await b.exec("B1");
        await b.exec("COMMIT");
      }),
      a.exclusive(async () => {
        await a.exec("BEGIN");
        await a.exec("A1");
        await a.exec("COMMIT");
      }),
    ]);

    const statements = log.map((line) => line.split(":")[1]);
    const firstCommit = statements.indexOf("COMMIT");
    expect(statements.slice(0, firstCommit + 1)).toHaveLength(3);
    expect(statements.slice(firstCommit + 1)).toHaveLength(3);
    expect(new Set(statements.slice(0, 3))).not.toEqual(new Set(["BEGIN", "A1", "B1"]));

    await b.close();
    await a.close();
  });

  it("when the holder closes, the waiting page takes over, opening the files itself (retrying while they are released)", async () => {
    const log: string[] = [];
    const a = await openSharedDatabase("u3", async () => fakeDatabase(log, "a"));
    let attempts = 0;
    const openB = vi.fn(async () => {
      attempts++;
      if (attempts === 1) throw new Error("NoModificationAllowedError: Access Handles cannot be created");
      return fakeDatabase(log, "b");
    });
    const b = await openSharedDatabase("u3", openB);

    await a.close();
    await new Promise((resolve) => setTimeout(resolve, 300));

    expect(openB).toHaveBeenCalledTimes(2);
    expect(await b.exclusive(() => b.exec("SELECT 2"))).toEqual([{ sql: "SELECT 2" }]);
    expect(log).toEqual(["b:SELECT 2"]);
    await b.close();
  });

  it("withDatabaseReleased closes the copy in every page before running the removal", async () => {
    const log: string[] = [];
    const database = fakeDatabase(log, "a");
    const onShutdown = vi.fn();
    await openSharedDatabase("u4", async () => database, onShutdown);

    const removal = vi.fn(async () => "removed");
    expect(await withDatabaseReleased("u4", removal)).toBe("removed");
    await settle();

    expect(database.close).toHaveBeenCalled();
    expect(onShutdown).toHaveBeenCalled();
    expect(removal).toHaveBeenCalledTimes(1);
  });

  it("a page that goes away during its turn is rolled back, and the next page is served at once", async () => {
    const log: string[] = [];
    const openPage = pageMaker();
    const a = await openPage("u6", async () => fakeDatabase(log, "db"));
    const b = await openPage("u6", async () => fakeDatabase(log, "never"));
    const c = await openPage("u6", async () => fakeDatabase(log, "never"));

    void b
      .exclusive(async () => {
        await b.exec("BEGIN");
        await b.exec("B1");
        await new Promise(() => undefined);
      })
      .catch(() => undefined);
    await settle();
    b.die();

    expect(await soon(c.exclusive(() => c.exec("C1")))).toEqual([{ sql: "C1" }]);
    expect(await soon(a.exclusive(() => a.exec("A1")))).toEqual([{ sql: "A1" }]);
    expect(log).toEqual(["db:BEGIN", "db:B1", "db:ROLLBACK", "db:C1", "db:A1"]);

    await c.close();
    await a.close();
  });

  it("turns asked for by a page that has gone away cost the others nothing", async () => {
    const log: string[] = [];
    const openPage = pageMaker();
    const a = await openPage("u7", async () => fakeDatabase(log, "db"));
    const b = await openPage("u7", async () => fakeDatabase(log, "never"));

    let finishA: () => void = () => undefined;
    const busy = a.exclusive(() => new Promise<void>((resolve) => (finishA = resolve)));
    for (let i = 0; i < 5; i++) void b.exclusive(() => b.exec(`B${i}`)).catch(() => undefined);
    await settle();
    b.die();
    const next = a.exclusive(() => a.exec("A1"));
    finishA();
    await busy;

    expect(await soon(next)).toEqual([{ sql: "A1" }]);
    expect(log.filter((line) => /db:B\d/.test(line))).toEqual([]);
    await a.close();
  });

  it.each([2, 3])(
    "with %i pages, a read cut short because the holder went away is answered by the next one",
    async (pages) => {
      const log: string[] = [];
      const openPage = pageMaker();
      const silent: OpenedDatabase = {
        created: true,
        exec: () => new Promise(() => undefined),
        close: async () => undefined,
      };
      const a = await openPage(`u10-${pages}`, async () => silent);
      const c = pages === 3 ? await openPage(`u10-${pages}`, async () => fakeDatabase(log, "c")) : undefined;
      const b = await openPage(`u10-${pages}`, async () => fakeDatabase(log, "b"));

      const read = b.exclusive(() => b.exec("SELECT 1"));
      await settle();
      a.die();

      expect(await soon(read)).toEqual([{ sql: "SELECT 1" }]);
      expect(log).toEqual([pages === 3 ? "c:SELECT 1" : "b:SELECT 1"]);
      await b.close();
      await c?.close();
    },
  );

  it("a tab still running an older version, which names no page, keeps its turn", async () => {
    const log: string[] = [];
    const a = await openSharedDatabase("u9", async () => fakeDatabase(log, "db"));
    const old = new BroadcastChannel("nja-offline-db:u9");
    const answer = new Promise((resolve) => {
      old.onmessage = (event: MessageEvent) => {
        if (event.data.kind === "granted")
          setTimeout(() => old.postMessage({ kind: "exec", id: "e1", lease: "l1", sql: "O1" }), 20);
        if (event.data.kind === "result") resolve(event.data);
      };
    });
    old.postMessage({ kind: "lease", id: "l1" });

    expect(await soon(answer)).toMatchObject({ ok: true, rows: [{ sql: "O1" }] });
    expect(log).toEqual(["db:O1"]);
    old.close();
    await a.close();
  });

  it.each([2, 3])(
    "with %i pages, when the holder goes away during another page's turn, that turn fails at once and the next ones are served",
    async (pages) => {
      const log: string[] = [];
      const openPage = pageMaker();
      const stuck: OpenedDatabase = {
        created: true,
        exec: (sql) => (sql === "B1" ? new Promise(() => undefined) : Promise.resolve([{ sql }])),
        close: async () => undefined,
      };
      const a = await openPage(`u8-${pages}`, async () => stuck);
      const c = pages === 3 ? await openPage(`u8-${pages}`, async () => fakeDatabase(log, "c")) : undefined;
      const b = await openPage(`u8-${pages}`, async () => fakeDatabase(log, "b"));

      const turn = b
        .exclusive(async () => {
          await b.exec("BEGIN");
          try {
            await b.exec("B1");
          } catch (error) {
            await b.exec("ROLLBACK").catch(() => undefined);
            throw error;
          }
        })
        .then(
          () => "done",
          () => "failed",
        );
      const next = b.exclusive(() => b.exec("B2"));
      await settle();
      a.die();

      expect(await soon(turn)).toBe("failed");
      expect(await soon(next)).toEqual([{ sql: "B2" }]);
      // Nothing of the failed turn reaches the new holder's database.
      expect(log).toEqual([pages === 3 ? "c:B2" : "b:B2"]);

      await b.close();
      await c?.close();
    },
  );
});
