"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { ListFilters } from "../../hooks/useListFilters";
import { Button } from "../../shadcnui";

/** What a filtered list shows when nothing matches, with one action that clears every filter. */
export function ListFilterEmptyState({ filters }: { filters: ListFilters }): ReactNode {
  const t = useTranslations();

  return (
    <div className="flex flex-col items-center gap-2">
      <span>{t("ui.filters.no_match")}</span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        data-testid="list-filters-clear"
        onClick={() => filters.clear()}
      >
        {t("ui.filters.clear_all")}
      </Button>
    </div>
  );
}
