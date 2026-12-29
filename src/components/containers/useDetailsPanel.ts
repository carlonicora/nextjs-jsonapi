"use client";

import { type FocusEventHandler, type RefObject, useCallback, useEffect, useLayoutEffect, useRef } from "react";

/**
 * Never made inert: nothing to reach in them, or they must keep speaking while the panel is open.
 * Next announces a page change from a live region in the shadow root of its own element. A closed picker leaves its
 * container behind and uses it again: the panel's own pickers would open there and not answer.
 */
const KEEP_REACHABLE = "script, style, next-route-announcer, [aria-live], [data-sonner-toaster], [data-base-ui-portal]";
/** An open picker or menu: it takes the Escape key for itself. */
const OPEN_PICKER = '[role="combobox"][aria-expanded="true"], [aria-haspopup][aria-expanded="true"]';
/** What a form, confirmation, menu or picker drawn in a portal looks like. */
const LAYER = "[role=dialog], [role=alertdialog], [role=menu], [role=listbox]";

type UseDetailsPanelArgs = {
  /** Whether the page has a details panel at all. */
  hasDetails: boolean;
  isMobile: boolean;
  openPhone: boolean;
  openWide: boolean;
  setOpenPhone: (open: boolean) => void;
};

/** Whether a form, confirmation, menu or picker is open outside `panel`. A closed picker stays in the page, hidden. */
function isLayerOpen(panel: HTMLElement | null): boolean {
  return [...document.querySelectorAll(LAYER)].some((layer) => !panel?.contains(layer) && !layer.closest("[hidden]"));
}

/** Makes everything outside `panel` inert, and returns the function that undoes it. */
function makeRestInert(panel: HTMLElement): () => void {
  const changed: Element[] = [];
  for (let node: HTMLElement = panel; node !== document.body && node.parentElement; node = node.parentElement) {
    for (const sibling of node.parentElement.children) {
      if (sibling === node || sibling.hasAttribute("inert") || sibling.matches(KEEP_REACHABLE)) continue;
      sibling.setAttribute("inert", "");
      changed.push(sibling);
    }
  }
  return () => changed.forEach((element) => element.removeAttribute("inert"));
}

/**
 * Focus, Escape and reachability of the details panel, which is one element at
 * every width: a side column from 768 px, a full-screen dialog below it.
 */
export function useDetailsPanel({ hasDetails, isMobile, openPhone, openWide, setOpenPhone }: UseDetailsPanelArgs): {
  panelRef: RefObject<HTMLDivElement | null>;
  closeRef: RefObject<HTMLButtonElement | null>;
  toggleRef: RefObject<HTMLButtonElement | null>;
  /** The open state of the current width. */
  open: boolean;
  /** For the panel element: tells which layer holds the focus. */
  onFocusCapture: FocusEventHandler<HTMLDivElement>;
} {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const open = isMobile ? openPhone : openWide;
  const phoneOpen = isMobile && openPhone;

  // True while the focus is in a layer: a form, menu, picker or confirmation the
  // panel's content draws in a portal, so outside the panel in the document.
  const layerFocus = useRef(false);
  const layerObserver = useRef<MutationObserver | null>(null);
  // The element of the panel the browser took the focus from because the CSS had just hidden it:
  // that can happen before React hears of the crossing, and then the focus is on the body.
  const hiddenFocus = useRef<HTMLElement | null>(null);
  const previous = useRef({ isMobile, open });

  // On `window`, not `document`: the app hydrates the whole document, so React's
  // own listener sits on `document` and was added first. The reset has to run
  // before React calls `onFocusCapture`.
  useEffect(() => {
    const reset = () => {
      layerFocus.current = false;
      hiddenFocus.current = null;
    };
    const onFocusOut = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (!panelRef.current?.contains(target)) return;
      hiddenFocus.current = target.getClientRects().length === 0 ? target : null;
    };
    window.addEventListener("focusin", reset, true);
    window.addEventListener("focusout", onFocusOut, true);
    return () => {
      window.removeEventListener("focusin", reset, true);
      window.removeEventListener("focusout", onFocusOut, true);
    };
  }, []);

  // React also calls this for the panel's portalled children.
  const onFocusCapture = useCallback<FocusEventHandler<HTMLDivElement>>((event) => {
    layerFocus.current = !panelRef.current?.contains(event.target);
  }, []);

  // The full-screen panel only ever appears because someone pressed the toggle.
  useLayoutEffect(() => {
    if ((!isMobile || !hasDetails) && openPhone) setOpenPhone(false);
  }, [isMobile, hasDetails]);
  // Next keeps a page it navigated away from, hidden, with its state: without this the browser's Back
  // would bring the full-screen panel back. Hiding runs the cleanup, as unmounting does.
  useEffect(() => () => setOpenPhone(false), []);

  useLayoutEffect(() => {
    const crossed = previous.current.isMobile !== isMobile;
    if (!crossed && previous.current.open === open) return;
    previous.current = { isMobile, open };

    const dropped = hiddenFocus.current;
    hiddenFocus.current = null;
    const isDropped = crossed && document.activeElement === document.body && !!dropped?.isConnected;
    const active = isDropped ? dropped : document.activeElement;
    const panel = panelRef.current;
    const hidden = !open && !!panel?.contains(active);
    const onHiddenCloseButton = !isMobile && !!active && active === closeRef.current;
    // Phones only: on wider screens the stored choice may close the panel on
    // load, and that must not take the focus.
    const lost = isMobile && !open && !crossed && active === document.body;
    if (hidden || onHiddenCloseButton || lost) toggleRef.current?.focus();

    if (open) {
      layerObserver.current?.disconnect();
      layerObserver.current = null;
      return;
    }
    // The focus can have been in a layer that is gone by now: then there is nothing to wait for.
    if (!crossed || !layerFocus.current || !isLayerOpen(panel)) return;

    // The crossing hid the panel under an open layer. When that closes, the
    // button that opened it cannot take the focus back, so the toggle does.
    layerObserver.current?.disconnect();
    const observer = new MutationObserver(() => {
      if (isLayerOpen(panelRef.current)) return;
      // The layer is gone, so the watch ends, wherever the focus went.
      observer.disconnect();
      const current = document.activeElement;
      const onHidden = panelRef.current?.contains(current) || !!current?.closest("[hidden]");
      if (current === document.body || onHidden) toggleRef.current?.focus();
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["hidden"],
    });
    layerObserver.current = observer;
  }, [isMobile, open]);

  useEffect(() => () => layerObserver.current?.disconnect(), []);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!phoneOpen || !panel) return;
    const restore = makeRestInert(panel);
    // An inert page still scrolls when the document itself is what scrolls.
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    panel.focus();
    // Native, not `onKeyDown`: React would also report the keys pressed in a form
    // or menu the panel's content draws in a portal, and Escape there is theirs.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (event.target instanceof Element && event.target.closest(OPEN_PICKER)) return;
      setOpenPhone(false);
    };
    // The focused control can go away and leave the focus on nothing: then the key lands on <body>.
    const onBodyKeyDown = (event: KeyboardEvent) => {
      if (event.target === document.body && !isLayerOpen(panel)) onKeyDown(event);
    };
    panel.addEventListener("keydown", onKeyDown);
    document.addEventListener("keydown", onBodyKeyDown);
    return () => {
      panel.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keydown", onBodyKeyDown);
      root.style.overflow = overflow;
      restore();
    };
  }, [phoneOpen]);

  return { panelRef, closeRef, toggleRef, open, onFocusCapture };
}
