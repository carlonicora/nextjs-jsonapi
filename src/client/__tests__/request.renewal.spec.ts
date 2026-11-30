import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const API_URL = "http://api.test/users";
const RENEW_PATH = "/offline-shell";

type Answer = { status: number; body?: unknown } | "reject";

function setCookie(value: string): void {
  document.cookie = `token=${value}; path=/`;
}

function clearCookie(): void {
  document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
}

function authOf(call: unknown[]): string | undefined {
  const init = call[1] as RequestInit | undefined;
  return (init?.headers as Record<string, string> | undefined)?.Authorization;
}

describe("directFetch token renewal", () => {
  let apiAnswers: Answer[];
  let renewal: () => void;
  let renewRejects: boolean;
  let fetchMock: ReturnType<typeof vi.fn>;
  let reload: ReturnType<typeof vi.fn>;

  const apiCalls = () => fetchMock.mock.calls.filter((call) => call[0] !== RENEW_PATH);
  const renewCalls = () => fetchMock.mock.calls.filter((call) => call[0] === RENEW_PATH);

  async function load(options: { renewPath?: string | null } = {}) {
    vi.resetModules();
    const { configureAuth } = await import("../../features/auth/config");
    const renewPath = options.renewPath === null ? undefined : (options.renewPath ?? RENEW_PATH);
    configureAuth({ updateToken: vi.fn(), removeToken: vi.fn(), ...(renewPath ? { renewPath } : {}) });
    return await import("../request");
  }

  beforeEach(() => {
    apiAnswers = [];
    renewal = () => setCookie("new");
    renewRejects = false;
    reload = vi.fn();
    vi.stubGlobal("location", { ...window.location, reload });
    fetchMock = vi.fn(async (url: string) => {
      if (url === RENEW_PATH) {
        if (renewRejects) throw new TypeError("Failed to fetch");
        renewal();
        return new Response("", { status: 200 });
      }
      const answer = apiAnswers.shift() ?? { status: 200, body: {} };
      if (answer === "reject") throw new TypeError("Failed to fetch");
      return new Response(JSON.stringify(answer.body ?? {}), { status: answer.status });
    });
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    clearCookie();
    vi.unstubAllGlobals();
  });

  const expired = { status: 401, body: { message: "Token expired" } };

  it("renews and resends once on a 401 Token expired", async () => {
    const { directFetch } = await load();
    setCookie("old");
    apiAnswers = [expired, { status: 200, body: {} }];

    const response = await directFetch({ method: "GET", url: API_URL, token: "old", language: "en" });

    expect(response.status).toBe(200);
    expect(apiCalls()).toHaveLength(2);
    expect(authOf(apiCalls()[1])).toBe("Bearer new");
  });

  it("does not renew a 401 with another message", async () => {
    const { directFetch } = await load();
    setCookie("old");
    apiAnswers = [{ status: 401, body: { message: "Unauthorised" } }];

    const response = await directFetch({ method: "GET", url: API_URL, token: "old", language: "en" });

    expect(response.status).toBe(401);
    expect(renewCalls()).toHaveLength(0);
    expect(apiCalls()).toHaveLength(1);
  });

  it("does not renew a token passed explicitly that is not the cookie", async () => {
    const { directFetch } = await load();
    setCookie("old");
    apiAnswers = [expired];

    const response = await directFetch({ method: "GET", url: API_URL, token: "pending-2fa", language: "en" });

    expect(response.status).toBe(401);
    expect(apiCalls()).toHaveLength(1);
    expect(renewCalls()).toHaveLength(0);
  });

  it("resends with the newer cookie without renewing", async () => {
    const { directFetch } = await load();
    setCookie("old");
    apiAnswers = [{ status: 200, body: {} }];
    // The cookie changes after the call was sent with the old token (another tab renewed it).
    fetchMock.mockImplementationOnce(async () => {
      setCookie("new");
      return new Response(JSON.stringify(expired.body), { status: 401 });
    });

    const response = await directFetch({ method: "GET", url: API_URL, token: "old", language: "en" });

    expect(response.status).toBe(200);
    expect(renewCalls()).toHaveLength(0);
    expect(apiCalls()).toHaveLength(2);
    expect(authOf(apiCalls()[1])).toBe("Bearer new");
  });

  it("reloads once when the renewal finds the user signed out", async () => {
    const { directFetch } = await load();
    setCookie("old");
    renewal = () => clearCookie();
    apiAnswers = [expired];

    const response = await directFetch({ method: "GET", url: API_URL, token: "old", language: "en" });

    expect(response.status).toBe(401);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(apiCalls()).toHaveLength(1);
  });

  it("returns the 401 when the site is unreachable", async () => {
    const { directFetch } = await load();
    setCookie("old");
    renewRejects = true;
    apiAnswers = [expired];

    const response = await directFetch({ method: "GET", url: API_URL, token: "old", language: "en" });

    expect(response.status).toBe(401);
    expect(reload).not.toHaveBeenCalled();
    expect(apiCalls()).toHaveLength(1);
  });

  it("returns the 401 when the middleware did not renew (same token)", async () => {
    const { directFetch } = await load();
    setCookie("old");
    renewal = () => setCookie("old");
    apiAnswers = [expired];

    const response = await directFetch({ method: "GET", url: API_URL, token: "old", language: "en" });

    expect(response.status).toBe(401);
    expect(renewCalls()).toHaveLength(1);
    expect(apiCalls()).toHaveLength(1);
    expect(reload).not.toHaveBeenCalled();
  });

  it("returns a 403 sent with the cookie token unchanged", async () => {
    const { directFetch } = await load();
    setCookie("old");
    apiAnswers = [{ status: 403, body: { message: "Forbidden" } }];

    const response = await directFetch({ method: "GET", url: API_URL, token: "old", language: "en" });

    expect(response.status).toBe(403);
    expect(renewCalls()).toHaveLength(0);
    expect(apiCalls()).toHaveLength(1);
    expect(reload).not.toHaveBeenCalled();
  });

  it("resends at most once", async () => {
    const { directFetch } = await load();
    setCookie("old");
    apiAnswers = [expired, expired];

    const response = await directFetch({ method: "GET", url: API_URL, token: "old", language: "en" });

    expect(response.status).toBe(401);
    expect(apiCalls()).toHaveLength(2);
    expect(renewCalls()).toHaveLength(1);
  });

  it("three concurrent 401s share one renewal", async () => {
    const { directFetch } = await load();
    setCookie("old");
    fetchMock.mockImplementation(async (url: string, init?: RequestInit) => {
      if (url === RENEW_PATH) {
        await new Promise((resolve) => setTimeout(resolve, 0));
        setCookie("new");
        return new Response("", { status: 200 });
      }
      const auth = (init?.headers as Record<string, string>).Authorization;
      return auth === "Bearer new"
        ? new Response("{}", { status: 200 })
        : new Response(JSON.stringify(expired.body), { status: 401 });
    });

    const responses = await Promise.all(
      [1, 2, 3].map(() => directFetch({ method: "GET", url: API_URL, token: "old", language: "en" })),
    );

    expect(renewCalls()).toHaveLength(1);
    expect(responses.map((response) => response.status)).toEqual([200, 200, 200]);
  });

  it("three concurrent 401s, signed out → one reload", async () => {
    const { directFetch } = await load();
    setCookie("old");
    fetchMock.mockImplementation(async (url: string) => {
      if (url === RENEW_PATH) {
        await new Promise((resolve) => setTimeout(resolve, 0));
        clearCookie();
        return new Response("", { status: 200 });
      }
      return new Response(JSON.stringify(expired.body), { status: 401 });
    });

    const responses = await Promise.all(
      [1, 2, 3].map(() => directFetch({ method: "GET", url: API_URL, token: "old", language: "en" })),
    );

    expect(renewCalls()).toHaveLength(1);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(responses.map((response) => response.status)).toEqual([401, 401, 401]);
  });

  it("reloads on a 403 without a token after a signed-in call", async () => {
    const { directFetch } = await load();
    setCookie("old");
    apiAnswers = [
      { status: 200, body: {} },
      { status: 403, body: {} },
    ];

    await directFetch({ method: "GET", url: API_URL, token: "old", language: "en" });
    clearCookie();
    const response = await directFetch({ method: "GET", url: API_URL, language: "en" });

    expect(response.status).toBe(403);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("does not reload on a 403 when the page never sent a token", async () => {
    const { directFetch } = await load();
    apiAnswers = [{ status: 403, body: {} }];

    const response = await directFetch({ method: "GET", url: API_URL, language: "en" });

    expect(response.status).toBe(403);
    expect(reload).not.toHaveBeenCalled();
  });

  it("changes nothing without renewPath", async () => {
    const { directFetch } = await load({ renewPath: null });
    setCookie("old");
    apiAnswers = [expired];

    const response = await directFetch({ method: "GET", url: API_URL, token: "old", language: "en" });

    expect(response.status).toBe(401);
    expect(apiCalls()).toHaveLength(1);
    expect(renewCalls()).toHaveLength(0);
  });

  it("resent call network error goes through the offline handling", async () => {
    const { directFetch } = await load();
    // Fresh module instances after the reset: configure the ones `request` now uses.
    const { configureJsonApi } = await import("../../unified/JsonApiRequest");
    const { configureClientJsonApi } = await import("../JsonApiClient");
    const { DataClassRegistry } = await import("../../core/registry/DataClassRegistry");
    const fixtures = await import("../../offline/__tests__/offline-fixtures");
    const { getOfflineState } = await import("../../offline/state");
    DataClassRegistry.registerObjectClass(fixtures.Npcs, fixtures.TestModel as any);
    DataClassRegistry.registerObjectClass(fixtures.Factions, fixtures.TestModel as any);
    configureJsonApi({ apiUrl: "http://api.test/" });
    configureClientJsonApi({ apiUrl: "http://api.test/" });
    await fixtures.setUpOffline();
    try {
      setCookie("old");
      apiAnswers = [expired, "reject"];

      const response = await directFetch({
        method: "GET",
        url: "http://api.test/npcs/n1",
        token: "old",
        language: "en",
      });

      expect(renewCalls()).toHaveLength(1);
      expect(apiCalls()).toHaveLength(2);
      expect(getOfflineState().online).toBe(false);
      expect(response.ok).toBe(true);
      expect((response.data as any).data.attributes.name).toBe("Alda");
    } finally {
      fixtures.tearDownOffline();
    }
  });
});
