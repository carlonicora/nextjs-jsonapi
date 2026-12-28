import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }));
vi.mock("../../data/user.service", () => ({ UserService: { findMany } }));

import { useUserSearch } from "../useUserSearch";

type Answer = { resolve: (users: { id: string }[]) => void; reject: (error: Error) => void };

const searches = () => findMany.mock.calls.map(([params]) => params.search);

describe("useUserSearch", () => {
  let answers: Answer[];
  const answer = (index: number, ...ids: string[]) =>
    act(async () => answers[index].resolve(ids.map((id) => ({ id }))));

  beforeEach(() => {
    vi.useFakeTimers();
    answers = [];
    findMany.mockReset();
    findMany.mockImplementation(() => new Promise((resolve, reject) => answers.push({ resolve, reject })));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const start = async () => {
    const view = renderHook(() => useUserSearch());
    act(() => void view.result.current.loadUsers(""));
    await answer(0, "u1", "u2");
    return view.result;
  };
  const type = (result: Awaited<ReturnType<typeof start>>, query: string) =>
    act(() => result.current.setSearchQuery(query));
  const wait = () => act(() => void vi.advanceTimersByTime(500));

  it("drops the results of a search when it is cleared", async () => {
    const result = await start();
    type(result, "mar");
    wait();
    await answer(1, "u1");

    act(() => result.current.clearSearch());

    expect(result.current.users).toEqual([]);
    expect(result.current.searchQuery).toBe("");
    expect(result.current.isLoading).toBe(false);
  });

  it("ignores a search that answers after it was cleared", async () => {
    const result = await start();
    type(result, "mar");
    wait();
    act(() => result.current.clearSearch());
    act(() => void result.current.loadUsers(""));

    await answer(2, "u1", "u2");
    await answer(1, "u1");

    expect(result.current.users.map((user) => user.id)).toEqual(["u1", "u2"]);
    expect(result.current.isLoading).toBe(false);
  });

  it("sends nothing for a search cleared before it was asked, and keeps the full list", async () => {
    const result = await start();
    type(result, "mar");
    act(() => result.current.clearSearch());
    wait();

    expect(searches()).toEqual([""]);
    expect(result.current.users).toHaveLength(2);
    expect(result.current.isLoading).toBe(false);
  });

  it("asks once for a list already being loaded", () => {
    const { result } = renderHook(() => useUserSearch());
    act(() => {
      void result.current.loadUsers("");
      void result.current.loadUsers("");
    });

    expect(searches()).toEqual([""]);
  });

  it("sends nothing when the user types back to the query already shown", async () => {
    const result = await start();
    type(result, "m");
    type(result, "");
    wait();

    expect(searches()).toEqual([""]);
    expect(result.current.isLoading).toBe(false);
  });

  it("can ask again after a failed load", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { result } = renderHook(() => useUserSearch());
    act(() => void result.current.loadUsers(""));
    await act(async () => answers[0].reject(new Error("down")));
    expect(result.current.isLoading).toBe(false);

    act(() => void result.current.loadUsers(""));
    await answer(1, "u1");

    expect(result.current.users).toHaveLength(1);
    expect(consoleError).toHaveBeenCalledTimes(1);
    consoleError.mockRestore();
  });

  it("drops the names of the query before when a search fails, and asks again when it is typed back", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const result = await start();
    type(result, "mar");
    wait();
    await act(async () => answers[1].reject(new Error("down")));

    expect(result.current.users).toEqual([]);
    expect(result.current.isLoading).toBe(false);

    type(result, "marx");
    type(result, "mar");
    wait();
    await answer(2, "u1");

    expect(searches()).toEqual(["", "mar", "mar"]);
    expect(result.current.users.map((user) => user.id)).toEqual(["u1"]);
    consoleError.mockRestore();
  });
});
