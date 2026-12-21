"use client";

import { useCallback } from "react";
import { ModuleWithPermissions } from "../permissions";
import { usePageUrlGenerator } from "./usePageUrlGenerator";

/** A query parameter: one value, a repeated key (array), or `undefined`/`null` to leave it out. */
export type UrlParameterValue = string | string[] | undefined | null;

/**
 * The query string of `search` with `parameters` applied: a given key keeps the place of its first occurrence
 * (an array writes one entry per value there), a key given as `undefined`, `null`, `""` or `[]` is removed, a
 * new key is appended, and every other parameter stays as it is, in order. Returns `""` or `?…`.
 */
export function mergeSearchParameters(search: string, parameters: { [key: string]: UrlParameterValue }): string {
  const valuesOf = (value: UrlParameterValue): string[] =>
    value === undefined || value === null ? [] : (Array.isArray(value) ? value : [value]).filter((v) => v !== "");

  const result = new URLSearchParams();
  const written = new Set<string>();
  for (const [key, value] of new URLSearchParams(search)) {
    if (!Object.prototype.hasOwnProperty.call(parameters, key)) {
      result.append(key, value);
    } else if (!written.has(key)) {
      written.add(key);
      for (const v of valuesOf(parameters[key])) result.append(key, v);
    }
  }
  for (const key of Object.keys(parameters)) {
    if (written.has(key)) continue;
    for (const v of valuesOf(parameters[key])) result.append(key, v);
  }

  const query = result.toString();
  return query ? `?${query}` : "";
}

export function useUrlRewriter() {
  const generateUrl = usePageUrlGenerator();

  return useCallback(
    (params: {
      page: ModuleWithPermissions | string;
      id?: string;
      childPage?: ModuleWithPermissions | string;
      childId?: string;
      additionalParameters?: { [key: string]: UrlParameterValue };
      /** "push" adds a browser history step (Back returns to the previous URL); default "replace". */
      mode?: "replace" | "push";
      /**
       * Start from the current address's query instead of an empty one: `additionalParameters` set or
       * overwrite their keys (`undefined`/`null` removes one), every other parameter and the `#hash` are kept.
       */
      merge?: boolean;
    }): void => {
      const write = params.mode === "push" ? window.history.pushState : window.history.replaceState;
      const path = generateUrl({
        page: params.page,
        id: params.id,
        childPage: params.childPage,
        childId: params.childId,
        additionalParameters: params.merge ? undefined : params.additionalParameters,
      });
      const url = params.merge
        ? `${path}${mergeSearchParameters(window.location.search, params.additionalParameters ?? {})}${window.location.hash}`
        : path;
      write.call(window.history, null, "", url);
    },
    [generateUrl],
  );
}
