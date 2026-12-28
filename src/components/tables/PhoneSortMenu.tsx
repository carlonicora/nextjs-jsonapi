"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";
import { cn } from "@/index";
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../../shadcnui";
import { SortDirection } from "./sorting";

export type PhoneSortOption = {
  id: string;
  label: ReactNode;
  /** The sort the user chose. */
  direction?: SortDirection;
  /** The list's display-only default order. */
  defaultDirection?: SortDirection;
  onSelect: () => void;
};

/** The sort menu of two-line rows, which show no column headers to sort from. */
export function PhoneSortMenu({ options }: { options: PhoneSortOption[] }) {
  const t = useTranslations();
  const hasText = t.has("ui.buttons.sort");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" size="sm" data-testid="list-sort-menu" />}
        aria-label={hasText ? undefined : "Sort"}
      >
        <ArrowUpDown aria-hidden="true" />
        {hasText && t("ui.buttons.sort")}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto">
        {options.map((option) => {
          const shown = option.direction ?? option.defaultDirection;
          const Icon = shown === "asc" ? ArrowUp : shown === "desc" ? ArrowDown : ArrowUpDown;
          return (
            <DropdownMenuItem
              key={option.id}
              data-testid={`list-sort-option-${option.id}`}
              data-direction={shown ?? "none"}
              closeOnClick={false}
              // An icon-only column names itself with sr-only text: here that text is the whole label.
              className={cn(
                "max-md:min-h-[44px] [&_.sr-only]:not-sr-only",
                option.direction ? "text-primary" : option.defaultDirection && "text-muted-foreground",
              )}
              onClick={option.onSelect}
            >
              {option.label}
              <Icon className={cn("ms-auto", !option.direction && "text-muted-foreground")} aria-hidden="true" />
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
