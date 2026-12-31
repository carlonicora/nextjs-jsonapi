"use client";

import { useTranslations } from "next-intl";
import { useMobileNavigationItems, type MobileNavigationItem } from "../../contexts/MobileNavigationContext";
import { useI18nPathname } from "../../i18n";
import { Link } from "../../shadcnui";
import { cn } from "../../utils/cn";
import { useIsMobile } from "../../utils/use-mobile";

/**
 * Active only for navigational slots.
 *
 * Exact-or-prefix, NOT a bare `startsWith`: the prefix arm keeps a detail route
 * (/accounts/123) highlighting its section (/accounts).
 *
 * "/" is special-cased to EXACT match. Without that, its prefix arm degenerates
 * to `pathname.startsWith("/")`, which is true for every route, and the Home
 * slot highlights everywhere. This is pinned by a unit test in Task C.
 */
function isActiveHref(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

const slotClass = cn(
  // min-h-12/min-w-12 = 48px touch target (Material/HIG guidance).
  "relative flex min-h-12 min-w-12 flex-1 items-center justify-center",
  "transition-colors",
);

function SlotContent({ item }: { item: MobileNavigationItem }) {
  if (item.render) return <>{item.render}</>;
  const Icon = item.icon;
  return Icon ? <Icon className="size-6" /> : null;
}

/**
 * The mobile bottom navigation bar.
 *
 * Renders nothing on desktop, and nothing when the application supplied no
 * items — so page containers can render it unconditionally.
 *
 * Rendered as an in-flow flex sibling of the page content (NOT position:fixed),
 * so the content column shrinks to fit and can never be hidden behind the bar.
 *
 * `className` exists for the one thing that in-flow placement cannot cover: a
 * document-scrolled shell (RoundPageContainer's `scroll="document"`), where the
 * column is taller than the viewport and an in-flow bar is only reachable at
 * the very bottom of the page. That caller passes `sticky bottom-0`, which pins
 * the bar without taking it out of flow — so the guarantee above still holds at
 * the end of the page.
 */
export function MobileNavigationBar({ className }: { className?: string } = {}) {
  const t = useTranslations();
  const items = useMobileNavigationItems();
  const isMobile = useIsMobile();
  const pathname = useI18nPathname();

  if (!isMobile || items.length === 0) return null;

  // A detached surface sitting BELOW the page card with a gap, so it carries a
  // rounded border rather than a `border-t`, which would read as if the bar were
  // welded to the card's bottom edge. `bg-sidebar` deliberately matches the
  // Header's own background so the two chrome edges of the viewport agree.
  //
  // Deliberately NO bottom safe-area padding here, and none on the page shell
  // either. iOS reports a 34px bottom inset but paints nothing in that strip on
  // current devices, so honouring it only produced dead space — 78px of bar for
  // a 42px icon row when held inside this border, and an empty band under the
  // bar when held by the shell instead.
  return (
    <nav
      aria-label={t("ui.labels.primary_navigation")}
      data-testid="mobile-navigation-bar"
      data-help="shell.mobile-nav"
      className={cn("bg-sidebar flex w-full shrink-0 flex-row items-stretch rounded-lg border", className)}
    >
      {items.map((item) => {
        const active = item.href ? isActiveHref(pathname, item.href) : false;
        const tone = active ? "text-primary" : "text-muted-foreground";

        const body = (
          <>
            {active && <span aria-hidden className="bg-primary absolute inset-x-0 top-0 h-0.5" />}
            <SlotContent item={item} />
          </>
        );

        // A slot with neither href nor onClick is self-contained: its `render`
        // brings its own control (e.g. an avatar that opens a user menu), so it
        // is not wrapped in a Link/button — that would nest one interactive
        // element inside another.
        if (!item.href && !item.onClick) {
          return (
            <div key={item.key} data-testid={`mobile-nav-${item.key}`} className={cn(slotClass, tone)}>
              <SlotContent item={item} />
            </div>
          );
        }

        return item.href ? (
          <Link
            key={item.key}
            href={item.href}
            aria-label={item.label}
            aria-current={active ? "page" : undefined}
            data-testid={`mobile-nav-${item.key}`}
            className={cn(slotClass, tone)}
          >
            {body}
          </Link>
        ) : (
          <button
            key={item.key}
            type="button"
            onClick={item.onClick}
            aria-label={item.label}
            data-testid={`mobile-nav-${item.key}`}
            className={cn(slotClass, tone)}
          >
            {body}
          </button>
        );
      })}
    </nav>
  );
}
