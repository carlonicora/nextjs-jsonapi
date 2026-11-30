import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { io, fakeSocket, getRenewPath, resolveSocketToken } = vi.hoisted(() => {
  const fakeSocket = {
    id: undefined,
    connected: true,
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
    connect: vi.fn(),
    disconnect: vi.fn(),
    removeAllListeners: vi.fn(),
  };
  return {
    fakeSocket,
    io: vi.fn((_url: string, _options: any) => fakeSocket),
    getRenewPath: vi.fn<() => string | undefined>(),
    resolveSocketToken: vi.fn<(fallback: string) => Promise<string>>(),
  };
});
vi.mock("socket.io-client", () => ({ default: io }));
vi.mock("../../client/token", () => ({ getRenewPath, resolveSocketToken }));

import { useSocket } from "../useSocket";

describe("useSocket handshake auth", () => {
  beforeEach(() => {
    io.mockClear();
    getRenewPath.mockReset();
    resolveSocketToken.mockReset();
  });

  it("passes an auth function that resolves the token when renewal is configured", async () => {
    getRenewPath.mockReturnValue("/offline-shell");
    resolveSocketToken.mockResolvedValue("resolved");

    renderHook(() => useSocket({ token: "t1" }));
    expect(io).toHaveBeenCalledTimes(1);
    const auth = io.mock.calls[0][1].auth;
    expect(typeof auth).toBe("function");

    const cb = vi.fn();
    auth(cb);
    await vi.waitFor(() => expect(cb).toHaveBeenCalledWith({ token: "resolved" }));
    expect(resolveSocketToken).toHaveBeenCalledWith("t1");
  });

  it("passes the token object when renewal is not configured", () => {
    getRenewPath.mockReturnValue(undefined);

    renderHook(() => useSocket({ token: "t1" }));
    expect(io).toHaveBeenCalledTimes(1);
    expect(io.mock.calls[0][1].auth).toEqual({ token: "t1" });
    expect(resolveSocketToken).not.toHaveBeenCalled();
  });
});
