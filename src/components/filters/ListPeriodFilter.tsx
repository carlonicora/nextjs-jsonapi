"use client";

import { useState } from "react";
import type { DateRange } from "react-day-picker";
import type { ListFilterControlProps, ListFilterValue } from "../../hooks/useListFilters";
import { formatLocalDate } from "../../utils/date-formatter";
import { DateRangeSelector } from "../forms/DateRangeSelector";

/** The local day of a `YYYY-MM-DD` text: `new Date(text)` would be midnight UTC, the day before west of it. */
function toLocalDate(day: string): Date {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
}

function toRange(value: ListFilterValue | undefined): DateRange | undefined {
  if (value?.values.length !== 2) return undefined;
  return { from: toLocalDate(value.values[0]), to: toLocalDate(value.values[1]) };
}

/** A period with both ends included, each a calendar day. */
export function ListPeriodFilter({ label, value, onChange, testId }: ListFilterControlProps) {
  const current = value?.values.join(",") ?? "";
  // DateRangeSelector reads its range on mount only, so a value changed from outside remounts it. Its
  // own change must not: that would drop the focus. `seen` tells a new value from one still on its
  // way: after an own change, `current` may stay the old one for a render.
  const [state, setState] = useState({ seen: current, emitted: current, generation: 0 });
  if (current !== state.seen) {
    setState({
      seen: current,
      emitted: current,
      generation: current === state.emitted ? state.generation : state.generation + 1,
    });
  }

  const handleDateChange = (range?: DateRange) => {
    const next =
      range?.from && range.to ? { values: [formatLocalDate(range.from), formatLocalDate(range.to)] } : undefined;
    setState((previous) => ({ ...previous, emitted: next?.values.join(",") ?? "" }));
    onChange(next);
  };

  return (
    <DateRangeSelector
      key={state.generation}
      compact
      avoidSettingDates
      placeholder={label}
      initialRange={toRange(value)}
      onDateChange={handleDateChange}
      triggerTestId={testId}
    />
  );
}
