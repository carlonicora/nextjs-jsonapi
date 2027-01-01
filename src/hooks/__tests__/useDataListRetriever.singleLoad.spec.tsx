import { useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../useListSortParam", () => ({
  useListSortParam: () => ({ ready: true, sort: undefined, setSort: vi.fn() }),
}));

import { useDataListRetriever } from "../useDataListRetriever";

const macrotask = () => new Promise((resolve) => setTimeout(resolve, 20));

describe("useDataListRetriever: a page drawn again while its list loads", () => {
  let root: Root;
  // Outside act, as in a browser: act would commit every state change at once and close the gap under test.
  beforeEach(() => vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", false));
  afterEach(() => root.unmount());

  it("does not load the list again when the load ends between the drawing and its effects", async () => {
    let finish: (rows: { id: string }[]) => void = () => undefined;
    const load = vi.fn(() => new Promise<{ id: string }[]>((resolve) => (finish = resolve)));
    let redraw: () => void = () => undefined;
    let rows: { id: string }[] | undefined;
    function Page() {
      const [tick, setTick] = useState(0);
      redraw = () => setTick((current) => current + 1);
      // Written in place, as the lists do: a new function at every render.
      rows = useDataListRetriever<{ id: string }>({ module: { name: "orders" }, retriever: () => load() }).data;
      // The answer arrives once the new drawing is on screen and before its effects run.
      useLayoutEffect(() => {
        if (tick === 1) finish([{ id: "a" }]);
      }, [tick]);
      return null;
    }
    root = createRoot(document.createElement("div"));
    flushSync(() => root.render(<Page />));
    await macrotask();
    expect(load).toHaveBeenCalledTimes(1);

    redraw();
    await macrotask();

    expect(load).toHaveBeenCalledTimes(1);
    expect(rows).toEqual([{ id: "a" }]);
  });
});
