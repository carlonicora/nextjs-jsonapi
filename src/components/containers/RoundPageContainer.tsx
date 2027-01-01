"use client";

import {
  Button,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components";
import { partitionTabs, Tab } from "@/components/containers";
import { detailsFitsByDefault } from "@/components/containers/detailsFitsByDefault";
import { HEADER_ROW_MIN_H, RoundPageContainerTitle } from "@/components/containers/RoundPageContainerTitle";
import { useDetailsPanel } from "@/components/containers/useDetailsPanel";
import { Header, MobileNavigationBar } from "@/components/navigations";
import { MicroLabel } from "@/components/typography";
import {
  useHeaderChildren,
  useHeaderLeftContent,
  useHeaderLogo,
  useHeaderMobileChildren,
  useCurrentUserContextOptional,
  useMobileNavigationItems,
} from "@/contexts";
import { useTabsDesign } from "@/contexts/TabsDesignContext";
import { useUrlRewriter } from "@/hooks";
import { cn, useIsMobile } from "@/index";
import { useOptionalSidebar } from "@/shadcnui";
import { Action, ModuleWithPermissions } from "@/permissions";
import { XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Fragment, ReactNode, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

const DETAILS_COOKIE_NAME = "round_page_details_state";
const DETAILS_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

type RoundPageContainerProps = {
  module?: ModuleWithPermissions;
  id?: string;
  details?: ReactNode;
  tabs?: Tab[];
  children?: ReactNode;
  fullWidth?: boolean;
  forceHeader?: boolean;
  header?: ReactNode;
  /**
   * Section-navigation layout for `tabs`.
   * - `"tabs"` (default) — horizontal `TabsList` (desktop) / `Select` (mobile).
   *   Unchanged from prior behaviour; existing callers need no edits.
   * - `"rail"` — vertical 220px left rail grouped by each tab's `group`, with a
   *   `<md` grouped `Select` fallback. Mirrors the retired
   *   `PageContainerContentDetails` rail.
   */
  layout?: "tabs" | "rail";
  /**
   * Content pinned ABOVE the section list in `layout="rail"` — an entity's
   * portrait or cover art, which otherwise only exists inside the collapsible
   * `details` panel and therefore disappears on the page's default (collapsed)
   * state.
   *
   * The rail is the only column that is always on screen and never holds the
   * reading content, so a header here costs neither content width nor content
   * height. Rendered at the rail's own width (`md:w-56` minus its padding) from
   * `md` up, and — since the rail itself is hidden below `md` — above the
   * section `Select`, capped to the same width so a phone does not open on a
   * full-bleed image.
   *
   * Ignored by `layout="tabs"`, which has no rail.
   */
  railHeader?: ReactNode;
  /**
   * Fired with the new section value (`tabValue`) on every tab change. Lets a
   * parent mirror the rail's active section (e.g. to drive a breadcrumb) since
   * the rail writes the URL via history.replaceState, which does not re-render
   * ancestors.
   */
  onSectionChange?: (section: string) => void;
  /**
   * `data-testid` for the page shell. Applied to the outermost content wrapper
   * of BOTH return branches — the pre-hydration one and the main one — so an
   * e2e suite gating page-readiness on the testid can attach before hydration
   * completes rather than racing it.
   */
  testId?: string;
  /**
   * Initial state of the `details` panel before the persisted preference (the
   * `round_page_details_state` cookie) is read. Defaults to `false` — the panel
   * starts collapsed, which suits an informational aside.
   *
   * Pass `true` when `details` holds PRIMARY navigation rather than an aside
   * (e.g. the chat / conversation list), where a collapsed-by-default panel
   * would hide the page's main affordance behind a toggle. The stored
   * preference still wins in both directions once the user sets one.
   *
   * Requires the title bar to be rendered (`!fullWidth || forceHeader`) —
   * that is where the toggle lives, so a `fullWidth` caller passing `details`
   * without `forceHeader` leaves the panel unreachable.
   */
  defaultDetailsOpen?: boolean;
  /**
   * Heading for the `details` panel. Rendered as a fixed header above the
   * panel's scroll area, used as the name of the full-screen panel on phones
   * ("Details" without it), and woven into the toggle's tooltip — so the control
   * reads "Show conversations" rather than an unlabelled icon.
   *
   * Strongly recommended whenever `details` holds primary navigation: without
   * it the panel is an unlabelled column and the toggle is unguessable.
   */
  detailsTitle?: ReactNode;
  /**
   * Icon for the `details` toggle. Defaults to an info glyph, which suits an
   * informational aside. Pass a panel/list glyph when `details` holds primary
   * navigation — an "info" icon actively misdescribes a conversation list.
   */
  detailsIcon?: ReactNode;
  /** Paints the details panel on the recessed surface so cards inside it read as cards. Default "default" (unchanged). */
  detailsSurface?: "default" | "muted";
  /**
   * Which element scrolls the page.
   * - `"document"` (default) — the shell's height only FLOORS at the viewport
   *   and grows with its content, so the document itself is the scroller. That
   *   is what restores the iOS rubber-band, and with it pull-to-refresh, in an
   *   installed PWA.
   * - `"fixed"` — the pre-existing viewport-bound shell: the document cannot
   *   scroll and every overflow is owned by an inner pane. Required by pages
   *   whose content is itself viewport-bound — a map or canvas sized `h-full`,
   *   a kanban board on `100svh`, or any `fillHeight` tab — since those resolve
   *   to zero (or overflow the viewport) without a definite height above them.
   *
   * The mode is published as `data-scroll-mode` on `<html>` so an app's global
   * stylesheet can scope root-level rules (`overflow: hidden`,
   * `overscroll-behavior-y: none`) to fixed pages only. Applying those
   * unscoped is what suppressed the document scroll and the bounce everywhere.
   */
  scroll?: "document" | "fixed";
};

// The look without a design. With one, `TabsTrigger` uses the design's `railTrigger`.
//
// Rail trigger class: the rail is a LIST, not a column of buttons — the same
// treatment as the handbook reader's section rail (HandbookPageNavigator /
// HandbookPageToc): entries at `text-xs` on a `border-s-2` rule, and
// the active one marked by turning that rule and its label `primary` rather
// than by growing a filled box around it.
//
// Every override below is written in the SAME class group AND the same variant
// modifiers as the base `TabsTrigger` class it has to beat, because that is the
// only way tailwind-merge inside cn() drops the base one; a differently-scoped
// utility (`data-active:` against a `dark:data-active:` base) would survive as
// a second rule and win or lose on stylesheet order.
//
// The previous version targeted `data-[state=active]`, which these Base UI tabs
// never set — the active row was therefore still wearing the base
// `data-active:bg-background` box, which is the button look this replaces.
const railTriggerClass = cn(
  "flex h-auto w-full items-center justify-start px-3 py-1 text-start text-xs leading-tight whitespace-normal",
  // `border-0` first: the base sets a 1px box on all four sides, and only a
  // later border-width utility of the same group removes it. `border-s-2` then
  // draws the rail itself.
  "rounded-none border-0 border-s-2 border-transparent bg-transparent",
  "text-muted-foreground dark:text-muted-foreground transition-colors",
  "hover:bg-transparent hover:text-primary dark:hover:text-primary",
  "data-active:bg-transparent dark:data-active:bg-transparent",
  "data-active:border-primary dark:data-active:border-primary",
  "data-active:text-primary dark:data-active:text-primary",
  "data-active:font-medium data-active:shadow-none",
);

/** Stable value for the URL `?section=` and active-tab matching. */
const tabValue = (tab: Tab): string => tab.sectionKey ?? tab.key?.name ?? tab.label;

export function RoundPageContainer({
  module,
  id,
  details,
  tabs,
  children,
  fullWidth,
  forceHeader,
  header,
  layout = "tabs",
  railHeader,
  onSectionChange,
  testId,
  defaultDetailsOpen = false,
  detailsTitle,
  detailsIcon,
  detailsSurface = "default",
  scroll = "fixed",
}: RoundPageContainerProps) {
  const t = useTranslations();
  const headerChildren = useHeaderChildren();
  const headerLeftContent = useHeaderLeftContent();
  const headerLogo = useHeaderLogo();
  const headerMobileChildren = useHeaderMobileChildren();
  const [showDetails, setShowDetailsState] = useState(defaultDetailsOpen);
  // Phone-only open state for the details panel. It always starts closed and is
  // never written to the cookie: on a phone the panel is a full-screen overlay,
  // so a remembered "open" (set on desktop, where it is a side column) covered
  // the page on every visit — the assistant's Conversations panel did exactly that.
  const [showDetailsMobile, setShowDetailsMobile] = useState(false);
  const isMobile = useIsMobile();
  const detailsTitleId = useId();
  const {
    panelRef,
    closeRef,
    toggleRef,
    open: detailsOpen,
    onFocusCapture,
  } = useDetailsPanel({
    // Without `details` there is no panel, so the page behind it must be released.
    hasDetails: !!details,
    isMobile,
    openPhone: showDetailsMobile,
    openWide: showDetails,
    setOpenPhone: setShowDetailsMobile,
  });
  // The bottom bar's "Menu" slot opens the same drawer as the header's sidebar
  // toggle, so the header drops its toggle on a phone whenever the bar renders.
  const hasMobileNavigation = useMobileNavigationItems().length > 0;
  // The desktop shell drops its start padding only where a sidebar sits against it. A page
  // without one (the customer portal) keeps the padding on both sides.
  const hasSidebar = useOptionalSidebar() !== null;
  const [mounted, setMounted] = useState(false);
  // The page card; its inner width decides the details panel's default.
  const cardRef = useRef<HTMLDivElement>(null);

  // Runs once, on the first render after `mounted`: before that the container
  // renders its placeholder and the card (measured below) does not exist yet.
  useEffect(() => {
    if (!mounted) return;
    const match = document.cookie.split("; ").find((row) => row.startsWith(`${detailsCookieName}=`));
    const stored = match?.split("=")[1];
    // Apply the stored preference in BOTH directions. Previously this only ever
    // opened the panel, which was harmless while the initial state was always
    // `false` — but with `defaultDetailsOpen` a caller can start open, and a user
    // who explicitly collapsed the panel must stay collapsed on the next load.
    if (stored === "true") setShowDetailsState(true);
    else if (stored === "false") setShowDetailsState(false);
    // No stored choice yet: open when the page card fits the panel beside the
    // centred content column. The card is measured, so the left sidebar's real
    // state (open, minimised, absent) counts. Decided once, on load — resizing
    // does not move it.
    else if (
      !defaultDetailsOpen &&
      cardRef.current &&
      detailsFitsByDefault({
        cardInnerPx: cardRef.current.clientWidth,
        remPx: parseFloat(getComputedStyle(document.documentElement).fontSize) || 16,
        hasRail: layout === "rail" && !!shownTabs,
        hasCentredColumn: !fullWidth && (!activeFillHeight || activeConstrainWidth),
      })
    )
      setShowDetailsState(true);
  }, [mounted]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Publish the mode for the app stylesheet. Deliberately NO cleanup: on a
  // client navigation the next page's container mounts before this one
  // unmounts, so resetting the attribute here would stomp the incoming page's
  // mode. Only one container renders per page, so the last write always
  // describes the page on screen.
  useEffect(() => {
    document.documentElement.dataset.scrollMode = scroll;
  }, [scroll]);

  const isFixed = scroll === "fixed";

  // `scroll="fixed"` reproduces the previous classes exactly — that mode is the
  // old behaviour under a name. In document mode every clip and inner scroller
  // between the shell and the content is dropped so the document is the only
  // scroller; leaving a single `overflow-hidden` in that chain silently
  // truncates the page instead of letting it grow.
  //
  // `--app-banner-h` is the height of an app banner drawn above the header (a
  // demo bar, a credit warning). Unset, it is 0 and the height is unchanged; an
  // app that renders such a banner publishes its live height on <html>, or the
  // banner pushes the page past the viewport and the document scrolls it away.
  // `--app-footer-h` is the same for a panel fixed to the bottom of the viewport
  // (a drawer over the page): published while it is shown, it keeps the bottom
  // of a full-height page above the panel instead of under it.
  const shellHeight = isFixed
    ? `h-[calc(100svh-var(--app-header-h,3rem)-var(--app-banner-h,0px)-var(--app-footer-h,0px))]`
    : `min-h-[calc(100svh-var(--app-header-h,3rem)-var(--app-banner-h,0px)-var(--app-footer-h,0px))]`;
  // A page that grows with its content scrolls the document instead, so it gets the
  // panel's height as bottom margin: its last lines can scroll above the panel. A
  // full-height page already subtracts it from its height above, so it gets none.
  const footerSpace = isFixed ? `` : `mb-[var(--app-footer-h,0px)]`;
  const clip = isFixed ? `overflow-hidden` : ``;
  const scrollY = isFixed ? `overflow-y-auto` : ``;
  // The bar is an in-flow sibling of the content (see MobileNavigationBar's own
  // note). In document mode the column is taller than the viewport, so in-flow
  // means it only appears once the user reaches the very bottom — `sticky`
  // pins it to the viewport's bottom edge while keeping it in flow, so it still
  // settles under the card at the end of the page rather than floating over it.
  const mobileBarClass = isFixed ? `` : `sticky bottom-0 z-30`;

  // Scope the persisted preference PER MODULE. A single global cookie meant
  // collapsing an informational aside on one page silently collapsed a primary
  // navigation panel on another — so a page declaring `defaultDetailsOpen`
  // could still load collapsed because of an unrelated page's cookie.
  const detailsCookieName = module?.name ? `${DETAILS_COOKIE_NAME}_${module.name}` : DETAILS_COOKIE_NAME;

  const setShowDetails = useCallback(
    (value: boolean) => {
      setShowDetailsState(value);
      document.cookie = `${detailsCookieName}=${value}; path=/; max-age=${DETAILS_COOKIE_MAX_AGE}`;
    },
    [detailsCookieName],
  );

  const searchParams = useSearchParams();
  const section = searchParams.get("section");

  const rewriteUrl = useUrlRewriter();
  const userContext = useCurrentUserContextOptional();
  const tabsDesign = useTabsDesign();
  // A tab with modules (or a key naming a module) is shown only when the user holds its action (Read by
  // default). Without a current-user provider nothing is dropped.
  const shownTabs = useMemo(() => {
    if (!tabs) return undefined;
    const visible = userContext
      ? tabs.filter((tab) => {
          const modules = tab.modules ?? (tab.key?.moduleId ? [tab.key] : undefined);
          if (!modules) return true;
          return userContext.hasPermissionToModules({ modules, action: tab.action ?? Action.Read });
        })
      : tabs;
    return visible.length > 0 ? visible : undefined;
  }, [tabs, userContext]);

  const initialValue = tabs
    ? (section && tabs.find((i) => tabValue(i) === section) ? section : null) || tabValue(tabs[0])
    : undefined;

  const [activeTab, setActiveTab] = useState(initialValue);
  // The state may name a tab the user cannot see (dropped ?section=, dropped first tab): fall back to the
  // requested section if visible, else the first visible tab. Derived, not stored, so the real choice
  // comes back once the user is known.
  const resolvedTab = shownTabs?.some((t) => tabValue(t) === activeTab)
    ? activeTab
    : shownTabs
      ? section && shownTabs.some((t) => tabValue(t) === section)
        ? section
        : tabValue(shownTabs[0])
      : undefined;

  // Previous ?section, so Back to the bare URL (the section param disappears)
  // returns to the first tab instead of leaving the last one selected.
  const previousSection = useRef(section);
  useEffect(() => {
    if (shownTabs && section) {
      const tab = shownTabs.find((i) => tabValue(i) === section);
      if (tab) {
        setActiveTab(section);
      }
    } else if (shownTabs && !section && previousSection.current) {
      setActiveTab(tabValue(shownTabs[0]));
    }
    previousSection.current = section;
  }, [section, shownTabs]);

  const handleTabChange = useCallback(
    (key: string) => {
      setActiveTab(key);
      // Every other parameter of the URL (a period, a list's sort, a filter) is kept; only section changes.
      if (module && id) {
        rewriteUrl({ page: module, id: id, additionalParameters: { section: key }, merge: true });
      } else {
        // No backing entity (e.g. the settings hub): still reflect the active
        // section in the URL by rewriting ?section= against the current path.
        // Push, not replace: a hub's sections are separate places, so Back returns
        // to the previous section.
        rewriteUrl({
          page: window.location.pathname,
          additionalParameters: { section: key },
          merge: true,
          mode: "push",
        });
      }
      onSectionChange?.(key);
    },
    [module, id, rewriteUrl, onSectionChange],
  );

  const activeTabDefinition = shownTabs?.find((t) => tabValue(t) === resolvedTab);
  const activeFillHeight = activeTabDefinition?.fillHeight === true;
  const activeConstrainWidth = activeTabDefinition?.constrainWidth === true;

  // Rail partition — only consumed by `layout="rail"` but cheap to compute.
  const { ungrouped, groups } = useMemo(() => partitionTabs(shownTabs ?? []), [shownTabs]);

  const tabItems = useMemo(
    () => Object.fromEntries((shownTabs ?? []).map((tab) => [tabValue(tab), tab.contentLabel ?? tab.label])),
    [shownTabs],
  );

  const isReady = mounted;

  // Phone, viewport-bound shell: the whole card becomes the single scroller, so
  // the title row, command row, artwork and section picker scroll away with the
  // content instead of staying pinned and leaving the content less than half the
  // screen. That covers ordinary tabs AND document tabs (fill-height + constrained
  // width: the entity's own editor, which then grows with its text). Only bare
  // fill-height tabs (graph, map, recordings) and full-width pages (lists, canvas,
  // run) keep the inner scroller, since they need a definite height. Desktop is
  // untouched.
  const activeDocumentTab = activeFillHeight && activeConstrainWidth;
  const mobileFlow = isMobile && isFixed && (!activeFillHeight || activeDocumentTab) && !fullWidth;
  const innerClip = mobileFlow ? `` : clip;
  const innerScrollY = mobileFlow ? `` : scrollY;
  // A single section needs no picker.
  const showMobileSectionPicker = (shownTabs?.length ?? 0) > 1;

  if (!isReady) {
    return (
      <>
        <Header
          leftContent={headerLeftContent}
          logo={headerLogo}
          mobileChildren={headerMobileChildren}
          hideSidebarTriggerOnMobile={hasMobileNavigation}
          className="bg-sidebar border-0"
        >
          {headerChildren}
        </Header>
        {/* `main`, not `div`: this is the page's content landmark. PageContainer used to
            supply it, and the migration to RoundPageContainer dropped it, leaving every
            authenticated page with no "skip to main content" target. `main` is block-level
            like `div`, so the flex classes below behave identically and nothing shifts.
            data-testid stays here so the e2e pre-hydration attach is unaffected. */}
        <main
          data-testid={testId}
          className={cn(
            "flex w-full flex-col",
            shellHeight,
            footerSpace,
            // Deliberately NO bottom safe-area inset, here or in
            // MobileNavigationBar. iOS still reports 34px of bottom inset
            // (measured in an installed PWA), but nothing is drawn in that strip
            // on current devices, so reserving it only opens a band of empty
            // background under the bar. Inside the bar it made a 42px icon row
            // render 78px tall; below the bar it became a visible gap. The
            // swipe-up gesture region is unaffected either way — it is a gesture
            // area, not painted chrome.
            isMobile ? "gap-1 p-1 pt-0" : cn("p-2 pt-0", hasSidebar && "ps-0"),
          )}
        >
          {/* `min-h-0 flex-1`, NOT `h-full`: the bar below is an in-flow sibling in
              this fixed-height flex column. `h-full` would resolve to 100% of the
              wrapper, leaving no room and pushing the bar below the fold (visible
              only after scrolling to the end of the page). */}
          <div className={cn("bg-background flex min-h-0 w-full flex-1", isMobile ? "" : "rounded-lg border p-0")}>
            <div className="flex w-full flex-col" />
          </div>
          <MobileNavigationBar className={mobileBarClass} />
        </main>
      </>
    );
  }

  return (
    <>
      <Header
        leftContent={headerLeftContent}
        logo={headerLogo}
        mobileChildren={headerMobileChildren}
        hideSidebarTriggerOnMobile={hasMobileNavigation}
        className="bg-sidebar border-0"
      >
        {headerChildren}
      </Header>
      {/* svh, NOT dvh: iOS leaves dvh stale-short after the software keyboard
          closes (standalone PWAs especially), which opens a dead band under
          the bottom bar. svh is constant — the fully visible area in
          standalone, the chrome-visible area in Safari — so the bar can never
          end up above OR below the fold. */}
      <main
        data-testid={testId}
        className={cn(
          `flex w-full flex-col`,
          shellHeight,
          footerSpace,
          // Deliberately NO bottom safe-area inset, here or in
          // MobileNavigationBar. iOS still reports 34px of bottom inset
          // (measured in an installed PWA), but nothing is drawn in that strip
          // on current devices, so reserving it only opens a band of empty
          // background under the bar. Inside the bar it made a 42px icon row
          // render 78px tall; below the bar it became a visible gap. The
          // swipe-up gesture region is unaffected either way — it is a gesture
          // area, not painted chrome.
          isMobile ? "gap-1 p-1 pt-0" : cn("p-2 pt-0", hasSidebar && "ps-0"),
        )}
      >
        {/* `min-h-0 flex-1`, NOT `h-full`: MobileNavigationBar below is an in-flow
            sibling in this fixed-height flex column. `h-full` resolves to 100% of
            the wrapper, leaving the bar no room and pushing it below the fold —
            it then appears only after scrolling to the very end of the page. */}
        <div ref={cardRef} className="bg-background flex min-h-0 w-full flex-1 rounded-lg border p-0">
          {/* pb-16 under mobileFlow: room for the floating Help button, which
              otherwise sits over the last lines of the page.
              min-w-0 with a tabs design: a wide row of tabs scrolls in its own box
              instead of pushing the details panel off the page. */}
          <div
            className={cn(
              "flex w-full flex-col",
              mobileFlow && "min-h-0 overflow-y-auto pb-16",
              tabsDesign && "min-w-0",
            )}
          >
            {(!fullWidth || forceHeader) && (
              <RoundPageContainerTitle
                module={module}
                details={details}
                detailsTitle={detailsTitle}
                detailsIcon={detailsIcon}
                detailsToggleRef={toggleRef}
                showDetails={detailsOpen}
                setShowDetails={isMobile ? setShowDetailsMobile : setShowDetails}
                fullWidth={fullWidth}
              />
            )}
            <div className={cn(`flex w-full`, isFixed && !mobileFlow && `h-full`, innerClip)}>
              {layout === "rail" && shownTabs ? (
                // Rail layout: the vertical-tab navigation is a flush-left
                // sidebar of the card and the content fills the full remaining
                // width (like `fullWidth`) — NOT the centred max-w-6xl column.
                <Tabs
                  value={resolvedTab}
                  onValueChange={handleTabChange}
                  // Horizontal orientation (NOT vertical): shadcn Tabs style their
                  // list/triggers off the ancestor `group/tabs` data-orientation, so a
                  // vertical rail leaks `flex-col` etc. into any nested horizontal
                  // sub-tabs in the content (stacking them into a broken column). The
                  // flush-left rail is produced purely by the explicit flex classes on
                  // the <aside>/<TabsList> below, so orientation is free to be
                  // horizontal here. `data-[orientation=horizontal]:flex-row` overrides
                  // the shadcn root's default `data-[orientation=horizontal]:flex-col`
                  // to keep the rail and content side by side.
                  orientation="horizontal"
                  className={cn(
                    `flex min-w-0 grow data-[orientation=horizontal]:flex-row`,
                    isFixed && !mobileFlow && `h-full`,
                    innerClip,
                  )}
                >
                  {/* Flush-left section rail — md and up */}
                  <aside
                    data-testid="round-page-rail"
                    data-help="page.rail"
                    className={cn(
                      `hidden shrink-0 border-e p-4 md:flex md:w-56 md:flex-col`,
                      isFixed && `md:overflow-y-auto`,
                    )}
                  >
                    {/* The rail header owns its own bottom spacing (the entity artwork preview
                        carries one), so this wrapper adds none. */}
                    {railHeader && <div>{railHeader}</div>}
                    {/* `w-full` is load-bearing: TabsList's base variant carries
                        `w-fit`, which shrinks the rail list to its widest label.
                        The active section's background and border then hug the
                        text instead of spanning the rail, so a short label like
                        "My Profile" renders as a button rather than a selected
                        row — visible only in dark mode, where those defaults
                        actually have contrast. Apps with long section labels
                        happen to look correct under `w-fit` purely by accident
                        of label length. */}
                    <TabsList rail className="flex h-auto w-full flex-col items-stretch gap-0.5 bg-transparent p-0">
                      {ungrouped.map((tab) => (
                        <TabsTrigger
                          key={tabValue(tab)}
                          value={tabValue(tab)}
                          className={tabsDesign ? undefined : railTriggerClass}
                        >
                          {tab.contentLabel ?? tab.label}
                        </TabsTrigger>
                      ))}
                      {groups.map((group) => (
                        <Fragment key={group.label}>
                          <MicroLabel as="span" role="presentation" className="block px-3 pt-3 pb-1">
                            {group.label}
                          </MicroLabel>
                          {group.items.map((tab) => (
                            <TabsTrigger
                              key={tabValue(tab)}
                              value={tabValue(tab)}
                              className={tabsDesign ? undefined : railTriggerClass}
                            >
                              {tab.contentLabel ?? tab.label}
                            </TabsTrigger>
                          ))}
                        </Fragment>
                      ))}
                    </TabsList>
                  </aside>

                  {/* Content — full width, fills the remaining space */}
                  <div className={cn(`flex min-w-0 grow flex-col`, innerClip)}>
                    {/* The rail is hidden below md, so its header would vanish with
                        it — render it above the section Select instead, capped to
                        the rail's width so a phone does not open on a full-bleed
                        image. */}
                    {railHeader && <div className="mx-auto w-full max-w-24 px-2 pt-2 md:hidden">{railHeader}</div>}
                    {/* Section Select — below md, and only when there is a choice to make */}
                    <div
                      data-testid="round-page-rail-select"
                      className={cn("p-2 md:hidden", !showMobileSectionPicker && "hidden")}
                    >
                      <Select
                        items={tabItems}
                        value={resolvedTab}
                        onValueChange={(value) => {
                          if (value) handleTabChange(value);
                        }}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ungrouped.map((tab) => (
                            <SelectItem key={tabValue(tab)} value={tabValue(tab)}>
                              {tab.contentLabel ?? tab.label}
                            </SelectItem>
                          ))}
                          {groups.map((group) => (
                            <SelectGroup key={group.label}>
                              <SelectLabel>{group.label}</SelectLabel>
                              {group.items.map((tab) => (
                                <SelectItem key={tabValue(tab)} value={tabValue(tab)}>
                                  {tab.contentLabel ?? tab.label}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div
                      className={cn(
                        `min-w-0 grow`,
                        activeFillHeight ? cn(`flex flex-col`, innerClip) : cn(innerScrollY, `p-4`),
                      )}
                    >
                      {/* Centre and constrain rail content (like the non-rail
                          layout). Fill-height tabs are full-bleed — a canvas, a
                          map or a two-pane browser wants the width — unless the
                          tab asks for the reading column with `constrainWidth`. */}
                      <div
                        className={cn(
                          activeFillHeight ? `flex min-h-0 w-full flex-1 flex-col` : `mx-auto w-full max-w-6xl`,
                          activeFillHeight && activeConstrainWidth && `mx-auto max-w-6xl`,
                        )}
                      >
                        {header}
                        {shownTabs.map((tab) => (
                          <TabsContent
                            key={tabValue(tab)}
                            value={tabValue(tab)}
                            className={tab.fillHeight ? `flex min-h-0 w-full flex-1 flex-col` : ``}
                          >
                            {tab.content}
                          </TabsContent>
                        ))}
                        {children && <div className="flex">{children}</div>}
                      </div>
                    </div>
                  </div>
                </Tabs>
              ) : (
                <div
                  className={cn(
                    // min-w-0 on phones: a wide table scrolls in its own box instead of stretching the page.
                    `grow max-md:min-w-0`,
                    // With a tabs design a wide row of tabs does the same, at every width.
                    tabsDesign && `min-w-0`,
                    isMobile ? `p-2` : `p-4`,
                    activeFillHeight ? cn(`flex flex-col`, innerClip) : innerScrollY,
                    fullWidth && `p-0`,
                  )}
                >
                  <div
                    className={cn(
                      `mx-auto max-w-6xl space-y-8`,
                      activeFillHeight && `flex w-full flex-1 min-h-0 flex-col space-y-0`,
                      // Full width is edge to edge: the header, the tabs row and the content own their padding.
                      fullWidth && `max-w-full w-full p-0 h-full space-y-0`,
                    )}
                  >
                    {header}
                    {shownTabs ? (
                      <>
                        <Tabs
                          value={resolvedTab}
                          className={cn(`w-full`, activeFillHeight && `flex flex-1 min-h-0 flex-col`)}
                          onValueChange={handleTabChange}
                        >
                          {isMobile ? (
                            <div className={cn("p-0", !showMobileSectionPicker && "hidden")}>
                              <Select
                                items={tabItems}
                                value={resolvedTab}
                                onValueChange={(value) => {
                                  if (value) handleTabChange(value);
                                }}
                              >
                                <SelectTrigger className="w-full">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {shownTabs.map((tab) => (
                                    <SelectItem key={tabValue(tab)} value={tabValue(tab)}>
                                      {tab.contentLabel ?? tab.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          ) : (
                            <div className="p-4">
                              <TabsList data-help="page.tabs">
                                {shownTabs.map((tab) => (
                                  <TabsTrigger key={tabValue(tab)} value={tabValue(tab)} className="px-4">
                                    {tab.contentLabel ?? tab.label}
                                  </TabsTrigger>
                                ))}
                              </TabsList>
                            </div>
                          )}
                          <div
                            className={cn(
                              `flex w-full `,
                              isMobile ? `` : `px-4`,
                              activeFillHeight ? `flex-1 min-h-0` : innerScrollY,
                            )}
                          >
                            {shownTabs.map((tab) => (
                              <TabsContent
                                key={tabValue(tab)}
                                value={tabValue(tab)}
                                className={cn(
                                  `min-w-0`,
                                  tab.fillHeight ? `flex flex-1 min-h-0 w-full flex-col` : `pb-20`,
                                )}
                              >
                                {tab.content}
                              </TabsContent>
                            ))}
                          </div>
                        </Tabs>
                        {children && (
                          <div className={cn(`flex [&>*]:min-w-0`, isMobile ? `px-2` : `px-4`)}>{children}</div>
                        )}
                      </>
                    ) : (
                      children
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
          {details && (
            // One element at every width: a side column from 768 px, a full-screen
            // panel over the page below it. A form opened from the content lives in
            // it, so swapping elements would close the form and drop its text. Not a
            // Sheet: its portal comes and goes, and forms would nest in a dialog.
            <div
              ref={panelRef}
              data-slot="details-panel"
              tabIndex={-1}
              inert={!detailsOpen}
              onFocusCapture={onFocusCapture}
              role={isMobile && detailsOpen ? "dialog" : undefined}
              aria-modal={isMobile && detailsOpen ? true : undefined}
              aria-labelledby={isMobile && detailsOpen ? detailsTitleId : undefined}
              className={cn(
                // `flex-col` + a separate scroll body below: the header must stay
                // put while the panel content scrolls. Scrolling on this element
                // (as it did before) would carry the header away with the content.
                //
                // `relative` is load-bearing: the panel content mounts Base UI
                // dialog headers marked `sr-only`, which are `position: absolute`
                // with no offsets. Without a positioned ancestor their containing
                // block is the initial containing block, so when the panel is
                // collapsed (`w-0`) their static position lands a few px past the
                // viewport's right edge and adds to the DOCUMENT's scroll area —
                // `overflow-hidden` here cannot clip them, because it only clips
                // descendants whose containing block is inside this element. That
                // produced a page-wide horizontal scrollbar, which in turn stole
                // 15px of height and made every `100vh`/`100svh` box overflow
                // vertically too. Making this the containing block lets
                // `overflow-hidden` clip them again. On phones `fixed` does the same.
                "flex h-full shrink-0 flex-col overflow-hidden outline-none",
                "md:relative md:transition-all md:duration-300 md:ease-in-out",
                "max-md:bg-background max-md:fixed max-md:inset-0 max-md:z-50 max-md:text-xs/relaxed max-md:pt-[env(safe-area-inset-top)]",
                showDetails ? "md:w-96 md:border-s md:opacity-100" : "md:ms-0 md:w-0 md:border-s-0 md:opacity-0",
                showDetailsMobile ? "max-md:w-full" : "max-md:hidden",
              )}
            >
              {(detailsTitle || isMobile) && (
                // Mirrors RoundPageContainerTitle's structure exactly — border on an
                // OUTER wrapper, height floor on the INNER row. Putting the border
                // inside the measured row instead leaves this header 1px short of
                // the page title bar, since `box-sizing: border-box` absorbs it.
                <div className="shrink-0 border-b max-md:border-b-0">
                  <div className={cn("flex items-center p-4 max-md:ps-6 max-md:pe-[52px]", HEADER_ROW_MIN_H)}>
                    <h2
                      id={detailsTitleId}
                      className="text-[color:var(--title-color,var(--primary))] truncate text-sm font-semibold"
                    >
                      {detailsTitle ?? t("ui.labels.details")}
                    </h2>
                  </div>
                </div>
              )}
              {/* Hidden by CSS, never removed: a crossing reads whether it held the focus. */}
              <Button
                ref={closeRef}
                variant="ghost"
                size="icon-sm"
                aria-label={t("ui.labels.close")}
                className="absolute end-2 top-[calc(0.5rem+env(safe-area-inset-top))] md:hidden"
                onClick={() => setShowDetailsMobile(false)}
              >
                <XIcon />
              </Button>
              <div
                data-slot="details-body"
                className={cn(
                  "min-h-0 flex-1 overflow-y-auto overscroll-contain",
                  detailsSurface === "muted" ? "bg-muted dark:bg-background p-3" : "p-4 max-md:p-6 max-md:pt-0",
                )}
              >
                {details}
              </div>
            </div>
          )}
        </div>
        <MobileNavigationBar className={mobileBarClass} />
      </main>
    </>
  );
}
