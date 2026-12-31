export type TabsDesign = {
  /** Classes of a horizontal row of tabs. */
  list: string;
  /** Classes of each horizontal tab, with its hover, active and keyboard focus states. */
  trigger: string;
  /** Classes of each entry of the vertical section menu (`layout="rail"`), with its hover and active states. Keyboard focus stays the library's. */
  railTrigger: string;
};

// - The row's line is a background that belongs to the scrolled content (`bg-local`), so
//   it stays above a scrollbar that takes up space. The active line is an inset shadow,
//   so a row that scrolls does not cut it. The tab fills the row, so its line covers the row's.
// - The focus ring is an inset ring: Tailwind paints an inset shadow above an inset
//   ring, so the active line keeps its colour.
// - `max-md:flex-nowrap` is there because `LabelsPage` and `BoMFormContent` carry
//   `max-md:flex-wrap`, and a class only gives way to one with the same prefix.
export const lineTabsDesign: TabsDesign = {
  list: "flex w-full max-w-full flex-nowrap items-stretch justify-start gap-x-6 overflow-x-auto overflow-y-hidden bg-[linear-gradient(var(--border),var(--border))] bg-[length:100%_1px] bg-bottom bg-no-repeat bg-local [scrollbar-width:thin] max-md:flex-nowrap",
  trigger:
    "flex-none px-0 py-2 text-sm font-medium text-muted-foreground transition-colors outline-hidden hover:text-primary focus-visible:bg-muted focus-visible:inset-ring-1 focus-visible:inset-ring-ring data-active:text-primary data-active:inset-shadow-[0_-2px_0_var(--primary)]",
  railTrigger:
    "w-full justify-start border-s-2 border-transparent px-3 py-1 text-start text-sm leading-tight font-medium whitespace-normal text-muted-foreground transition-colors hover:text-primary data-active:border-primary data-active:text-primary",
};
