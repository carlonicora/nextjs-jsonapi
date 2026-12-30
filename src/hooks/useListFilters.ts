"use client";

import { useSearchParams } from "next/navigation";
import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { mergeSearchParameters } from "./url.rewriter";

/** What one filter is set to. `label` is the name of a chosen record, kept in the address beside its id. */
export type ListFilterValue = { values: string[]; label?: string };

export type ListFilterControlProps = {
  label: string;
  value: ListFilterValue | undefined;
  onChange: (value: ListFilterValue | undefined) => void;
  testId: string;
};

type Base = {
  name: string;
  label: string;
  /** Not known yet whether the person may use it. */
  pending?: boolean;
};

export type ListFilterDefinition =
  | (Base & { kind: "options"; options: { value: string; label: string }[] })
  | (Base & { kind: "record"; render: (props: ListFilterControlProps) => ReactNode })
  /** Two calendar days, `YYYY-MM-DD`, both included. */
  | (Base & { kind: "period" })
  /** On or off. Toggles sharing a name exclude each other. */
  | (Base & { kind: "toggle"; value: string });

export type ListFilters = {
  /** The filters to draw: no pending one. */
  definitions: ListFilterDefinition[];
  values: Record<string, ListFilterValue>;
  /** Filter name to wire value, for the list request. The same object while its content is the same. */
  query: Record<string, string> | undefined;
  active: boolean;
  /** False until the address is read, and while a pending filter has a value there. */
  ready: boolean;
  setValue: (name: string, value: ListFilterValue | undefined) => void;
  clear: () => void;
};

const RECORD_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** The API refuses more ids than this in one filter. */
const MAX_RECORD_IDS = 50;
const CALENDAR_DAY = /^\d{4}-\d{2}-\d{2}$/;

function filterKey(listKey: string, name: string): string {
  return `filter[${listKey}][${name}]`;
}

function filterNameKey(listKey: string, name: string): string {
  return `filterName[${listKey}][${name}]`;
}

/** A day that exists: `2026-02-30` has the right form but rolls over to March. */
function isCalendarDay(value: string): boolean {
  if (!CALENDAR_DAY.test(value)) return false;
  const day = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(day.getTime()) && day.toISOString().slice(0, 10) === value;
}

/** The value of one filter in the address, or `undefined` when it has none the list understands. */
function readValue(params: {
  search: URLSearchParams;
  listKey: string;
  definition: ListFilterDefinition;
}): ListFilterValue | undefined {
  const { search, listKey, definition } = params;
  const text = search.get(filterKey(listKey, definition.name));
  if (!text) return undefined;
  const parts = text.split(",");

  switch (definition.kind) {
    case "options": {
      // In the order of the options, so the same choice always gives the same request.
      const values = definition.options.map((option) => option.value).filter((value) => parts.includes(value));
      return values.length > 0 ? { values } : undefined;
    }
    case "record": {
      if (parts.length > MAX_RECORD_IDS || !parts.every((id) => RECORD_ID.test(id))) return undefined;
      const label = search.get(filterNameKey(listKey, definition.name));
      return label ? { values: parts, label } : { values: parts };
    }
    case "period": {
      const [from, to] = parts;
      if (parts.length !== 2 || !isCalendarDay(from) || !isCalendarDay(to) || to < from) return undefined;
      return { values: [from, to] };
    }
    case "toggle":
      return text === definition.value ? { values: [text] } : undefined;
    default: {
      const unhandled: never = definition;
      throw new Error(`Unknown list filter: ${JSON.stringify(unhandled)}`);
    }
  }
}

/**
 * The filters of one list, kept in the page address as `filter[<listKey>][<name>]=<value>[,<value>…]`,
 * plus `filterName[<listKey>][<name>]=<label>` for a record.
 *
 * The address is the only state. Next's `useSearchParams` tells that it changed, so a link to the same
 * page without filters clears them; the value is always read from `window.location`, which is already
 * right when two filters change before a render. Because of `useSearchParams`, the list needs a
 * `<Suspense>` above it: an app whose layout has none must add one around the list.
 *
 * A write replaces the query string with `history.replaceState`: no navigation, no history step, every
 * other parameter and the hash kept. What the list does not understand in the address is ignored.
 *
 * Give `query` and `ready` to `useDataListRetriever({ filters })`: the first load waits for `ready`.
 *
 * @param params.listKey the list's address key, normally the module name.
 * @param params.definitions an `undefined` one is a filter this person may not use: its value is ignored.
 */
export function useListFilters(params: {
  listKey: string;
  definitions: (ListFilterDefinition | undefined)[];
}): ListFilters {
  const { listKey } = params;
  const addressSignal = useSearchParams()?.toString();
  /** The query string of the address; `undefined` until it is read. */
  const [search, setSearch] = useState<string | undefined>(undefined);

  useEffect(() => {
    setSearch(window.location.search);
  }, [addressSignal, listKey]);

  const definitions: ListFilterDefinition[] = [];
  const values: Record<string, ListFilterValue> = {};
  let waiting = search === undefined;
  const address = new URLSearchParams(search ?? "");
  for (const definition of params.definitions) {
    if (!definition) continue;
    const value = readValue({ search: address, listKey, definition });
    if (definition.pending) {
      if (value) waiting = true;
      continue;
    }
    definitions.push(definition);
    if (value) values[definition.name] = value;
  }

  const names = Object.keys(values);
  const queryText =
    names.length > 0
      ? JSON.stringify(Object.fromEntries(names.map((name) => [name, values[name].values.join(",")])))
      : undefined;
  const query = useMemo<Record<string, string> | undefined>(
    () => (queryText === undefined ? undefined : JSON.parse(queryText)),
    [queryText],
  );

  const write = useCallback((parameters: Record<string, string | undefined>) => {
    const next = mergeSearchParameters(window.location.search, parameters);
    window.history.replaceState(null, "", `${window.location.pathname}${next}${window.location.hash}`);
    setSearch(window.location.search);
  }, []);

  const setValue = useCallback(
    (name: string, value: ListFilterValue | undefined) => {
      const set = value && value.values.length > 0 ? value : undefined;
      write({
        [filterKey(listKey, name)]: set?.values.join(","),
        [filterNameKey(listKey, name)]: set?.label,
      });
    },
    [listKey, write],
  );

  const clear = useCallback(() => {
    const prefixes = [`filter[${listKey}][`, `filterName[${listKey}][`];
    const removed: Record<string, undefined> = {};
    for (const key of new URLSearchParams(window.location.search).keys()) {
      if (prefixes.some((prefix) => key.startsWith(prefix))) removed[key] = undefined;
    }
    write(removed);
  }, [listKey, write]);

  return { definitions, values, query, active: names.length > 0, ready: !waiting, setValue, clear };
}
