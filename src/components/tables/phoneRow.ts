import type { MouseEvent, ReactNode } from "react";
import type { SortDirection } from "./sorting";

/** Where a column goes in a two-line phone row. Without a hint it is placed by its position and name. */
export type PhoneHint = "leading" | "title" | "corner" | "label" | "actions" | "hidden";

/** The place a column ended up in. */
export type PhoneCell = "leading" | "title" | "corner" | "detail" | "actions" | "hidden";

/** An entry of the phone sort menu. A set `direction` means this sort is the active one. */
export type PhoneSort = { label: ReactNode; direction?: SortDirection; onSelect: () => void };

/** Column `meta` read by the table. */
export type ColumnMeta = {
  className?: string;
  /** The fields a sortable column sorts by. Default: the column id. */
  sortFields?: string[];
  phone?: PhoneHint;
  /** Label for `phone: "label"` when the header is not plain text. Default: the header. */
  phoneLabel?: ReactNode;
  /** An entry of the phone sort menu for a column that sorts from its own header. */
  phoneSort?: PhoneSort;
};

export const PHONE_ROW =
  "max-md:relative max-md:flex max-md:min-h-[44px] max-md:flex-wrap max-md:content-center max-md:items-center max-md:px-2 max-md:py-2 max-md:ms-[calc(var(--phone-depth,0)*16px)] " +
  "max-md:before:order-4 max-md:before:h-0 max-md:before:basis-full max-md:before:content-[''] " +
  "max-md:has-[>[data-phone-cell=leading]:not([data-phone-empty])]:ps-[48px] " +
  "max-md:has-[>[data-phone-cell=leading]:not([data-phone-empty])~[data-phone-cell=leading]:not([data-phone-empty])]:ps-[96px]";

/** `colSpan` cells. Their row gets `max-md:block`. */
export const PHONE_FULL = "max-md:block max-md:w-full max-md:whitespace-normal";

export const PHONE_CELL =
  "max-md:block max-md:h-auto max-md:w-auto max-md:min-w-0 max-md:max-w-full max-md:p-0 max-md:text-start max-md:whitespace-normal max-md:[overflow-wrap:anywhere] max-md:data-[phone-empty]:hidden " +
  "max-md:[&_.truncate]:overflow-visible max-md:[&_.truncate]:whitespace-normal max-md:[&_.truncate]:max-w-full max-md:[&_[class*=line-clamp]:not([data-slot=select-trigger])]:line-clamp-none " +
  "max-md:[&_[data-slot=badge]]:h-auto max-md:[&_[data-slot=badge]]:min-h-5 max-md:[&_[data-slot=badge]]:max-w-full max-md:[&_[data-slot=badge]]:shrink max-md:[&_[data-slot=badge]]:whitespace-normal";

export const PHONE_PLACE: Record<PhoneCell, string> = {
  leading:
    "max-md:absolute max-md:start-0 max-md:top-0 max-md:flex max-md:h-[44px] max-md:w-[48px] max-md:items-center max-md:justify-center max-md:[[data-phone-cell=leading]:not([data-phone-empty])~&]:start-[48px] max-md:[&_[data-slot=checkbox]]:after:-inset-[15px]",
  title: "max-md:order-2 max-md:min-w-[50%] max-md:flex-1 max-md:basis-0",
  corner: "max-md:order-3 max-md:ms-auto max-md:max-w-[50%] max-md:ps-2",
  detail:
    "max-md:order-5 max-md:flex max-md:items-center max-md:[[data-phone-cell=detail]:not([data-phone-empty])~&]:before:mx-1.5 max-md:[[data-phone-cell=detail]:not([data-phone-empty])~&]:before:content-['·']",
  actions: "max-md:order-6 max-md:ms-auto max-md:flex max-md:items-center max-md:gap-1",
  hidden: "max-md:hidden",
};

/** Every table layout: controls shown only on hover are visible and thumb-sized on phones. */
export const PHONE_HOVER =
  "max-md:[&_.opacity-0:not(input)]:opacity-100 max-md:[&_button.opacity-0]:min-h-[44px] max-md:[&_button.opacity-0]:min-w-[44px] max-md:[&_.opacity-0_button]:min-h-[44px] max-md:[&_.opacity-0_button]:min-w-[44px]";

type PhoneColumn = { id: string; meta?: ColumnMeta };

function placeOf({ id, meta }: PhoneColumn): PhoneCell {
  const hint = meta?.phone;
  switch (hint) {
    case undefined:
      return id === "status" ? "corner" : id === "actions" ? "actions" : "detail";
    case "title":
    case "label":
      return "detail";
    default:
      return hint;
  }
}

/** Places every column of a two-line row, keyed by column id. A hint always wins over the column's name. */
export function phoneCells(columns: PhoneColumn[]): Record<string, { cell: PhoneCell; labelled: boolean }> {
  const title =
    columns.find(({ meta }) => meta?.phone === "title") ??
    columns.find(({ id, meta }) => !meta?.phone && id !== "actions") ??
    columns.find((column) => !["leading", "actions", "hidden"].includes(placeOf(column)));

  return Object.fromEntries(
    columns.map((column) => [
      column.id,
      column === title
        ? { cell: "title" as const, labelled: false }
        : { cell: placeOf(column), labelled: column.meta?.phone === "label" },
    ]),
  );
}

const NOT_DRAWN = "[data-phone-label], .sr-only";
const DRAWN_WITHOUT_TEXT = "img, svg, video, canvas, input, select, textarea, button, [role]";

function drawsSomething(node: Node): boolean {
  if (node.nodeType === Node.TEXT_NODE) return !!node.textContent?.trim();
  if (!(node instanceof Element) || node.matches(NOT_DRAWN)) return false;
  return node.matches(DRAWN_WITHOUT_TEXT) || Array.from(node.childNodes).some(drawsSomething);
}

/** Whether a cell draws nothing visible, its own phone label aside. */
export function isCellEmpty(cell: HTMLElement): boolean {
  return !Array.from(cell.childNodes).some(drawsSomething);
}

const OWN_ACTION =
  "a, button, input, select, textarea, label, summary, [role=button], [role=checkbox], [role=switch], [role=combobox], [role=menuitem], [contenteditable=true], [data-phone-tap]:not([data-phone-tap=none])";
const ENABLED = ":not(:disabled):not([aria-disabled=true]):not([data-disabled])";

/** A tap anywhere on a two-line row does what a tap on its title does. */
export function handlePhoneRowTap(event: MouseEvent<HTMLElement>): void {
  const row = event.currentTarget;
  const target = event.target as Element;
  // React bubbles a click inside a dialog opened from the row up to the row, though the DOM does not hold it.
  if (!row.contains(target)) return;

  const ownAction = target.closest(OWN_ACTION);
  if (ownAction && row.contains(ownAction)) return;

  const cells = Array.from(row.children) as HTMLElement[];
  const tapped = cells.find((cell) => cell.contains(target));
  // A disabled button lets the tap through to its cell.
  if (tapped?.dataset.phoneCell === "actions") return;
  if (tapped?.dataset.phoneCell === "leading" && tapped.querySelector("[role=checkbox], input[type=checkbox]")) return;

  const title = cells.find((cell) => cell.dataset.phoneCell === "title");
  if (!title || title.querySelector("[data-phone-tap=none]")) return;

  const control =
    title.querySelector<HTMLElement>("[data-phone-tap]") ??
    title.querySelector<HTMLElement>("a[href]") ??
    title.querySelector<HTMLElement>(`button${ENABLED}, [role=button]${ENABLED}`);
  control?.click();
}
