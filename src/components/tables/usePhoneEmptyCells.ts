"use client";

import { type RefObject, useLayoutEffect } from "react";
import { isCellEmpty } from "./phoneRow";

/**
 * Marks the cells of two-line rows that draw nothing with `data-phone-empty`, so
 * they take no space and no separator, and unmarks them when they draw something.
 * What a cell draws is only known from the DOM, so React never renders the attribute.
 */
export function usePhoneEmptyCells(bodyRef: RefObject<HTMLTableSectionElement | null>, enabled: boolean): void {
  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!enabled || !body) return;

    const mark = () => {
      for (const cell of body.querySelectorAll<HTMLElement>("td[data-phone-cell]")) {
        if (isCellEmpty(cell)) cell.setAttribute("data-phone-empty", "true");
        else cell.removeAttribute("data-phone-empty");
      }
    };
    mark();

    const observer = new MutationObserver(mark);
    observer.observe(body, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [bodyRef, enabled]);
}
