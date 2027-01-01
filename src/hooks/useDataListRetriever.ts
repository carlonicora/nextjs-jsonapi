"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ClientAbstractService,
  type ClientNextRef,
  type ClientPreviousRef,
  type ClientSelfRef,
  type ClientTotalRef,
} from "../core/abstracts/ClientAbstractService";
import { getLastApiMeta, getLastApiTotal } from "../core/abstracts/AbstractService";
import type { ListFilters } from "./useListFilters";
import { useListSortParam } from "./useListSortParam";

export type PageInfo = {
  startItem: number;
  endItem: number;
  pageSize: number;
};

export type DataListRetriever<T> = {
  ready?: boolean;
  setReady: (state: boolean) => void;
  isLoaded: boolean;
  data: T[] | undefined;
  total?: number;
  meta?: Record<string, any>;
  next?: (onlyNewRecords?: boolean) => Promise<void>;
  previous?: (onlyNewRecords?: boolean) => Promise<void>;
  search: (search: string) => Promise<void>;
  /** Empties the list and loads page one again. Asked while a load runs, it replaces that load. */
  refresh: () => Promise<void>;
  /**
   * Reloads the list in place: the shown rows and `isLoaded` stay while page one and then the
   * `next` pages are fetched until at least as many rows as are shown are held (or there is no
   * next page); then rows, pages, total and meta are swapped in one go. Asked while a fetch or a
   * reload runs, it runs once more when that ends. A newer refresh, search or refine supersedes it.
   * An error keeps the shown rows and sets `error`. Follows `requiresSearch` as `refresh` does and
   * does nothing once the list is unmounted. Optional so hand-built retrievers keep compiling.
   */
  reload?: () => Promise<void>;
  addAdditionalParameter: (key: string, value: any | null) => void;
  removeAdditionalParameter: (key: string) => void;
  setRefreshedElement: (element: T) => void;
  removeElement: (element: T) => void;
  isSearch: boolean;
  pageInfo?: PageInfo;
  /** The chosen sort in JSON:API wire format (`name`, `-name`), kept in the page address. */
  sort?: string;
  /** The list's display-only default order (e.g. `-updatedAt`). Never sent to the API. */
  defaultSort?: string;
  /**
   * Sets (or, with `null`, clears) the sort: writes the address and refetches from page 1, keeping the search term.
   * Optional so hand-built retrievers keep compiling; without it a server-mode table renders plain headers.
   */
  setSort?: (value: string | null) => void;
  /**
   * What the last load threw, kept until a later load succeeds. A list renderer shows its error state
   * instead of the empty state while it is set. Optional so hand-built retrievers keep compiling.
   */
  error?: unknown;
};

type PageRefs = { next: ClientNextRef; previous: ClientPreviousRef; self: ClientSelfRef; total: ClientTotalRef };

function newPageRefs(): PageRefs {
  return { next: {}, previous: {}, self: {}, total: {} };
}

/** The parameters a list load hands to the retriever. */
function buildRetrieverParams(params: {
  base: Record<string, any> | undefined;
  additional: Record<string, any>;
  search: string;
  sort: string | undefined;
  filter: Record<string, string> | undefined;
  refs: PageRefs;
}): Record<string, any> {
  const built: Record<string, any> = { ...(params.base ?? {}), ...params.additional };
  // An explicit `search` passed through addAdditionalParameter wins: overwriting it
  // with the internal term (only ever set by `search()`) silently dropped it.
  if (params.additional.search === undefined) built.search = params.search;
  if (params.sort !== undefined) built.sort = params.sort;
  if (params.filter !== undefined) built.filter = params.filter;
  built.next = params.refs.next;
  built.previous = params.refs.previous;
  built.self = params.refs.self;
  built.total = params.refs.total;
  return built;
}

/** A list that requires a search loads only on a refine or a list (re)load; a page fetch waits for the search. */
function blockedByRequiresSearch(params: {
  requiresSearch?: boolean;
  isRefine?: boolean;
  isRefresh?: boolean;
}): boolean {
  return params.requiresSearch === true && params.isRefine !== true && params.isRefresh !== true;
}

export function useDataListRetriever<T>(params: {
  ready?: boolean;
  retriever: (params: any) => Promise<T[]>;
  retrieverParams?: any;
  search?: string;
  addAdditionalParameter?: (key: string, value: any | null) => void;
  requiresSearch?: boolean;
  module: any;
  /** Address key of this list's sort (`sort[<sortKey>]`). Defaults to `module.name`. */
  sortKey?: string;
  /** Display-only default order, exposed for the table header and never passed to the retriever. */
  defaultSort?: string;
  /**
   * The list's filters, from `useListFilters`. Nothing is loaded until they are ready; the retriever then
   * receives `filter`, and a changed `query` loads page one again with the current search and sort.
   */
  filters?: Pick<ListFilters, "query" | "ready">;
}): DataListRetriever<T> {
  const [data, setData] = useState<T[] | undefined>(undefined);
  const [total, setTotal] = useState<number | undefined>(undefined);
  const [meta, setMeta] = useState<Record<string, any> | undefined>(undefined);
  const [nextPage, setNextPage] = useState<string | undefined>(undefined);
  const [previousPage, setPreviousPage] = useState<string | undefined>(undefined);
  const [isLoaded, setIsLoadedState] = useState(false);
  /**
   * `isLoaded` as of now, not as of the last render. The effects of a render that was on screen when the load ended
   * run after it with the old state, and would load the list a second time.
   */
  const isLoadedNowRef = useRef(false);
  const setIsLoaded = useCallback((loaded: boolean) => {
    isLoadedNowRef.current = loaded;
    setIsLoadedState(loaded);
  }, []);
  const [error, setError] = useState<unknown>(undefined);
  const [ready, setReady] = useState<boolean>(params.ready ?? true);
  /** Raised when a fetch or a reload ends with a reload owed: an effect starts it after the commit. */
  const [owedReloadTick, setOwedReloadTick] = useState(0);
  const searchTermRef = useRef<string>("");
  const additionalParamsRef = useRef<any>({});
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isFetchingRef = useRef(false);
  const isPaginatingRef = useRef(false);
  const isReloadingRef = useRef(false);
  /** One reload owed: asked while a fetch or a reload ran. Never a queue. */
  const reloadPendingRef = useRef(false);
  /** Whether the latest request id belongs to a pagination fetch (next/previous). */
  const lastFetchWasPageRef = useRef(false);
  /** False once the list is unmounted (or hidden by Cache Components' <Activity>): a reload then sets nothing. */
  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // The sort lives in the page address. The first fetch waits until the address has been
  // read, so a restored sort is fetched once instead of unsorted first and sorted after.
  const sortParam = useListSortParam({ sortKey: params.sortKey ?? params.module?.name ?? "" });
  const sortReady = sortParam.ready;
  const sortRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    sortRef.current = sortParam.sort;
  }, [sortParam.sort]);

  // The filters live in the page address too, and hold the first fetch for the same reason.
  // Declared before the load effect, so the load of the same commit already reads them.
  const filtersReady = params.filters?.ready !== false;
  const filterQuery = params.filters?.query;
  const filterRef = useRef<Record<string, string> | undefined>(undefined);
  useEffect(() => {
    filterRef.current = filterQuery;
  }, [filterQuery]);

  const resolvedType = params.module;
  const resolvedService = ClientAbstractService; // We'll just use ClientAbstractService directly for pagination

  // Helper to parse page params from pagination URLs
  const parsePageParams = useCallback((url: string | undefined): { offset: number; size: number } | null => {
    if (!url) return null;
    try {
      const urlObj = new URL(url);
      const offset = parseInt(urlObj.searchParams.get("page[offset]") || "0", 10);
      const size = parseInt(urlObj.searchParams.get("page[size]") || "25", 10);
      return { offset, size };
    } catch {
      return null;
    }
  }, []);

  // Helper to adjust pagination URL offset (used when removing elements)
  const adjustPaginationUrl = useCallback((url: string | undefined, delta: number): string | undefined => {
    if (!url) return undefined;
    try {
      const urlObj = new URL(url);
      const currentOffset = parseInt(urlObj.searchParams.get("page[offset]") || "0", 10);
      const newOffset = Math.max(0, currentOffset + delta);
      urlObj.searchParams.set("page[offset]", String(newOffset));
      return urlObj.toString();
    } catch {
      return url;
    }
  }, []);

  // Calculate pageInfo from pagination URLs and current data
  const pageInfo = useMemo((): PageInfo | undefined => {
    if (!data || data.length === 0) return undefined;

    // Try to determine current offset and page size from pagination URLs
    const nextParams = parsePageParams(nextPage);
    const prevParams = parsePageParams(previousPage);

    let currentOffset = 0;
    let pageSize = 25; // default

    if (nextParams) {
      // If we have a next page, current offset = next offset - page size
      pageSize = nextParams.size;
      currentOffset = Math.max(0, nextParams.offset - pageSize);
    } else if (prevParams) {
      // If we only have a previous page (we're on the last page)
      pageSize = prevParams.size;
      currentOffset = prevParams.offset + pageSize;
    }

    const startItem = currentOffset + 1;
    const endItem = currentOffset + data.length;

    return { startItem, endItem, pageSize };
  }, [data, nextPage, previousPage, parsePageParams]);

  const stableParams = useMemo(
    () => ({
      service: resolvedService,
      type: resolvedType,
      retriever: params.retriever,
      retrieverParams: params.retrieverParams,
      requiresSearch: params.requiresSearch,
    }),
    [resolvedService, resolvedType, params.retriever, params.retrieverParams, params.requiresSearch],
  );

  const fetchData = useCallback(
    async (fetchParams?: {
      isRefine?: boolean;
      isRefresh?: boolean;
      callNext?: boolean;
      callPrevious?: boolean;
      /** The link of the page `callNext` or `callPrevious` asks for: this callback does not follow the page state. */
      pageLink?: string;
      /** Re-fetch even though a single-page list is already loaded. */
      force?: boolean;
    }) => {
      if (ready === false || !sortReady || !filtersReady) return;

      // Prevent concurrent pagination calls
      if ((fetchParams?.callNext || fetchParams?.callPrevious) && isPaginatingRef.current) {
        return;
      }

      // Prevent concurrent fetches, except a refine (search / parameter change / refresh) or pagination.
      // A refine has already written its term or parameter into the refs, so dropping it lost
      // the user's filter for good; it supersedes the in-flight call instead, whose response the
      // request-id check below discards.
      if (isFetchingRef.current && !fetchParams?.isRefine && !fetchParams?.callNext && !fetchParams?.callPrevious)
        return;

      if (
        blockedByRequiresSearch({
          requiresSearch: stableParams.requiresSearch,
          isRefine: fetchParams?.isRefine,
          isRefresh: fetchParams?.isRefresh,
        })
      )
        return;

      if (
        fetchParams?.force !== true &&
        !nextPage &&
        !previousPage &&
        isLoaded &&
        fetchParams?.callNext !== true &&
        fetchParams?.callPrevious !== true &&
        params.search === searchTermRef.current
      ) {
        return;
      }

      // Marked only once the call will really fetch: set before the early returns above, the
      // flags stayed raised (only the `finally` below clears them) and every later
      // search/filter/refresh call was dropped by the concurrency guards.
      if (fetchParams?.callNext || fetchParams?.callPrevious) {
        isPaginatingRef.current = true;
      }

      const thisRequestId = ++requestIdRef.current;
      const isPage = fetchParams?.callNext === true || fetchParams?.callPrevious === true;
      lastFetchWasPageRef.current = isPage;
      // A newer list fetch (first load, refresh, search, refine, sort) reads what a waiting reload would.
      if (!isPage) reloadPendingRef.current = false;
      isFetchingRef.current = true;

      const currentSearchTerm = searchTermRef.current;

      setIsLoaded(false);

      try {
        let response: T[];
        const refs = newPageRefs();

        if (fetchParams?.pageLink && fetchParams.callNext && fetchParams.isRefine !== true) {
          const ServiceClass = stableParams.service as typeof ClientAbstractService;

          response = await ServiceClass.next<T[]>({
            type: stableParams.type,
            endpoint: fetchParams.pageLink,
            next: refs.next,
            previous: refs.previous,
            self: refs.self,
            total: refs.total,
          });
        } else if (fetchParams?.pageLink && fetchParams.callPrevious && fetchParams.isRefine !== true) {
          const ServiceClass = stableParams.service as typeof ClientAbstractService;

          response = await ServiceClass.previous<T[]>({
            type: stableParams.type,
            endpoint: fetchParams.pageLink,
            next: refs.next,
            previous: refs.previous,
            self: refs.self,
            total: refs.total,
          });
        } else {
          response = await stableParams.retriever(
            buildRetrieverParams({
              base: stableParams.retrieverParams,
              additional: additionalParamsRef.current,
              search: currentSearchTerm,
              sort: sortRef.current,
              filter: filterRef.current,
              refs,
            }),
          );
        }

        // Only update state if this is still the latest request and wasn't aborted
        if (thisRequestId === requestIdRef.current && !abortControllerRef.current?.signal.aborted) {
          if (fetchParams?.isRefresh === true) {
            setData(response);
          } else {
            setData((prevData) => [...(prevData ? (prevData as T[]) : []), ...response]);
          }
          setIsLoaded(true);
          setError(undefined);
          setNextPage(refs.next.next ? refs.next.next : undefined);
          setPreviousPage(refs.previous.previous ? refs.previous.previous : undefined);
          // Get total from ref (if service forwarded it) or from lastApiTotal (automatic)
          const apiTotal = refs.total.total ?? getLastApiTotal();
          if (apiTotal !== undefined) {
            setTotal(apiTotal);
          }
          // Full top-level meta (aggregates beyond `total`, e.g. per-list counts)
          const apiMeta = getLastApiMeta();
          if (apiMeta !== undefined) {
            setMeta(apiMeta);
          }
        }
      } catch (fetchError) {
        if (thisRequestId === requestIdRef.current) {
          setIsLoaded(true);
          // Kept, so the list says the load failed instead of showing an empty list as if there were no records.
          setError(fetchError ?? new Error("The list could not be loaded"));
          console.error("Error fetching data:", fetchError);
        }
      } finally {
        if (thisRequestId === requestIdRef.current) {
          isFetchingRef.current = false;
          isPaginatingRef.current = false;
          // Never started from here: the rows this fetch appended are not committed yet.
          if (reloadPendingRef.current) setOwedReloadTick((tick) => tick + 1);
        }
      }
    },
    [stableParams, ready, sortReady, filtersReady, params.search],
  );

  const setRefreshedElement = useCallback(
    (element: T) => {
      setData((prevData) => {
        if (!prevData) return prevData;

        const index = prevData.findIndex((data) => (data as any).id === (element as any).id);
        if (index === -1) return prevData;

        // Use immutable update pattern instead of mutation
        return prevData.map((item, i) => (i === index ? element : item));
      });
    },
    [setData],
  );

  const removeElement = useCallback(
    (element: T) => {
      setData((prevData) => {
        if (!prevData) return prevData;

        const index = prevData.findIndex((data) => (data as any).id === (element as any).id);

        if (index === -1) return prevData;

        // Adjust nextPage offset since we're removing an item
        setNextPage((prev) => adjustPaginationUrl(prev, -1));

        const newData = [...prevData];
        newData.splice(index, 1);
        return newData;
      });
    },
    [adjustPaginationUrl],
  );

  // Consolidated effect: Only fetch once when ready and not loaded
  // This prevents the duplicate API calls that occurred when both the mount effect
  // and ready effect fired simultaneously on initial render
  useEffect(() => {
    // Only fetch if ready and haven't loaded yet
    if (ready && sortReady && filtersReady && !isLoadedNowRef.current) {
      fetchData({ isRefresh: true });
    }
  }, [ready, sortReady, filtersReady, fetchData]);

  // A changed filter loads page one again. Compared by content, and only once the load effect above has
  // started the first load, which reads the filters itself.
  const filterText = JSON.stringify(filterQuery);
  const appliedFilterRef = useRef<{ text: string | undefined } | undefined>(undefined);
  useEffect(() => {
    if (!ready || !sortReady || !filtersReady) return;
    const applied = appliedFilterRef.current;
    appliedFilterRef.current = { text: filterText };
    if (applied === undefined || applied.text === filterText) return;
    setNextPage(undefined);
    setPreviousPage(undefined);
    // `force`: a new filter must be fetched even when the loaded list fits on one page.
    fetchData({ isRefine: true, isRefresh: true, force: true });
  }, [ready, sortReady, filtersReady, filterText, fetchData]);

  // Cache Components keeps a visited route alive in a hidden <Activity>: leaving it cleans up
  // its effects, coming back re-runs them with the old state intact. A loaded list would then
  // keep showing rows a write on another page has changed (a record deleted from its detail
  // page stayed listed after the redirect back), so re-fetch when the effects return with data
  // already loaded. The stale rows stay on screen until the response replaces them.
  const fetchDataRef = useRef(fetchData);
  const isLoadedRef = useRef(isLoaded);
  useEffect(() => {
    fetchDataRef.current = fetchData;
    isLoadedRef.current = isLoaded;
  });
  // What a reload reads, mirrored after every commit so it never depends on a stale closure.
  const dataRef = useRef(data);
  const stableParamsRef = useRef(stableParams);
  const canFetchRef = useRef(ready && sortReady && filtersReady);
  useEffect(() => {
    dataRef.current = data;
    stableParamsRef.current = stableParams;
    canFetchRef.current = ready && sortReady && filtersReady;
  });
  const wasHiddenRef = useRef(false);
  useEffect(() => {
    if (wasHiddenRef.current && isLoadedRef.current) fetchDataRef.current({ isRefresh: true, force: true });
    return () => {
      wasHiddenRef.current = true;
    };
  }, []);

  const loadNext = useCallback(
    async (onlyNewRecords?: boolean) => {
      if (nextPage) {
        fetchData({ isRefresh: onlyNewRecords, callNext: true, pageLink: nextPage });
      }
    },
    [fetchData, nextPage],
  );

  const loadPrevious = useCallback(
    async (onlyNewRecords?: boolean) => {
      if (previousPage) fetchData({ isRefresh: onlyNewRecords, callPrevious: true, pageLink: previousPage });
    },
    [fetchData, previousPage],
  );

  const addAdditionalParameter = useCallback(
    (key: string, value: any | null) => {
      if (value === null) {
        delete additionalParamsRef.current[key];
      } else {
        additionalParamsRef.current[key] = value;
      }

      setReady(true);
      setNextPage(undefined);
      setPreviousPage(undefined);
      fetchData({ isRefine: true, isRefresh: true });
    },
    [fetchData],
  );

  const removeAdditionalParameter = useCallback(
    (key: string) => {
      if (additionalParamsRef.current[key] !== undefined) {
        delete additionalParamsRef.current[key];
        setNextPage(undefined);
        setPreviousPage(undefined);
        fetchData({ isRefine: true, isRefresh: true });
      }
    },
    [fetchData],
  );

  const search = useCallback(
    async (search: string) => {
      if (search === searchTermRef.current) return;

      setNextPage(undefined);
      setPreviousPage(undefined);
      searchTermRef.current = search;
      fetchData({ isRefine: true, isRefresh: true });
    },
    [fetchData],
  );

  const writeSortParam = sortParam.setSort;
  const setSort = useCallback(
    (value: string | null) => {
      writeSortParam(value);
      sortRef.current = value ? value : undefined;
      setNextPage(undefined);
      setPreviousPage(undefined);
      // `force`: a new order must be fetched even when the loaded list fits on one page.
      fetchData({ isRefine: true, isRefresh: true, force: true });
    },
    [fetchData, writeSortParam],
  );

  const isSearch = !!searchTermRef.current;

  const refresh = useCallback(async () => {
    setNextPage(undefined);
    setPreviousPage(undefined);
    setData(undefined); // Clear stale data immediately before fetching new data
    // As a refine, it replaces a load still running, which may have read the list before the change this
    // refresh was asked for. `force`: a loaded list that fits on one page is fetched too.
    fetchData({ isRefine: true, isRefresh: true, force: true });
  }, [fetchData]);

  const reload = useCallback(async (): Promise<void> => {
    if (!isMountedRef.current || !canFetchRef.current) return;
    const { service, type, retriever, retrieverParams, requiresSearch } = stableParamsRef.current;
    // The requiresSearch rule exactly as refresh meets it: a reload is a list load (isRefresh).
    if (blockedByRequiresSearch({ requiresSearch, isRefresh: true })) return;
    if (isFetchingRef.current || isReloadingRef.current) {
      reloadPendingRef.current = true;
      return;
    }
    isReloadingRef.current = true;
    const thisRequestId = ++requestIdRef.current;
    lastFetchWasPageRef.current = false;
    const superseded = () => thisRequestId !== requestIdRef.current;
    // A newer pagination fetch moved the list on: this reload is owed again once it ended.
    const owedAgain = () => {
      if (lastFetchWasPageRef.current) reloadPendingRef.current = true;
    };
    // Current: a reload starts from a caller's handler or effect, or from the owed-reload effect, all after a commit.
    const shownCount = dataRef.current?.length ?? 0;
    try {
      const firstRefs = newPageRefs();
      const rows: T[] = [
        ...(await retriever(
          buildRetrieverParams({
            base: retrieverParams,
            additional: additionalParamsRef.current,
            search: searchTermRef.current,
            sort: sortRef.current,
            filter: filterRef.current,
            refs: firstRefs,
          }),
        )),
      ];
      let nextLink = firstRefs.next.next;
      let lastTotal = firstRefs.total.total;
      while (!superseded() && isMountedRef.current && nextLink && rows.length < shownCount) {
        const pageRefs = newPageRefs();
        const pageRows = await (service as typeof ClientAbstractService).next<T[]>({
          type,
          endpoint: nextLink,
          next: pageRefs.next,
          previous: pageRefs.previous,
          self: pageRefs.self,
          total: pageRefs.total,
        });
        rows.push(...pageRows);
        nextLink = pageRefs.next.next;
        lastTotal = pageRefs.total.total ?? lastTotal;
      }
      if (!isMountedRef.current) return;
      if (superseded()) {
        owedAgain();
        return;
      }
      setData(rows);
      setNextPage(nextLink ? nextLink : undefined);
      setPreviousPage(firstRefs.previous.previous ? firstRefs.previous.previous : undefined);
      const apiTotal = lastTotal ?? getLastApiTotal();
      if (apiTotal !== undefined) setTotal(apiTotal);
      const apiMeta = getLastApiMeta();
      if (apiMeta !== undefined) setMeta(apiMeta);
      setError(undefined);
    } catch (reloadError) {
      if (!isMountedRef.current) return;
      if (superseded()) {
        owedAgain();
        return;
      }
      // The shown rows stay; the error says the last load failed.
      setError(reloadError ?? new Error("The list could not be reloaded"));
      console.error("Error reloading data:", reloadError);
    } finally {
      isReloadingRef.current = false;
      if (!isMountedRef.current) reloadPendingRef.current = false;
      // Never started from here: a page fetch may have appended rows that are not committed yet.
      else if (reloadPendingRef.current) setOwedReloadTick((tick) => tick + 1);
    }
  }, []);

  // An owed reload starts after the commit that holds the rows of the fetch it waited for, so it counts every shown row.
  useEffect(() => {
    if (owedReloadTick === 0) return;
    if (!reloadPendingRef.current || isFetchingRef.current || isReloadingRef.current) return;
    reloadPendingRef.current = false;
    void reload();
  }, [owedReloadTick, reload]);

  // Cleanup abort controller on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    ready,
    setReady,
    isLoaded: isLoaded,
    data: data as T[],
    total,
    meta,
    next: nextPage ? loadNext : undefined,
    previous: previousPage ? loadPrevious : undefined,
    search: search,
    addAdditionalParameter: addAdditionalParameter,
    removeAdditionalParameter: removeAdditionalParameter,
    refresh: refresh,
    reload: reload,
    setRefreshedElement: setRefreshedElement,
    isSearch: isSearch,
    removeElement: removeElement,
    pageInfo: pageInfo,
    sort: sortParam.sort,
    defaultSort: params.defaultSort,
    setSort: setSort,
    error,
  };
}
