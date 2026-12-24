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
const page = (offset: number) => `https://api.test/articles?page[offset]=${offset}&page[size]=2`;
// A retriever answer that also writes the next link the way the services do (through params.next).
const answer = (rows: string[], nextLink?: string) => async (params: any) => {
  if (nextLink) params.next.next = nextLink;
  return rows.map(row);
};

describe("useDataListRetriever reload", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.restoreAllMocks());

  it("keeps the shown rows and isLoaded while it loads, then swaps the new rows in", async () => {
    const retriever = vi.fn().mockImplementationOnce(answer(["1", "2"]));
    const { result } = renderHook(() => useDataListRetriever({ retriever, module: mockModule }));
    await waitFor(() => expect(ids(result.current.data)).toEqual(["1", "2"]));
    const slow = deferred<any[]>();
    retriever.mockReturnValueOnce(slow.promise);

    await act(async () => {
      void result.current.reload!();
    });
    expect(retriever).toHaveBeenCalledTimes(2);
    expect(ids(result.current.data)).toEqual(["1", "2"]);
    expect(result.current.isLoaded).toBe(true);

    await act(async () => {
      slow.resolve([row("0"), row("1"), row("2")]);
    });
    expect(ids(result.current.data)).toEqual(["0", "1", "2"]);
    expect(result.current.isLoaded).toBe(true);
  });

  it("follows the next links until it holds as many rows as are shown", async () => {
    const nextSpy = vi.spyOn(ClientAbstractService, "next");
    const retriever = vi.fn().mockImplementationOnce(answer(["1", "2"], page(2)));
    // An inline retriever, as list components write it: fetchData then sees the current nextPage.
    const { result } = renderHook(() =>
      useDataListRetriever({ retriever: (params) => retriever(params), module: mockModule }),
    );
    await waitFor(() => expect(result.current.next).toBeDefined());
    nextSpy.mockImplementationOnce(async (params: any) => {
      params.next.next = page(4);
      return [row("3"), row("4")];
    });
    await act(async () => {
      await result.current.next!();
    });
    await waitFor(() => expect(ids(result.current.data)).toEqual(["1", "2", "3", "4"]));

    retriever.mockImplementationOnce(answer(["0", "1"], page(2)));
    nextSpy.mockImplementationOnce(async (params: any) => {
      params.next.next = page(4);
      return [row("2"), row("3")];
    });
    await act(async () => {
      await result.current.reload!();
    });

    expect(ids(result.current.data)).toEqual(["0", "1", "2", "3"]);
    expect(nextSpy).toHaveBeenCalledTimes(2);
    expect(nextSpy.mock.calls[1][0].endpoint).toBe(page(2));
    expect(result.current.next).toBeDefined(); // the last page's next link is kept
    expect(result.current.isLoaded).toBe(true);
  });

  it("reloads a one-page list the single-page guard would skip", async () => {
    const retriever = vi.fn().mockImplementationOnce(answer(["1"]));
    // An inline retriever, as list components write it: the guard sees the loaded one-page state.
    const { result } = renderHook(() =>
      useDataListRetriever({ retriever: (params) => retriever(params), module: mockModule, search: "" }),
    );
    await waitFor(() => expect(ids(result.current.data)).toEqual(["1"]));
    retriever.mockImplementationOnce(answer(["1", "2"]));

    await act(async () => {
      await result.current.reload!();
    });

    expect(retriever).toHaveBeenCalledTimes(2);
    expect(ids(result.current.data)).toEqual(["1", "2"]);
  });

  it("a reload asked during a fetch runs once after it", async () => {
    const first = deferred<any[]>();
    const retriever = vi
      .fn()
      .mockReturnValueOnce(first.promise)
      .mockImplementation(answer(["1", "new"]));
    const { result } = renderHook(() => useDataListRetriever({ retriever, module: mockModule }));
    expect(retriever).toHaveBeenCalledTimes(1);

    await act(async () => {
      void result.current.reload!();
    });
    expect(retriever).toHaveBeenCalledTimes(1);

    await act(async () => {
      first.resolve([row("1")]);
    });
    await waitFor(() => expect(ids(result.current.data)).toEqual(["1", "new"]));
    expect(retriever).toHaveBeenCalledTimes(2);
  });

  it("two reloads asked during a fetch run once", async () => {
    const first = deferred<any[]>();
    const retriever = vi
      .fn()
      .mockReturnValueOnce(first.promise)
      .mockImplementation(answer(["1", "new"]));
    const { result } = renderHook(() => useDataListRetriever({ retriever, module: mockModule }));

    await act(async () => {
      void result.current.reload!();
      void result.current.reload!();
    });
    await act(async () => {
      first.resolve([row("1")]);
    });
    await waitFor(() => expect(ids(result.current.data)).toEqual(["1", "new"]));
    await act(async () => {});
    expect(retriever).toHaveBeenCalledTimes(2);
  });

  it("a search started after a reload supersedes it", async () => {
    const retriever = vi.fn().mockImplementationOnce(answer(["1"]));
    const { result } = renderHook(() => useDataListRetriever({ retriever, module: mockModule }));
    await waitFor(() => expect(ids(result.current.data)).toEqual(["1"]));
    const slow = deferred<any[]>();
    retriever.mockReturnValueOnce(slow.promise).mockImplementationOnce(answer(["dragon"]));

    await act(async () => {
      void result.current.reload!();
    });
    await act(async () => {
      await result.current.search("dragon");
    });
    await waitFor(() => expect(ids(result.current.data)).toEqual(["dragon"]));

    await act(async () => {
      slow.resolve([row("stale")]);
    });
    expect(ids(result.current.data)).toEqual(["dragon"]);
    expect(retriever).toHaveBeenCalledTimes(3);
    expect(retriever.mock.calls[2][0].search).toBe("dragon");
  });

  it("an error keeps the shown rows and sets the error", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const failure = new Error("server down");
    const retriever = vi
      .fn()
      .mockImplementationOnce(answer(["1", "2"]))
      .mockRejectedValueOnce(failure);
    const { result } = renderHook(() => useDataListRetriever({ retriever, module: mockModule }));
    await waitFor(() => expect(ids(result.current.data)).toEqual(["1", "2"]));

    await act(async () => {
      await result.current.reload!();
    });

    expect(ids(result.current.data)).toEqual(["1", "2"]);
    expect(result.current.isLoaded).toBe(true);
    expect(result.current.error).toBe(failure);
    expect(consoleError).toHaveBeenCalled();
  });

  it("a reload superseded by next() runs after it and keeps every loaded page", async () => {
    const nextSpy = vi.spyOn(ClientAbstractService, "next");
    const retriever = vi.fn().mockImplementationOnce(answer(["1", "2"], page(2)));
    // An inline retriever, as list components write it: fetchData then sees the current nextPage.
    const { result } = renderHook(() =>
      useDataListRetriever({ retriever: (params) => retriever(params), module: mockModule }),
    );
    await waitFor(() => expect(result.current.next).toBeDefined());
    const reloadFirst = deferred<any[]>();
    const pageTwo = deferred<any[]>();
    retriever.mockImplementationOnce(async (params: any) => {
      params.next.next = page(2);
      return reloadFirst.promise;
    });
    nextSpy.mockImplementationOnce(() => pageTwo.promise as any);

    await act(async () => {
      void result.current.reload!();
    });
    await act(async () => {
      void result.current.next!();
    });
    // The reload answers first: the page fetch started after it superseded it, so it is owed again.
    await act(async () => {
      reloadFirst.resolve([row("0"), row("1")]);
    });
    expect(ids(result.current.data)).toEqual(["1", "2"]);

    // The owed reload runs once the page is in, and must hold the 4 rows shown by then.
    retriever.mockImplementationOnce(answer(["0", "1"], page(2)));
    nextSpy.mockImplementationOnce(async (params: any) => {
      params.next.next = page(4);
      return [row("2"), row("3")];
    });
    await act(async () => {
      pageTwo.resolve([row("3"), row("4")]);
    });

    await waitFor(() => expect(ids(result.current.data)).toEqual(["0", "1", "2", "3"]));
    expect(retriever).toHaveBeenCalledTimes(3);
    expect(nextSpy).toHaveBeenCalledTimes(2);
    expect(nextSpy.mock.calls[1][0].endpoint).toBe(page(2));
  });

  it("a reload superseded by next() whose page answers first also keeps every loaded page", async () => {
    const nextSpy = vi.spyOn(ClientAbstractService, "next");
    const retriever = vi.fn().mockImplementationOnce(answer(["1", "2"], page(2)));
    // An inline retriever, as list components write it: fetchData then sees the current nextPage.
    const { result } = renderHook(() =>
      useDataListRetriever({ retriever: (params) => retriever(params), module: mockModule }),
    );
    await waitFor(() => expect(result.current.next).toBeDefined());
    const reloadFirst = deferred<any[]>();
    const pageTwo = deferred<any[]>();
    retriever.mockImplementationOnce(async (params: any) => {
      params.next.next = page(2);
      return reloadFirst.promise;
    });
    nextSpy.mockImplementationOnce(() => pageTwo.promise as any);

    await act(async () => {
      void result.current.reload!();
    });
    await act(async () => {
      void result.current.next!();
    });
    await act(async () => {
      pageTwo.resolve([row("3"), row("4")]);
    });
    expect(ids(result.current.data)).toEqual(["1", "2", "3", "4"]);

    retriever.mockImplementationOnce(answer(["0", "1"], page(2)));
    nextSpy.mockImplementationOnce(async (params: any) => {
      params.next.next = page(4);
      return [row("2"), row("3")];
    });
    await act(async () => {
      reloadFirst.resolve([row("0"), row("1")]);
    });

    await waitFor(() => expect(ids(result.current.data)).toEqual(["0", "1", "2", "3"]));
    expect(retriever).toHaveBeenCalledTimes(3);
    expect(nextSpy).toHaveBeenCalledTimes(2);
  });

  it("a list that requires a search reloads as refresh loads it, with the same parameters", async () => {
    const retriever = vi.fn().mockImplementation(answer(["1"]));
    const { result } = renderHook(() => useDataListRetriever({ retriever, module: mockModule, requiresSearch: true }));
    await waitFor(() => expect(ids(result.current.data)).toEqual(["1"]));
    await act(async () => {
      await result.current.refresh();
    });
    await waitFor(() => expect(retriever).toHaveBeenCalledTimes(2));
    retriever.mockImplementationOnce(answer(["1", "2"]));

    await act(async () => {
      await result.current.reload!();
    });

    expect(retriever).toHaveBeenCalledTimes(3);
    expect(retriever.mock.calls[2][0]).toEqual(retriever.mock.calls[1][0]);
    expect(ids(result.current.data)).toEqual(["1", "2"]);
  });

  it("does nothing after the list is unmounted", async () => {
    const retriever = vi.fn().mockImplementationOnce(answer(["1", "2"]));
    const { result, unmount } = renderHook(() => useDataListRetriever({ retriever, module: mockModule }));
    await waitFor(() => expect(ids(result.current.data)).toEqual(["1", "2"]));
    const slow = deferred<any[]>();
    retriever.mockReturnValueOnce(slow.promise).mockImplementation(answer(["late"]));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    await act(async () => {
      void result.current.reload!();
      void result.current.reload!(); // owed: it would run after the first one
    });
    const reload = result.current.reload!;
    unmount();
    await act(async () => {
      slow.resolve([row("stale")]);
    });
    await act(async () => {
      await reload();
    });

    // Neither the owed reload nor the call after unmount fetched anything.
    expect(retriever).toHaveBeenCalledTimes(2);
    expect(ids(result.current.data)).toEqual(["1", "2"]);
    expect(consoleError).not.toHaveBeenCalled();
  });

  it("refresh behaves as before: it empties the list and loads page one", async () => {
    const retriever = vi.fn().mockImplementationOnce(answer(["1"]));
    const { result } = renderHook(() => useDataListRetriever({ retriever, module: mockModule }));
    await waitFor(() => expect(ids(result.current.data)).toEqual(["1"]));
    const slow = deferred<any[]>();
    retriever.mockReturnValueOnce(slow.promise);

    await act(async () => {
      await result.current.refresh();
    });
    expect(result.current.data).toBeUndefined();
    expect(result.current.isLoaded).toBe(false);

    await act(async () => {
      slow.resolve([row("2")]);
    });
    expect(ids(result.current.data)).toEqual(["2"]);
    expect(result.current.isLoaded).toBe(true);
    expect(retriever).toHaveBeenCalledTimes(2);
  });
});
