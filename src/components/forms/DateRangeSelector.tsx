"use client";

import { CalendarIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { DateRange } from "react-day-picker";
import { useDateFormatter } from "../../contexts/DateLocaleContext";
import { useI18nDateFnsLocale } from "../../i18n";
import { Button, Calendar, Popover, PopoverContent, PopoverTrigger } from "../../shadcnui";
import { cn } from "../../utils";

/**
 * Decides the range to hold after react-day-picker reports a selection.
 *
 * react-day-picker's `addToRange` NEVER moves `from` when the current range is
 * already COMPLETE and the clicked day falls after it — it returns
 * `{ from, to: clickedDay }` (see its `from && to` branch). So "did `from`
 * change?" cannot distinguish "the user is starting a new range" from "the user
 * moved the end": it is true only for a click BEFORE `from`.
 *
 * That is the asymmetry this component shipped with. Its default range is the
 * whole CURRENT month, so clicking any day in the current month landed after
 * `from` and silently became the END date — the start could never be moved
 * forward — while clicking a day in a PAST month fell before `from`, changed it,
 * and appeared to work.
 *
 * A click on a complete range therefore starts a NEW range at the clicked day,
 * which is the conventional range-picker behaviour. `triggerDate` is the day
 * react-day-picker reports as the one that was clicked (`onSelect`'s second
 * argument) — the only reliable source for it, since the computed range hides it.
 *
 * A click on an EMPTY range (no `from`, e.g. after Clear) also starts a new,
 * incomplete range at the clicked day. react-day-picker's `addToRange` returns
 * `{ from: d, to: d }` there on the first click; taken as-is, that one-day range
 * would be applied at once and close the popover before the user picks the end.
 * A one-day range is chosen by clicking the same day twice: the second click on
 * the incomplete range yields `{ from: d, to: d }`, which is kept.
 */
export function nextDateRange(params: {
  current: DateRange | undefined;
  computed: DateRange | undefined;
  triggerDate: Date;
}): DateRange | undefined {
  const { current, computed, triggerDate } = params;
  // react-day-picker returns undefined to DESELECT (clicking the only selected
  // day of a single-day range). Honour that before anything else.
  if (!computed) return undefined;
  if (!current?.from) return { from: triggerDate, to: undefined };
  if (current.to) return { from: triggerDate, to: undefined };
  return computed;
}

type DateRangeSelectorProps = {
  onDateChange: (date?: DateRange) => void;
  avoidSettingDates?: boolean;
  showPreviousMonth?: boolean;
  /**
   * The range the button shows on mount. Pass it when the caller already holds
   * a range (e.g. a provider's default window), so the button and the data agree.
   * Without it the selector opens on the current month.
   */
  initialRange?: DateRange;
  /** Days after this date cannot be selected (e.g. today, for a period that may not run into the future). */
  disabledAfter?: Date;
  /** `data-testid` on the trigger button, before and after mount. */
  triggerTestId?: string;
  /**
   * The size of the buttons beside it, for a title bar, instead of 300 px wide. Closed with only one day
   * picked, it shows the applied range again.
   */
  compact?: boolean;
  /** What the button says without a range, instead of "Pick a date". */
  placeholder?: string;
};

export function DateRangeSelector({
  onDateChange,
  avoidSettingDates,
  showPreviousMonth,
  initialRange,
  disabledAfter,
  triggerTestId,
  compact,
  placeholder,
}: DateRangeSelectorProps) {
  const t = useTranslations();
  const { format } = useDateFormatter();
  const dateFnsLocale = useI18nDateFnsLocale();
  const weekStartsOn = (dateFnsLocale?.options?.weekStartsOn ?? 1) as 0 | 1 | 2 | 3 | 4 | 5 | 6;
  const [date, setDate] = useState<DateRange | undefined>(
    initialRange
      ? initialRange
      : avoidSettingDates
        ? undefined
        : {
            from: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
            to: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0),
          },
  );

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch by only rendering Popover after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  const [prevRange, setPrevRange] = useState<DateRange | undefined>(date);
  useEffect(() => {
    if (
      date?.from &&
      date?.to &&
      // >= so a one-day range (same day clicked twice) is applied too.
      date.to >= date.from &&
      (prevRange?.from?.getTime() !== date.from.getTime() || prevRange?.to?.getTime() !== date.to.getTime())
    ) {
      onDateChange(date);
      setPrevRange(date);
      setOpen(false);
    }
  }, [date, prevRange, onDateChange]);

  // A click on an already-complete range starts a new one — see nextDateRange().
  const handleSelect = (range: DateRange | undefined, triggerDate: Date) => {
    setDate(nextDateRange({ current: date, computed: range, triggerDate }));
  };

  // A compact selector shows what is applied, so closing it drops a range that was started and not finished.
  const handleOpenChange = (nextOpen: boolean) => {
    if (compact && !nextOpen) setDate(prevRange);
    setOpen(nextOpen);
  };

  const triggerProps = {
    id: compact ? undefined : "date",
    "data-testid": triggerTestId,
    variant: "outline",
    size: compact ? "sm" : "default",
    className: compact
      ? "w-auto"
      : cn("w-[300px] justify-start text-start font-normal", !date && "text-muted-foreground"),
  } as const;
  const triggerContent = (
    <>
      <CalendarIcon />
      {date?.from ? (
        date.to ? (
          <>
            {format(date.from, "dateMedium")} - {format(date.to, "dateMedium")}
          </>
        ) : (
          format(date.from, "dateMedium")
        )
      ) : (
        <span>{placeholder ?? t("ui.labels.pick_a_date")}</span>
      )}
    </>
  );

  // Show placeholder button during SSR to prevent hydration mismatch
  if (!mounted) {
    return (
      <div className={cn("grid gap-2")}>
        <Button {...triggerProps}>{triggerContent}</Button>
      </div>
    );
  }

  return (
    <div className={cn("grid gap-2")}>
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger render={<Button {...triggerProps} />}>{triggerContent}</PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="flex flex-col gap-2 p-2">
            <Calendar
              mode="range"
              defaultMonth={
                date?.from ??
                (showPreviousMonth ? new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1) : undefined)
              }
              selected={date}
              onSelect={handleSelect}
              numberOfMonths={2}
              locale={dateFnsLocale}
              weekStartsOn={weekStartsOn}
              disabled={disabledAfter ? { after: disabledAfter } : undefined}
            />
            <Button
              variant="secondary"
              type="button"
              onClick={() => {
                setDate(undefined);
                setPrevRange(undefined);
                onDateChange(undefined);
                setOpen(false);
              }}
              className="cursor-pointer"
              disabled={!date}
            >
              {t("ui.buttons.clear")}
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
