import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ClientAbstractService } from "../../core/abstracts/ClientAbstractService";
import { createMockModule } from "../../testing";
import { useDataListRetriever } from "../useDataListRetriever";

type Row = { id: string };
type Filters = { query: Record<string, string> | undefined; ready: boolean };
type RetrieverParams = {
  search?: string;
  sort?: string;
  filter?: Record<string, string>;
  next?: { next?: string };
};

const NEXT_LINK = "http://api.test/orders?filter[status]=draft&page[offset]=25&page[size]=25";

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe("useDataListRetriever filters", () => {
  const mockModule = createMockModule({ name: "orders" });

  beforeEach(() => {
    window.history.replaceState(null, "", "/orders");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    window.history.replaceState(null, "", "/");
    vi.restoreAllMocks();
  });

  function setup(retriever: (params: RetrieverParams) => Promise<Row[]>, filters?: Filters) {
    return renderHook(
      (props: { filters?: Filters }) =>
        useDataListRetriever<Row>({ retriever, module: mockModule, filters: props.filters }),
      { initialProps: { filters } },
    );
  }

  it("requests nothing until the filters are ready, then loads once with them", async () => {
    const retriever = vi.fn(async (_params: RetrieverParams): Promise<Row[]> => []);
    const { result, rerender } = setup(retriever, { query: undefined, ready: false });

    await act(async () => {
      await result.current.refresh();
      await result.current.reload?.();
    });
    expect(retriever).not.toHaveBeenCalled();

    rerender({ filters: { query: { status: "draft" }, ready: true } });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));

    expect(retriever).toHaveBeenCalledTimes(1);
    expect(retriever.mock.calls[0][0].filter).toEqual({ status: "draft" });
  });

  it("loads page one once for a changed filter, with the search and sort, keeping the rows meanwhile", async () => {
    const answer = deferred<Row[]>();
    const retriever = vi.fn(async (_params: RetrieverParams): Promise<Row[]> => [{ id: "old" }]);
    const { result, rerender } = setup(retriever, { query: undefined, ready: true });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    await act(async () => result.current.search("rossi"));
    await act(async () => result.current.setSort?.("-number"));
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    retriever.mockClear();
    retriever.mockImplementation(() => answer.promise);

    rerender({ filters: { query: { status: "draft" }, ready: true } });

    await waitFor(() => expect(retriever).toHaveBeenCalledTimes(1));
    expect(retriever.mock.calls[0][0]).toMatchObject({
      search: "rossi",
      sort: "-number",
      filter: { status: "draft" },
    });
    expect(result.current.data).toEqual([{ id: "old" }]);

    await act(async () => answer.resolve([{ id: "new" }]));
    await waitFor(() => expect(result.current.isLoaded).toBe(true));

    expect(result.current.data).toEqual([{ id: "new" }]);
    expect(retriever).toHaveBeenCalledTimes(1);
  });

  it("drops the answer of a load that a filter change replaced", async () => {
    const first = deferred<Row[]>();
    const second = deferred<Row[]>();
    const retriever = vi.fn((params: RetrieverParams) =>
      params.filter?.status === "draft,sent" ? second.promise : first.promise,
    );
    const { result, rerender } = setup(retriever, { query: { status: "draft" }, ready: true });
    await waitFor(() => expect(retriever).toHaveBeenCalledTimes(1));

    rerender({ filters: { query: { status: "draft,sent" }, ready: true } });
    await waitFor(() => expect(retriever).toHaveBeenCalledTimes(2));

    await act(async () => second.resolve([{ id: "newer" }]));
    await act(async () => first.resolve([{ id: "older" }]));

    expect(result.current.isLoaded).toBe(true);
    expect(result.current.data).toEqual([{ id: "newer" }]);
    expect(retriever).toHaveBeenCalledTimes(2);
  });

  it("requests nothing for a new query object with the same content", async () => {
    const retriever = vi.fn(async (_params: RetrieverParams): Promise<Row[]> => []);
    const { result, rerender } = setup(retriever, { query: { status: "draft" }, ready: true });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));

    await act(async () => rerender({ filters: { query: { status: "draft" }, ready: true } }));

    expect(retriever).toHaveBeenCalledTimes(1);
  });

  it("follows the next link unchanged and returns to page one for a changed filter", async () => {
    const next = vi.spyOn(ClientAbstractService, "next").mockResolvedValue([{ id: "two" }] as never);
    const retriever = vi.fn(async (params: RetrieverParams): Promise<Row[]> => {
      if (params.next && params.filter?.status === "draft") params.next.next = NEXT_LINK;
      return [{ id: "one" }];
    });
    const { result, rerender } = setup(retriever, { query: { status: "draft" }, ready: true });
    await waitFor(() => expect(result.current.next).toBeDefined());

    await act(async () => result.current.next?.());
    await waitFor(() => expect(result.current.data).toEqual([{ id: "one" }, { id: "two" }]));

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toMatchObject({ endpoint: NEXT_LINK });
    expect(retriever).toHaveBeenCalledTimes(1);

    rerender({ filters: { query: { status: "sent" }, ready: true } });
    await waitFor(() => expect(result.current.data).toEqual([{ id: "one" }]));

    expect(next).toHaveBeenCalledTimes(1);
    expect(retriever).toHaveBeenCalledTimes(2);
    expect(result.current.next).toBeUndefined();
  });

  it("sends the filter with a later sort, search and reload", async () => {
    const retriever = vi.fn(async (_params: RetrieverParams): Promise<Row[]> => []);
    const { result } = setup(retriever, { query: { status: "draft" }, ready: true });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));

    await act(async () => result.current.setSort?.("number"));
    await act(async () => result.current.search("rossi"));
    await act(async () => result.current.reload?.());

    expect(retriever).toHaveBeenCalledTimes(4);
    expect(retriever.mock.calls.map(([params]) => params.filter)).toEqual(Array(4).fill({ status: "draft" }));
  });

  it("does not show a created record that the filter excludes", async () => {
    const records = [{ id: "a", status: "draft" }];
    const retriever = vi.fn(async ({ filter }: RetrieverParams): Promise<Row[]> =>
      records.filter(({ status }) => status === filter?.status),
    );
    const { result } = setup(retriever, { query: { status: "draft" }, ready: true });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));

    records.push({ id: "b", status: "sent" }, { id: "c", status: "draft" });
    await act(async () => result.current.refresh());
    await waitFor(() => expect(result.current.isLoaded).toBe(true));

    expect(result.current.data?.map((row) => (row as Row).id)).toEqual(["a", "c"]);
  });

  it("loads again and clears the error when the filter changes after a failed load", async () => {
    const retriever = vi
      .fn(async (_params: RetrieverParams): Promise<Row[]> => [{ id: "one" }])
      .mockRejectedValueOnce(new Error("down"));
    const { result, rerender } = setup(retriever, { query: { status: "draft" }, ready: true });
    await waitFor(() => expect(result.current.error).toBeDefined());

    rerender({ filters: { query: undefined, ready: true } });
    await waitFor(() => expect(result.current.data).toEqual([{ id: "one" }]));

    expect(result.current.error).toBeUndefined();
    expect(retriever).toHaveBeenCalledTimes(2);
    expect(retriever.mock.calls[1][0]).not.toHaveProperty("filter");
  });

  it("gives the retriever no filter key without filters", async () => {
    const retriever = vi.fn(async (_params: RetrieverParams): Promise<Row[]> => []);
    const { result } = setup(retriever);
    await waitFor(() => expect(result.current.isLoaded).toBe(true));

    expect(retriever).toHaveBeenCalledTimes(1);
    expect(retriever.mock.calls[0][0]).not.toHaveProperty("filter");
  });
});
