"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ListFilterControlProps } from "../../hooks/useListFilters";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../../shadcnui";

type ListOptionsFilterProps = ListFilterControlProps & { options: { value: string; label: string }[] };

/** A menu with one checkbox per option. No tick means no filter. */
export function ListOptionsFilter({ label, value, onChange, testId, options }: ListOptionsFilterProps) {
  const t = useTranslations();
  const ticked = options.filter((option) => value?.values.includes(option.value));

  const toggle = (optionValue: string, checked: boolean) => {
    const values = options
      .map((option) => option.value)
      .filter((candidate) =>
        candidate === optionValue ? checked : ticked.some((option) => option.value === candidate),
      );
    onChange(values.length > 0 ? { values } : undefined);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="sm" data-testid={testId} />}>
        {ticked.length === 0
          ? label
          : t("ui.filters.value", {
              label,
              value: ticked.length === 1 ? ticked[0].label : t("ui.filters.selected_count", { count: ticked.length }),
            })}
        <ChevronDown aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-auto">
        {options.map((option) => (
          <DropdownMenuCheckboxItem
            key={option.value}
            data-testid={`${testId}-option-${option.value}`}
            className="max-md:min-h-[44px]"
            closeOnClick={false}
            checked={ticked.includes(option)}
            onCheckedChange={(checked) => toggle(option.value, checked)}
          >
            {option.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
