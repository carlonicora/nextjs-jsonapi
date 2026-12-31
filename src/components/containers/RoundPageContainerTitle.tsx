"use client";

import { Button, Tooltip, TooltipContent, TooltipTrigger } from "@/components";
import { ActionBarProvider, useSharedContext } from "@/contexts";
import { ModuleWithPermissions } from "@/permissions";
import { cn, useIsMobile } from "@/utils";
import { InfoIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { ReactNode, Ref } from "react";

/**
 * Shared height floor for the card's top row. Applied BOTH here and to the
 * `details` panel header in RoundPageContainer, so the two line up across the
 * card's top edge. Expressed in px on purpose: the app scales its root
 * font-size (14px), so a rem value would drift between the two rows.
 */
export const HEADER_ROW_MIN_H = "min-h-[53px]";

type RoundPageContainerTitleProps = {
  module?: ModuleWithPermissions;
  details?: ReactNode;
  /** Names what the toggle reveals, so the control is not an unlabelled icon. */
  detailsTitle?: ReactNode;
  /** Overrides the default info glyph — see `RoundPageContainer.detailsIcon`. */
  detailsIcon?: ReactNode;
  /** The toggle's button, so the details panel can hand the focus back to it. */
  detailsToggleRef?: Ref<HTMLButtonElement>;
  showDetails: boolean;
  setShowDetails: (show: boolean) => void;
  fullWidth?: boolean;
};

export function RoundPageContainerTitle({
  module,
  details,
  detailsTitle,
  detailsIcon,
  detailsToggleRef,
  showDetails,
  setShowDetails,
}: RoundPageContainerTitleProps) {
  const t = useTranslations();
  const { title } = useSharedContext();
  const isMobile = useIsMobile();

  // A Tooltip on the toggle stays stuck on screen after a tap, so it is off on a
  // phone. The aria-label carries the same text the tooltip shows, since the
  // icon alone does not name the control.
  const toggleVerb = showDetails ? t("ui.labels.hide") : t("ui.labels.show");
  const detailsLabel = `${toggleVerb} ${typeof detailsTitle === "string" ? detailsTitle : t("ui.labels.details_fallback")}`;
  const detailsToggle = details ? (
    <Tooltip disabled={isMobile}>
      {/* render prop, not a Button nested inside the trigger: the trigger
          renders its own <button>, and a button inside a button is invalid. */}
      <TooltipTrigger
        ref={detailsToggleRef}
        render={
          <Button
            data-help="page.details"
            variant={showDetails ? `ghost` : `default`}
            onClick={() => setShowDetails(!showDetails)}
            aria-label={detailsLabel}
            className="shrink-0 cursor-pointer"
          />
        }
      >
        {detailsIcon ?? <InfoIcon />}
      </TooltipTrigger>
      <TooltipContent>
        {toggleVerb} {detailsTitle ?? t("ui.labels.details_fallback")}
      </TooltipContent>
    </Tooltip>
  ) : null;

  return (
    <div className="flex w-full flex-col border-b">
      {/* One tree at every width, restyled by classes: a form opened from these
          controls lives in them, so a second tree would close it and drop its
          text when the width crosses 768 px.
          Phone: "type · name" on one truncated line with the details toggle
          beside it; the page controls drop to their own wrapping line below,
          so they can never push the page wider than the screen. */}
      <div
        className={cn(
          "w-full items-center gap-x-2 p-4 max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-y-2 md:flex md:justify-between",
          HEADER_ROW_MIN_H,
        )}
      >
        <div className="flex w-full max-md:min-w-0 max-md:items-center max-md:gap-x-2 md:gap-x-4">
          <div className="text-muted-foreground flex items-center gap-x-2 font-light max-md:min-w-0 max-md:text-base md:text-lg md:whitespace-nowrap">
            {title.titleActions}
            {module && module.icon ? (
              <module.icon className="text-primary h-5 w-5 shrink-0 md:h-6 md:w-6" />
            ) : (
              title.icon
            )}
            {/* On a phone the heading below starts with the type. */}
            {isMobile && title.element ? null : <span className="max-md:truncate">{title.type}</span>}
          </div>
          <div className="flex min-w-0 items-center gap-x-2 max-md:flex-1 md:w-full md:gap-x-3">
            {title.element && (
              <h1
                className={
                  isMobile
                    ? "text-muted-foreground truncate text-base font-light"
                    : cn("text-primary text-xl font-semibold", !title.elementSuffix && "w-full")
                }
              >
                {isMobile ? (
                  <>
                    {title.type}
                    <span aria-hidden> · </span>
                    <span className="text-primary font-semibold">{title.element}</span>
                  </>
                ) : (
                  title.element
                )}
              </h1>
            )}
            {title.element && title.elementSuffix}
          </div>
        </div>
        <div className="flex items-center gap-2 empty:hidden max-md:order-last max-md:col-span-2 max-md:min-w-0 max-md:flex-wrap max-md:justify-end md:shrink-0">
          {title.functions}
        </div>
        {detailsToggle}
      </div>
      {title.actionBar && (
        <div
          data-testid="round-page-action-bar"
          data-help="page.action-bar"
          className="flex w-full flex-wrap items-center gap-x-2 gap-y-2 border-t px-4 py-2 empty:hidden"
        >
          {/* The bar is the page's command row, so the commands inside it label
              themselves ("Edit", "Delete") instead of rendering the bare glyph
              they use in a table row. See ActionBarContext.
              `empty:hidden` on the row: its commands may all draw nothing (no
              permission, data still loading), and then its border and padding
              must not show. They stay mounted, because their dialogs live here
              and a button can appear later. */}
          <ActionBarProvider value={true}>{title.actionBar}</ActionBarProvider>
        </div>
      )}
    </div>
  );
}
