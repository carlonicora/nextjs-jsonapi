import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useListFilters, type ListFilterDefinition } from "../useListFilters";

const nav = vi.hoisted(() => ({ search: "" }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(nav.search) }));

const ACCOUNT_ID = "3f2b8c1e-0d4a-4b6f-9a7e-1c2d3e4f5a6b";

const status: ListFilterDefinition = {
  kind: "options",
  name: "status",
  label: "Status",
  options: [
    { value: "draft", label: "Draft" },
    { value: "sent", label: "Sent" },
    { value: "closed", label: "Closed" },
  ],
};
const account: ListFilterDefinition = { kind: "record", name: "account", label: "Customer", render: () => null };
const period: ListFilterDefinition = { kind: "period", name: "period", label: "Period" };
const overdue: ListFilterDefinition = { kind: "toggle", name: "condition", label: "Overdue", value: "overdue" };
const mine: ListFilterDefinition = { kind: "toggle", name: "condition", label: "Mine", value: "mine" };
const ALL = [account, status, period, overdue, mine];

/** Moves the page to an address, as a navigation does: the address first, then Next's search params. */
function goTo(path: string) {
  window.history.replaceState(null, "", path);
  nav.search = window.location.search;
}

function address(): URLSearchParams {
  return new URLSearchParams(window.location.search);
}

function render(definitions: (ListFilterDefinition | undefined)[] = ALL, listKey = "orders") {
  return renderHook((props) => useListFilters(props), { initialProps: { listKey, definitions } });
}

describe("useListFilters", () => {
  beforeEach(() => goTo("/orders"));

  afterEach(() => {
    vi.restoreAllMocks();
    goTo("/");
  });

  describe("reading the address", () => {
    it("is not ready before the address is read, then exposes its values and query", () => {
      goTo("/orders?filter[orders][status]=draft,sent&filter[orders][period]=2026-01-01,2026-01-31");
      const seen: { ready: boolean; query: Record<string, string> | undefined }[] = [];

      const { result } = renderHook(() => {
        const filters = useListFilters({ listKey: "orders", definitions: ALL });
        seen.push({ ready: filters.ready, query: filters.query });
        return filters;
      });

      expect(seen[0]).toEqual({ ready: false, query: undefined });
      expect(result.current.ready).toBe(true);
      expect(result.current.values).toEqual({
        status: { values: ["draft", "sent"] },
        period: { values: ["2026-01-01", "2026-01-31"] },
      });
      expect(result.current.query).toEqual({ status: "draft,sent", period: "2026-01-01,2026-01-31" });
      expect(result.current.active).toBe(true);
    });

    it("has no query and is not active without filters", () => {
      const { result } = render();

      expect(result.current.ready).toBe(true);
      expect(result.current.values).toEqual({});
      expect(result.current.query).toBeUndefined();
      expect(result.current.active).toBe(false);
      expect(result.current.definitions).toEqual(ALL);
    });

    it("ignores the filters of another list", () => {
      goTo("/orders?filter[work-orders][status]=draft");
      expect(render().result.current.query).toBeUndefined();
    });

    it("empties when the address changes to one without filters", () => {
      goTo("/orders?filter[orders][status]=draft");
      const { result, rerender } = render();
      expect(result.current.active).toBe(true);

      goTo("/orders");
      rerender({ listKey: "orders", definitions: ALL });

      expect(result.current.values).toEqual({});
      expect(result.current.query).toBeUndefined();
      expect(result.current.active).toBe(false);
    });

    it("keeps the identity of query while nothing changes", () => {
      goTo("/orders?filter[orders][status]=draft");
      const { result, rerender } = render();
      const before = result.current.query;

      rerender({ listKey: "orders", definitions: [...ALL] });

      expect(before).toEqual({ status: "draft" });
      expect(result.current.query).toBe(before);
    });
  });

  describe("values the list does not understand", () => {
    it("drops an unknown status and keeps the known one", () => {
      goTo("/orders?filter[orders][status]=nope,sent");
      expect(render().result.current.values).toEqual({ status: { values: ["sent"] } });
    });

    it.each([
      ["only unknown statuses", "filter[orders][status]=nope"],
      ["an impossible date", "filter[orders][period]=2026-02-30,2026-03-10"],
      ["a date in another form", "filter[orders][period]=2026-1-1,2026-03-10"],
      ["one date", "filter[orders][period]=2026-02-01"],
      ["one date and an empty one", "filter[orders][period]=2026-02-01,"],
      ["three dates", "filter[orders][period]=2026-02-01,2026-02-02,2026-02-03"],
      ["an end before the start", "filter[orders][period]=2026-03-10,2026-03-01"],
      ["an unknown toggle value", "filter[orders][condition]=late"],
      ["two toggles at once", "filter[orders][condition]=overdue,mine"],
      ["a malformed id", "filter[orders][account]=42"],
      ["a filter that names no list", "filter=overdue"],
      ["an empty value", "filter[orders][status]="],
    ])("gives no filter for %s", (_case, search) => {
      goTo(`/orders?${search}`);
      const { result } = render();
      expect(result.current.ready).toBe(true);
      expect(result.current.values).toEqual({});
      expect(result.current.query).toBeUndefined();
    });

    it("accepts a period of one day", () => {
      goTo("/orders?filter[orders][period]=2028-02-29,2028-02-29");
      expect(render().result.current.values).toEqual({ period: { values: ["2028-02-29", "2028-02-29"] } });
    });
  });

  describe("writing the address", () => {
    it("replaces the address and keeps every other parameter and the hash", () => {
      goTo("/orders?sort[orders]=-number&section=jobs&filter[work-orders][status]=draft#top");
      const push = vi.spyOn(window.history, "pushState");
      const replace = vi.spyOn(window.history, "replaceState");
      const { result } = render();

      act(() => result.current.setValue("status", { values: ["draft", "sent"] }));

      expect(replace).toHaveBeenCalledTimes(1);
      expect(push).not.toHaveBeenCalled();
      expect(Object.fromEntries(address())).toEqual({
        "sort[orders]": "-number",
        section: "jobs",
        "filter[work-orders][status]": "draft",
        "filter[orders][status]": "draft,sent",
      });
      expect(window.location.pathname).toBe("/orders");
      expect(window.location.hash).toBe("#top");
      expect(result.current.query).toEqual({ status: "draft,sent" });
    });

    it("writes the label of a record and reads it back", () => {
      const { result } = render();

      act(() => result.current.setValue("account", { values: [ACCOUNT_ID], label: "Rossi & Figli" }));

      expect(address().get("filter[orders][account]")).toBe(ACCOUNT_ID);
      expect(address().get("filterName[orders][account]")).toBe("Rossi & Figli");
      expect(result.current.values).toEqual({ account: { values: [ACCOUNT_ID], label: "Rossi & Figli" } });
      expect(result.current.query).toEqual({ account: ACCOUNT_ID });
    });

    it("gives a record without a label its values only, and drops the previous label", () => {
      goTo(`/orders?filter[orders][account]=${ACCOUNT_ID}&filterName[orders][account]=Rossi`);
      const { result } = render();

      act(() => result.current.setValue("account", { values: [ACCOUNT_ID] }));

      expect(address().has("filterName[orders][account]")).toBe(false);
      expect(result.current.values).toStrictEqual({ account: { values: [ACCOUNT_ID] } });
    });

    it.each([
      ["undefined", undefined],
      ["a value with nothing in it", { values: [], label: "Rossi" }],
    ])("removes both keys for %s", (_case, value) => {
      goTo(`/orders?filter[orders][account]=${ACCOUNT_ID}&filterName[orders][account]=Rossi&section=jobs`);
      const { result } = render();

      act(() => result.current.setValue("account", value));

      expect(window.location.search).toBe("?section=jobs");
      expect(result.current.values).toEqual({});
    });

    it("keeps both of two changes made before a render", () => {
      const { result } = render();
      const { setValue } = result.current;

      act(() => {
        setValue("status", { values: ["draft"] });
        setValue("period", { values: ["2026-01-01", "2026-01-31"] });
      });

      expect(result.current.query).toEqual({ status: "draft", period: "2026-01-01,2026-01-31" });
      expect(address().get("filter[orders][status]")).toBe("draft");
      expect(address().get("filter[orders][period]")).toBe("2026-01-01,2026-01-31");
    });

    it("lets one toggle replace another of the same name", () => {
      const { result } = render();

      act(() => result.current.setValue("condition", { values: ["overdue"] }));
      act(() => result.current.setValue("condition", { values: ["mine"] }));

      expect(result.current.values).toEqual({ condition: { values: ["mine"] } });
      expect(address().getAll("filter[orders][condition]")).toEqual(["mine"]);
    });

    it("clears the filters of this list only", () => {
      goTo(
        `/orders?filter[orders][account]=${ACCOUNT_ID}&filterName[orders][account]=Rossi&filter[orders][status]=draft` +
          "&sort[orders]=number&filter[work-orders][status]=draft&section=jobs#top",
      );
      const { result } = render();

      act(() => result.current.clear());

      expect(Object.fromEntries(address())).toEqual({
        "sort[orders]": "number",
        "filter[work-orders][status]": "draft",
        section: "jobs",
      });
      expect(window.location.hash).toBe("#top");
      expect(result.current.active).toBe(false);
    });
  });

  describe("filters the person may not use, or not yet", () => {
    it("ignores the value of an undefined definition", () => {
      goTo(`/orders?filter[orders][account]=${ACCOUNT_ID}&filter[orders][status]=draft`);
      const { result } = render([undefined, status]);

      expect(result.current.ready).toBe(true);
      expect(result.current.query).toEqual({ status: "draft" });
      expect(result.current.definitions).toEqual([status]);
    });

    it("waits for a pending definition that has a value, then applies it", () => {
      goTo(`/orders?filter[orders][account]=${ACCOUNT_ID}`);
      const { result, rerender } = render([{ ...account, pending: true }, status]);

      expect(result.current.ready).toBe(false);
      expect(result.current.definitions).toEqual([status]);

      rerender({ listKey: "orders", definitions: [account, status] });

      expect(result.current.ready).toBe(true);
      expect(result.current.query).toEqual({ account: ACCOUNT_ID });
      expect(result.current.definitions).toEqual([account, status]);
    });

    it("does not wait for a pending definition without a value", () => {
      goTo("/orders?filter[orders][status]=draft");
      const { result } = render([{ ...account, pending: true }, status]);

      expect(result.current.ready).toBe(true);
      expect(result.current.query).toEqual({ status: "draft" });
      expect(result.current.definitions).toEqual([status]);
    });
  });
});
