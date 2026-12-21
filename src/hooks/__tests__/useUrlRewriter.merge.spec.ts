import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useUrlRewriter } from "../url.rewriter";

const openAt = (url: string) => window.history.replaceState(null, "", url);
const current = () => `${window.location.pathname}${window.location.search}${window.location.hash}`;

describe("useUrlRewriter merge", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    openAt("/");
  });

  it("keeps the current parameters in order and overwrites a given one in place", () => {
    openAt("/accounts/1?section=value&from=2016-01-01&sort%5Bx%5D=name&to=2016-06-30");
    const { result } = renderHook(() => useUrlRewriter());

    result.current({ page: "/accounts", id: "1", additionalParameters: { from: "2017-01-01" }, merge: true });

    expect(current()).toBe("/accounts/1?section=value&from=2017-01-01&sort%5Bx%5D=name&to=2016-06-30");
  });

  it("appends a parameter the address does not have yet", () => {
    openAt("/accounts/1?section=value");
    const { result } = renderHook(() => useUrlRewriter());

    result.current({
      page: "/accounts",
      id: "1",
      additionalParameters: { from: "2017-01-01", to: "2017-12-31" },
      merge: true,
    });

    expect(current()).toBe("/accounts/1?section=value&from=2017-01-01&to=2017-12-31");
  });

  it("removes a parameter given as undefined or null, and keeps the rest", () => {
    openAt("/things?a=1&b=2&c=3");
    const { result } = renderHook(() => useUrlRewriter());

    result.current({ page: "/things", additionalParameters: { a: undefined, c: null }, merge: true });

    expect(current()).toBe("/things?b=2");
  });

  it("writes an array as repeated keys at the first key's place and keeps another repeated key", () => {
    openAt("/things?k=x&s=1&k=y&r=a&r=b");
    const { result } = renderHook(() => useUrlRewriter());

    result.current({ page: "/things", additionalParameters: { k: ["p", "q", "r"] }, merge: true });

    expect(current()).toBe("/things?k=p&k=q&k=r&s=1&r=a&r=b");
  });

  it("keeps the hash and drops the question mark when no parameter is left", () => {
    openAt("/things?a=1#notes");
    const { result } = renderHook(() => useUrlRewriter());

    result.current({ page: "/things", additionalParameters: { a: undefined }, merge: true });

    expect(current()).toBe("/things#notes");
  });

  it("replaces the history entry by default and pushes one when told to", () => {
    openAt("/things?a=1");
    const replace = vi.spyOn(window.history, "replaceState");
    const push = vi.spyOn(window.history, "pushState");
    const { result } = renderHook(() => useUrlRewriter());

    result.current({ page: "/things", additionalParameters: { a: "2" }, merge: true });
    expect(replace).toHaveBeenCalledTimes(1);
    expect(push).not.toHaveBeenCalled();

    result.current({ page: "/things", additionalParameters: { a: "3" }, merge: true, mode: "push" });
    expect(push).toHaveBeenCalledTimes(1);
    expect(current()).toBe("/things?a=3");
  });

  it("without merge builds the address from the given parameters only, as before", () => {
    openAt("/things?a=1#notes");
    const { result } = renderHook(() => useUrlRewriter());

    result.current({ page: "/things", additionalParameters: { b: "2" } });

    expect(current()).toBe("/things?b=2");
  });
});
