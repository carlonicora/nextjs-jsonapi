import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type TokenModule = typeof import("../token");

const b64url = (value: object): string =>
  btoa(JSON.stringify(value)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

const now = () => Math.floor(Date.now() / 1000);

/** A JWT whose exp is `secondsFromNow` away; `extra` adds payload claims. */
const jwt = (secondsFromNow: number, extra: object = {}): string =>
  `${b64url({ alg: "HS256" })}.${b64url({ exp: now() + secondsFromNow, ...extra })}.sig`;

const setToken = (value: string) => {
  document.cookie = `token=${value}; path=/`;
};
const clearToken = () => {
  document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
};

/** Fresh module state per test: token.ts and the auth config it reads. */
async function load(options: { renewPath?: string } = { renewPath: "/offline-shell" }): Promise<TokenModule> {
  vi.resetModules();
  const token = await import("../token");
  const { configureAuth } = await import("../../features/auth/config");
  configureAuth({ updateToken: vi.fn(), removeToken: vi.fn(), ...options });
  return token;
}

describe("token renewal primitives", () => {
  let reload: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    clearToken();
    reload = vi.fn();
    vi.stubGlobal("location", { ...window.location, reload, pathname: "/" });
  });

  afterEach(() => {
    clearToken();
    vi.unstubAllGlobals();
  });

  describe("isTokenExpiring", () => {
    it("is true when past or within 300 s, false otherwise or when undecodable", async () => {
      const { isTokenExpiring } = await load();
      expect(isTokenExpiring(jwt(-10))).toBe(true);
      expect(isTokenExpiring(jwt(200))).toBe(true);
      expect(isTokenExpiring(jwt(3600))).toBe(false);
      expect(isTokenExpiring(undefined)).toBe(false);
      expect(isTokenExpiring("garbage")).toBe(false);
    });

    it("decodes base64url payloads that contain - and _", async () => {
      const { isTokenExpiring } = await load();
      const fresh = jwt(3600, { sub: "??>>??>>" });
      const stale = jwt(-10, { sub: "??>>??>>" });
      expect(fresh.split(".")[1]).toMatch(/[-_]/);
      expect(stale.split(".")[1]).toMatch(/[-_]/);
      expect(isTokenExpiring(fresh)).toBe(false);
      expect(isTokenExpiring(stale)).toBe(true);
    });
  });

  describe("renewClientToken", () => {
    it("returns renewed when the request changes the token cookie", async () => {
      const { renewClientToken } = await load();
      setToken("old");
      const fetchMock = vi.fn(async () => {
        setToken("new");
        return new Response("");
      });
      vi.stubGlobal("fetch", fetchMock);

      await expect(renewClientToken()).resolves.toBe("renewed");
      expect(fetchMock).toHaveBeenCalledWith("/offline-shell", { cache: "no-store", credentials: "same-origin" });
    });

    it("returns signedOut when the request clears the token cookie", async () => {
      const { renewClientToken } = await load();
      setToken("old");
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => {
          clearToken();
          return new Response("");
        }),
      );

      await expect(renewClientToken()).resolves.toBe("signedOut");
    });

    it("returns unreachable when the request throws and the cookie is unchanged", async () => {
      const { renewClientToken } = await load();
      setToken("old");
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => {
          throw new TypeError("Failed to fetch");
        }),
      );

      await expect(renewClientToken()).resolves.toBe("unreachable");
    });

    it("returns renewed when the request throws but another tab changed the cookie meanwhile", async () => {
      const { renewClientToken } = await load();
      setToken("old");
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => {
          setToken("new");
          throw new TypeError("Failed to fetch");
        }),
      );

      await expect(renewClientToken()).resolves.toBe("renewed");
    });

    it("returns unreachable when the request answers but the token is unchanged", async () => {
      const { renewClientToken } = await load();
      setToken("old");
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => new Response("")),
      );

      await expect(renewClientToken()).resolves.toBe("unreachable");
    });

    it("returns unreachable and never fetches when renewPath is not configured", async () => {
      const { renewClientToken } = await load({});
      setToken("old");
      const fetchMock = vi.fn(async () => new Response(""));
      vi.stubGlobal("fetch", fetchMock);

      await expect(renewClientToken()).resolves.toBe("unreachable");
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("shares one in-flight renewal between concurrent callers, and starts a new one after it settles", async () => {
      const { renewClientToken } = await load();
      setToken("old");
      let release: () => void = () => {};
      const fetchMock = vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            release = () => {
              setToken("new");
              resolve(new Response(""));
            };
          }),
      );
      vi.stubGlobal("fetch", fetchMock);

      const calls = [renewClientToken(), renewClientToken(), renewClientToken()];
      await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
      release();
      await expect(Promise.all(calls)).resolves.toEqual(["renewed", "renewed", "renewed"]);
      expect(fetchMock).toHaveBeenCalledTimes(1);

      fetchMock.mockImplementation(async () => new Response(""));
      await expect(renewClientToken()).resolves.toBe("unreachable");
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });
  });

  describe("reloadForSignIn", () => {
    it("reloads the page at most once", async () => {
      const { reloadForSignIn } = await load();
      reloadForSignIn();
      reloadForSignIn();
      expect(reload).toHaveBeenCalledTimes(1);
    });
  });

  describe("signed-in request flag", () => {
    it("is set by noteSignedInRequest", async () => {
      const { noteSignedInRequest, hasSentSignedInRequest } = await load();
      noteSignedInRequest();
      expect(hasSentSignedInRequest()).toBe(true);
    });

    it("is false on a fresh module", async () => {
      const { hasSentSignedInRequest } = await load();
      expect(hasSentSignedInRequest()).toBe(false);
    });
  });

  describe("resolveSocketToken", () => {
    it("returns a fresh cookie token without renewing", async () => {
      const { resolveSocketToken } = await load();
      const token = jwt(3600);
      setToken(token);
      const fetchMock = vi.fn(async () => new Response(""));
      vi.stubGlobal("fetch", fetchMock);

      await expect(resolveSocketToken("prop")).resolves.toBe(token);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("returns a fresh fallback when there is no cookie", async () => {
      const { resolveSocketToken } = await load();
      const prop = jwt(3600);
      const fetchMock = vi.fn(async () => new Response(""));
      vi.stubGlobal("fetch", fetchMock);

      await expect(resolveSocketToken(prop)).resolves.toBe(prop);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("renews an expiring fallback and returns the new cookie", async () => {
      const { resolveSocketToken } = await load();
      const fresh = jwt(3600);
      const fetchMock = vi.fn(async () => {
        setToken(fresh);
        return new Response("");
      });
      vi.stubGlobal("fetch", fetchMock);

      await expect(resolveSocketToken(jwt(-10))).resolves.toBe(fresh);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("renews an expiring cookie and returns the new cookie", async () => {
      const { resolveSocketToken } = await load();
      setToken(jwt(-10));
      const fresh = jwt(3600, { sub: "renewed" });
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => {
          setToken(fresh);
          return new Response("");
        }),
      );

      await expect(resolveSocketToken("prop")).resolves.toBe(fresh);
    });

    it("reloads for sign-in and returns the old token when the renewal signs out", async () => {
      const { resolveSocketToken } = await load();
      const old = jwt(-10);
      setToken(old);
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => {
          clearToken();
          return new Response("");
        }),
      );

      await expect(resolveSocketToken("prop")).resolves.toBe(old);
      expect(reload).toHaveBeenCalledTimes(1);
    });

    it("returns the old token when the renewal request throws", async () => {
      const { resolveSocketToken } = await load();
      const old = jwt(-10);
      setToken(old);
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => {
          throw new TypeError("Failed to fetch");
        }),
      );

      await expect(resolveSocketToken("prop")).resolves.toBe(old);
      expect(reload).not.toHaveBeenCalled();
    });

    it("returns an expiring cookie as is when renewPath is not configured", async () => {
      const { resolveSocketToken } = await load({});
      const old = jwt(-10);
      setToken(old);
      const fetchMock = vi.fn(async () => new Response(""));
      vi.stubGlobal("fetch", fetchMock);

      await expect(resolveSocketToken("prop")).resolves.toBe(old);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });
});
