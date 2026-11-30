import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configureOffline } from "../../config";
import { offlineConfig, tearDownOffline } from "../../__tests__/offline-fixtures";
import { refreshSession } from "../session-refresh";

const clearToken = () => {
  document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
};

describe("refreshSession", () => {
  beforeEach(() => {
    clearToken();
    configureOffline(offlineConfig());
  });

  afterEach(() => {
    tearDownOffline();
    clearToken();
    vi.unstubAllGlobals();
  });

  it("returns ok when the token cookie is present after the request, and fetches the shell same-origin", async () => {
    const fetchMock = vi.fn(async () => {
      document.cookie = "token=t1; path=/";
      return new Response("");
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(refreshSession()).resolves.toBe("ok");
    expect(fetchMock).toHaveBeenCalledWith("/offline-shell", { cache: "no-store", credentials: "same-origin" });
  });

  it("returns expired when the token cookie is absent after the request", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("")),
    );

    await expect(refreshSession()).resolves.toBe("expired");
  });

  it("returns unreachable when the request throws", async () => {
    document.cookie = "token=t1; path=/";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      }),
    );

    await expect(refreshSession()).resolves.toBe("unreachable");
  });
});
