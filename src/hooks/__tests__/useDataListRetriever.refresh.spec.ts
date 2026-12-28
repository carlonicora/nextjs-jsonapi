import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ClientAbstractService } from "../../core/abstracts/ClientAbstractService";
import { createMockApiData, createMockModule } from "../../testing";
import { useDataListRetriever } from "../useDataListRetriever";

function deferred<V>() {
  let resolve!: (value: V) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<V>((res, rej) => ((resolve = res), (reject = rej)));
  return { promise, resolve, reject };
}
const mockModule = createMockModule({ name: "articles" });
const row = (id: string) => createMockApiData({ type: "articles", id });
const ids = (data: unknown[] | undefined) => (data ?? []).map((item: any) => item.id);
const NEXT_PAGE = "https://api.test/articles?page[offset]=2&page[size]=2";
const answer = (rows: string[], nextLink?: string) => async (params: any) => {
  if (nextLink) params.next.next = nextLink;
  return rows.map(row);
};

describe("useDataListRetriever refresh", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.restoreAllMocks());

  it("asked during the first load, fetches again and discards the late first answer", async () => {
    const first = deferred<any[]>();
    const second = deferred<any[]>();
    const retriever = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    const { result } = renderHook(() => useDataListRetriever({ retriever, module: mockModule }));
    expect(retriever).toHaveBeenCalledTimes(1);

    await act(async () => {
      void result.current.refresh();
    });
    expect(retriever).toHaveBeenCalledTimes(2);

    await act(async () => first.resolve([row("stale")]));
    expect(result.current.data).toBeUndefined();
    expect(result.current.isLoaded).toBe(false);

    await act(async () => second.resolve([row("fresh")]));
    expect(ids(result.current.data)).toEqual(["fresh"]);
    expect(result.current.isLoaded).toBe(true);
  });

  it("asked during a refresh, keeps the newest answer and nothing of the older one", async () => {
    const older = deferred<any[]>();
    const retriever = vi.fn().mockImplementationOnce(answer(["1"]));
    const { result } = renderHook(() => useDataListRetriever({ retriever, module: mockModule }));
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    retriever.mockReturnValueOnce(older.promise).mockImplementationOnce(answer(["new"]));

    await act(async () => {
      void result.current.refresh();
    });
    await act(async () => {
      void result.current.refresh();
    });
    await act(async () => older.resolve([row("old")]));

    expect(retriever).toHaveBeenCalledTimes(3);
    expect(ids(result.current.data)).toEqual(["new"]);
  });

  it("an older load that fails late sets no error", async () => {
    const first = deferred<any[]>();
    const retriever = vi
      .fn()
      .mockReturnValueOnce(first.promise)
      .mockImplementationOnce(answer(["1"]));
    const { result } = renderHook(() => useDataListRetriever({ retriever, module: mockModule }));

    await act(async () => {
      void result.current.refresh();
    });
    await act(async () => first.reject(new Error("late")));

    expect(result.current.error).toBeUndefined();
    expect(ids(result.current.data)).toEqual(["1"]);
  });

  it("asked while a next page loads, starts from page one and leaves paging usable", async () => {
    const slowPage = deferred<any[]>();
    const nextSpy = vi.spyOn(ClientAbstractService, "next").mockReturnValueOnce(slowPage.promise as any);
    const retriever = vi.fn().mockImplementation(answer(["1", "2"], NEXT_PAGE));
    const { result } = renderHook(() =>
      useDataListRetriever({ retriever: (params) => retriever(params), module: mockModule }),
    );
    await waitFor(() => expect(result.current.next).toBeDefined());

    await act(async () => {
      void result.current.next!();
    });
    await act(async () => {
      void result.current.refresh();
    });
    await act(async () => slowPage.resolve([row("late")]));
    expect(ids(result.current.data)).toEqual(["1", "2"]);

    nextSpy.mockResolvedValueOnce([row("3")] as any);
    await act(async () => {
      void result.current.next!();
    });
    await waitFor(() => expect(ids(result.current.data)).toEqual(["1", "2", "3"]));
  });

  it("fetches a loaded one-page list again", async () => {
    const retriever = vi.fn().mockImplementationOnce(answer(["1"]));
    const { result } = renderHook(() =>
      useDataListRetriever({ retriever: (params) => retriever(params), module: mockModule, search: "" }),
    );
    await waitFor(() => expect(ids(result.current.data)).toEqual(["1"]));
    retriever.mockImplementationOnce(answer(["2"]));

    await act(async () => {
      await result.current.refresh();
    });

    expect(retriever).toHaveBeenCalledTimes(2);
    expect(ids(result.current.data)).toEqual(["2"]);
  });

  it("absorbs a reload that was waiting for the load it replaces", async () => {
    const first = deferred<any[]>();
    const retriever = vi
      .fn()
      .mockReturnValueOnce(first.promise)
      .mockImplementation(answer(["1"]));
    const { result } = renderHook(() => useDataListRetriever({ retriever, module: mockModule }));

    await act(async () => {
      void result.current.reload!();
      void result.current.refresh();
    });
    await act(async () => first.resolve([row("stale")]));

    expect(retriever).toHaveBeenCalledTimes(2);
    expect(ids(result.current.data)).toEqual(["1"]);
  });

  it("asked during a reload, wins over it", async () => {
    const slow = deferred<any[]>();
    const retriever = vi.fn().mockImplementationOnce(answer(["1"]));
    const { result } = renderHook(() => useDataListRetriever({ retriever, module: mockModule }));
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    retriever.mockReturnValueOnce(slow.promise).mockImplementationOnce(answer(["fresh"]));

    await act(async () => {
      void result.current.reload!();
    });
    await act(async () => {
      void result.current.refresh();
    });
    await act(async () => slow.resolve([row("stale")]));

    expect(retriever).toHaveBeenCalledTimes(3);
    expect(ids(result.current.data)).toEqual(["fresh"]);
  });

  it("the first load still fetches once when the caller passes new parameter objects on every render", async () => {
    const first = deferred<any[]>();
    const retriever = vi.fn().mockReturnValue(first.promise);
    const { rerender, result } = renderHook(() =>
      useDataListRetriever({ retriever: (params) => retriever(params), retrieverParams: {}, module: mockModule }),
    );
    rerender();
    rerender();
    await act(async () => first.resolve([row("1")]));

    expect(retriever).toHaveBeenCalledTimes(1);
    expect(ids(result.current.data)).toEqual(["1"]);
  });
});
