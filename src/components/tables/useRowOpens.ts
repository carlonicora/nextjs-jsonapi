"use client";

import { type RefObject, useLayoutEffect } from "react";
import { rowControl } from "./phoneRow";

const ROW_OPENS = "data-row-opens";

/**
 * Marks the rows that a click opens with `data-row-opens`, and unmarks them when
 * they no longer hold anything to open. What a title draws is only known from the
 * DOM, so React never renders the attribute.
 */
export function useRowOpens(bodyRef: RefObject<HTMLTableSectionElement | null>, enabled: boolean): void {
  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!enabled || !body) return;

    const mark = () => {
      const rows = new Set<HTMLElement>();
      for (const cell of body.querySelectorAll("[data-row-cell]")) {
        if (cell.parentElement) rows.add(cell.parentElement);
      }
      for (const row of rows) row.toggleAttribute(ROW_OPENS, !!rowControl(row));
    };
    mark();

    const observer = new MutationObserver(mark);
    observer.observe(body, {
      childList: true,
      subtree: true,
      attributeFilter: ["href", "disabled", "aria-disabled", "data-disabled", "data-phone-tap"],
    });
    return () => {
      observer.disconnect();
      for (const row of body.querySelectorAll(`[${ROW_OPENS}]`)) row.removeAttribute(ROW_OPENS);
    };
  }, [bodyRef, enabled]);
}
