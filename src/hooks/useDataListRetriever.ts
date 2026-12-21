"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ClientAbstractService } from "../core/abstracts/ClientAbstractService";
import { getLastApiMeta, getLastApiTotal } from "../core/abstracts/AbstractService";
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
  refresh: () => Promise<void>;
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
}): DataListRetriever<T> {
  const [data, setData] = useState<T[] | undefined>(undefined);
  const [total, setTotal] = useState<number | undefined>(undefined);
  const [meta, setMeta] = useState<Record<string, any> | undefined>(undefined);
  const [nextPage, setNextPage] = useState<string | undefined>(undefined);
  const [previousPage, setPreviousPage] = useState<string | undefined>(undefined);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<unknown>(undefined);
  const [ready, setReady] = useState<boolean>(params.ready ?? true);
  const searchTermRef = useRef<string>("");
  const additionalParamsRef = useRef<any>({});
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isFetchingRef = useRef(false);
  const isPaginatingRef = useRef(false);

  // The sort lives in the page address. The first fetch waits until the address has been
  // read, so a restored sort is fetched once instead of unsorted first and sorted after.
  const sortParam = useListSortParam({ sortKey: params.sortKey ?? params.module?.name ?? "" });
  const sortReady = sortParam.ready;
  const sortRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    sortRef.current = sortParam.sort;
  }, [sortParam.sort]);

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
      /** Re-fetch even though a single-page list is already loaded. */
      force?: boolean;
    }) => {
      if (ready === false || !sortReady) return;

      // Prevent concurrent pagination calls
      if ((fetchParams?.callNext || fetchParams?.callPrevious) && isPaginatingRef.current) {
        return;
      }

      // Prevent concurrent fetches, except a refine (search / parameter change) or pagination.
      // A refine has already written its term or parameter into the refs, so dropping it lost
      // the user's filter for good; it supersedes the in-flight call instead, whose response the
      // request-id check below discards.
      if (isFetchingRef.current && !fetchParams?.isRefine && !fetchParams?.callNext && !fetchParams?.callPrevious)
        return;

      if (stableParams.requiresSearch === true && fetchParams?.isRefine !== true && fetchParams?.isRefresh !== true) {
        return;
      }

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
      isFetchingRef.current = true;

      const currentSearchTerm = searchTermRef.current;

      setIsLoaded(false);

      try {
        let response: T[];
        const nextRef = { next: undefined };
        const previousRef = { previous: undefined };
        const selfRef = { self: undefined };
        const totalRef = { total: undefined as number | undefined };

        if (nextPage && fetchParams?.callNext && fetchParams?.isRefine !== true) {
          const ServiceClass = stableParams.service as typeof ClientAbstractService;

          response = await ServiceClass.next<T[]>({
            type: stableParams.type,
            endpoint: nextPage,
            next: nextRef,
            previous: previousRef,
            self: selfRef,
            total: totalRef,
          });
        } else if (previousPage && fetchParams?.callPrevious && fetchParams?.isRefine !== true) {
          const ServiceClass = stableParams.service as typeof ClientAbstractService;

          response = await ServiceClass.previous<T[]>({
            type: stableParams.type,
            endpoint: previousPage,
            next: nextRef,
            previous: previousRef,
            self: selfRef,
            total: totalRef,
          });
        } else {
          let retrieverParams = stableParams.retrieverParams ? { ...stableParams.retrieverParams } : {};

          retrieverParams = {
            ...retrieverParams,
            ...additionalParamsRef.current,
          };

          // An explicit `search` passed through addAdditionalParameter wins: overwriting it
          // with the internal term (only ever set by `search()`) silently dropped it.
          if (additionalParamsRef.current.search === undefined) retrieverParams.search = currentSearchTerm;
          if (sortRef.current !== undefined) retrieverParams.sort = sortRef.current;
          retrieverParams.next = nextRef;
          retrieverParams.previous = previousRef;
          retrieverParams.self = selfRef;
          retrieverParams.total = totalRef;

          response = await stableParams.retriever(retrieverParams);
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
          setNextPage(nextRef.next ? nextRef.next : undefined);
          setPreviousPage(previousRef.previous ? previousRef.previous : undefined);
          // Get total from ref (if service forwarded it) or from lastApiTotal (automatic)
          const apiTotal = totalRef.total ?? getLastApiTotal();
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
        }
      }
    },
    [stableParams, ready, sortReady, params.search],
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
    if (ready && sortReady && !isLoaded) {
      fetchData({ isRefresh: true });
    }
  }, [ready, sortReady, fetchData]);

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
        fetchData({ isRefresh: onlyNewRecords, callNext: true });
      }
    },
    [fetchData, nextPage],
  );

  const loadPrevious = useCallback(
    async (onlyNewRecords?: boolean) => {
      if (previousPage) fetchData({ isRefresh: onlyNewRecords, callPrevious: true });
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
    fetchData({ isRefresh: true });
  }, [fetchData]);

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
