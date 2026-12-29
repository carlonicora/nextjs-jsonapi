"use client";

import { Calendar as CalendarIcon, CircleXIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { useDateFormatter } from "../../contexts/DateLocaleContext";
import { useI18nDateFnsLocale, useI18nTranslations } from "../../i18n";
import {
  Button,
  Calendar,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../shadcnui";
import { cn } from "../../utils";
import { FormFieldWrapper } from "./FormFieldWrapper";
import { DayPeriod, dayPeriodLabels, from24Hour, to24Hour } from "./time-cycle";

// Unwrapped rounding: setMinutes(60) carries into the hour, so 10:58 becomes 11:00
function snapToFiveMinutes(date: Date): Date {
  const snapped = new Date(date);
  snapped.setMinutes(Math.round(snapped.getMinutes() / 5) * 5, 0, 0);
  return snapped;
}

export function FormDateTime({
  form,
  id,
  name,
  minDate,
  onChange,
  allowEmpty,
  defaultMonth,
  placeholder,
  isRequired,
  description,
  reference,
  markedDate,
}: {
  form: any;
  id: string;
  name?: string;
  placeholder?: string;
  minDate?: Date;
  onChange?: (date?: Date) => Promise<void>;
  allowEmpty?: boolean;
  defaultMonth?: Date;
  isRequired?: boolean;
  description?: string;
  // `date` alone: ring on the day, month fallback, empty-field initial time; no row.
  // `label` renders the "label: date" row; `actionLabel` adds the button inside that row (ignored without `label`).
  reference?: { date: Date; label?: string; actionLabel?: string };
  markedDate?: Date;
}) {
  const [open, setOpen] = useState<boolean>(false);
  const t = useI18nTranslations();
  const { format, locale, twelveHourClock } = useDateFormatter();
  const dateFnsLocale = useI18nDateFnsLocale();
  const weekStartsOn = (dateFnsLocale?.options?.weekStartsOn ?? 1) as 0 | 1 | 2 | 3 | 4 | 5 | 6;

  const [displayMonth, setDisplayMonth] = useState<Date>(() => {
    const currentValue = form.getValues(id);
    return currentValue || defaultMonth || reference?.date || new Date();
  });

  // The value can be written from outside while the popover is closed: it opens on the value's month.
  const handleOpenChange = (next: boolean) => {
    const currentValue = form.getValues(id);
    if (next && currentValue) setDisplayMonth(currentValue);
    setOpen(next);
  };

  // Format date-time for display; the clock (12/24-hour) follows the resolved locale
  const formatDateTime = (date: Date): string => format(date, "dateTimeLong");

  // AM/PM labels from Intl, only needed on a 12-hour locale
  const periodLabels = useMemo(() => dayPeriodLabels(locale), [locale]);

  // An empty field starts its time selects at the reference "now" when one is given
  // Snapped as an instant (not by wrapping minutes) so 10:58 starts at 11:00
  const initialTime = reference ? snapToFiveMinutes(reference.date) : new Date();
  const [selectedHours, setSelectedHours] = useState<number>(initialTime.getHours());
  const [selectedMinutes, setSelectedMinutes] = useState<number>(roundToNearestFiveMinutes(initialTime.getMinutes()));

  const dayModifiers = {
    ...(reference ? { reference: reference.date } : {}),
    ...(markedDate ? { marked: markedDate } : {}),
  };

  // Reference = outlined ring (offset so it stays visible around the selected fill);
  // marked = underline on the day number. Both differ from today's bg-muted.
  const dayModifiersClassNames = {
    reference: "rounded-(--cell-radius) ring-1 ring-primary ring-offset-1 ring-offset-background",
    marked: "[&>button]:underline [&>button]:decoration-2 [&>button]:underline-offset-4",
  };

  // 12-hour locales list 1–12 (plus an AM/PM select); 24-hour locales list 0–23
  const hoursOptions = twelveHourClock
    ? Array.from({ length: 12 }, (_, i) => {
        const hour = i + 1;
        return {
          value: hour,
          label: hour.toString(),
        };
      })
    : Array.from({ length: 24 }, (_, i) => {
        const hour = i;
        return {
          value: hour,
          label: hour.toString().padStart(2, "0"),
        };
      });

  const periodOptions: { value: DayPeriod; label: string }[] = [
    { value: "am", label: periodLabels.am },
    { value: "pm", label: periodLabels.pm },
  ];

  const minutesOptions = Array.from({ length: 12 }, (_, i) => {
    const minute = i * 5;
    return {
      value: minute,
      label: minute.toString().padStart(2, "0"),
    };
  });

  const hoursItems = Object.fromEntries(hoursOptions.map((option) => [String(option.value), option.label]));
  const minutesItems = Object.fromEntries(minutesOptions.map((option) => [String(option.value), option.label]));
  const periodItems = Object.fromEntries(periodOptions.map((option) => [option.value, option.label]));

  function roundToNearestFiveMinutes(minutes: number): number {
    return (Math.round(minutes / 5) * 5) % 60;
  }

  const handleUseReference = () => {
    if (!reference) return;
    const referenceDate = snapToFiveMinutes(reference.date);
    form.setValue(id, referenceDate);
    if (onChange) onChange(referenceDate);
    setDisplayMonth(referenceDate);
    setSelectedHours(referenceDate.getHours());
    setSelectedMinutes(referenceDate.getMinutes());
  };

  // The time the selects show: the field's own time, else the pending selection (0–23 / 0–55)
  const currentHours = (value: Date | undefined): number => (value ? new Date(value).getHours() : selectedHours);
  const currentMinutes = (value: Date | undefined): number =>
    value ? roundToNearestFiveMinutes(new Date(value).getMinutes()) : selectedMinutes;

  const handleTimeChange = (hours: number, minutes: number) => {
    const currentDate = form.getValues(id);
    if (currentDate) {
      const updatedDate = new Date(currentDate);
      updatedDate.setHours(hours);
      updatedDate.setMinutes(minutes);
      form.setValue(id, updatedDate);
      if (onChange) onChange(updatedDate);
    }
  };

  return (
    <div className="flex w-full flex-col">
      <FormFieldWrapper form={form} name={id} label={name} isRequired={isRequired} description={description}>
        {(field) => (
          <div className="relative flex flex-row">
            <Popover open={open} onOpenChange={handleOpenChange} modal={true}>
              <div className="flex w-full flex-row items-center justify-between">
                <PopoverTrigger
                  render={
                    <Button
                      variant={"outline"}
                      className={cn("w-full ps-3 text-start font-normal", !field.value && "text-muted-foreground")}
                    />
                  }
                >
                  {field.value ? (
                    formatDateTime(field.value)
                  ) : (
                    <span>{placeholder ? placeholder : t(`common.pick_date_time`)}</span>
                  )}
                  <CalendarIcon className="ms-auto h-4 w-4 opacity-50" />
                </PopoverTrigger>
                {field.value && allowEmpty !== false && (
                  <CircleXIcon
                    className="text-muted hover:text-destructive ms-2 h-6 w-6 cursor-pointer"
                    onClick={() => {
                      if (onChange) onChange(undefined);
                      form.setValue(id, "");
                    }}
                  />
                )}
              </div>
              <PopoverContent className="w-auto p-4" align="start">
                <div className="flex flex-col space-y-4">
                  <Calendar
                    mode="single"
                    captionLayout="dropdown"
                    selected={field.value}
                    month={displayMonth}
                    onMonthChange={setDisplayMonth}
                    onSelect={(date) => {
                      if (date) {
                        // Preserve the current time when selecting a new date
                        const newDate = new Date(date);
                        if (field.value) {
                          const currentDate = new Date(field.value);
                          newDate.setHours(currentDate.getHours(), currentDate.getMinutes());
                        } else {
                          newDate.setHours(selectedHours, selectedMinutes);
                        }
                        form.setValue(id, newDate);
                        setDisplayMonth(newDate);
                        if (onChange) onChange(newDate);

                        // Update time state values
                        setSelectedHours(newDate.getHours());
                        setSelectedMinutes(roundToNearestFiveMinutes(newDate.getMinutes()));
                      }
                    }}
                    disabled={(date) => (minDate && date < minDate ? true : false)}
                    locale={dateFnsLocale}
                    weekStartsOn={weekStartsOn}
                    startMonth={new Date(1900, 0)}
                    endMonth={new Date(new Date().getFullYear() + 10, 11)}
                    modifiers={dayModifiers}
                    modifiersClassNames={dayModifiersClassNames}
                  />
                  {reference?.label && (
                    <div className="flex flex-row items-center justify-between gap-x-4 border-t pt-4">
                      <span className="text-muted-foreground text-sm">
                        {reference.label}: {formatDateTime(reference.date)}
                      </span>
                      {reference.actionLabel && (
                        <Button type="button" variant="outline" size="sm" onClick={handleUseReference}>
                          {reference.actionLabel}
                        </Button>
                      )}
                    </div>
                  )}
                  <div className="flex flex-row items-end justify-center space-x-4">
                    <div className="flex flex-col space-y-2">
                      <Label htmlFor="hours-select">{t(`common.hours`)}</Label>
                      <Select
                        items={hoursItems}
                        value={String(
                          twelveHourClock ? from24Hour(currentHours(field.value)).hour12 : currentHours(field.value),
                        )}
                        onValueChange={(value) => {
                          if (!value) return;
                          const picked = parseInt(value);
                          const hours = twelveHourClock
                            ? to24Hour(picked, from24Hour(currentHours(field.value)).period)
                            : picked;
                          setSelectedHours(hours);
                          handleTimeChange(hours, currentMinutes(field.value));
                        }}
                      >
                        <SelectTrigger id="hours-select" data-testid="form-datetime-hours" className="w-[70px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {hoursOptions.map((option) => (
                            <SelectItem key={option.value} value={String(option.value)}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="mb-[9px] text-xl">:</div>
                    <div className="flex flex-col space-y-2">
                      <Label htmlFor="minutes-select">{t(`common.minutes`)}</Label>
                      <Select
                        items={minutesItems}
                        value={String(currentMinutes(field.value))}
                        onValueChange={(value) => {
                          if (!value) return;
                          const minutes = parseInt(value);
                          setSelectedMinutes(minutes);
                          handleTimeChange(currentHours(field.value), minutes);
                        }}
                      >
                        <SelectTrigger id="minutes-select" data-testid="form-datetime-minutes" className="w-[70px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {minutesOptions.map((option) => (
                            <SelectItem key={option.value} value={String(option.value)}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {twelveHourClock && (
                      <div className="flex flex-col space-y-2">
                        <Label htmlFor="period-select">{t(`common.dayPeriod`)}</Label>
                        <Select
                          items={periodItems}
                          value={from24Hour(currentHours(field.value)).period}
                          onValueChange={(value) => {
                            if (!value) return;
                            const hours = to24Hour(from24Hour(currentHours(field.value)).hour12, value as DayPeriod);
                            setSelectedHours(hours);
                            handleTimeChange(hours, currentMinutes(field.value));
                          }}
                        >
                          <SelectTrigger id="period-select" data-testid="form-datetime-period" className="w-[70px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {periodOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                  <div className="mt-2 flex flex-row gap-x-2">
                    {allowEmpty !== false && (
                      <Button
                        type="button"
                        variant="outline"
                        className="flex-1"
                        disabled={!field.value}
                        onClick={() => {
                          if (onChange) onChange(undefined);
                          form.setValue(id, "");
                          setOpen(false);
                        }}
                      >
                        {t(`ui.buttons.clear`)}
                      </Button>
                    )}
                    <Button
                      type="button"
                      className="flex-1"
                      onClick={() => {
                        setOpen(false);
                      }}
                    >
                      {t(`ui.buttons.select_date`)}
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        )}
      </FormFieldWrapper>
    </div>
  );
}
