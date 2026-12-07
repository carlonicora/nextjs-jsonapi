"use client";

import { CircleXIcon, ClockIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { useDateFormatter } from "../../contexts/DateLocaleContext";
import { useI18nTranslations } from "../../i18n";
import {
  Button,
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

// An empty field starts its selects at 09:00; the field stays empty until the first pick
const INITIAL_HOURS = 9;
const INITIAL_MINUTES = 0;

const pad = (value: number): string => value.toString().padStart(2, "0");

/** "HH:mm" → hours and minutes, or undefined for an empty or malformed value. */
function parseTime(value: unknown): { hours: number; minutes: number } | undefined {
  if (typeof value !== "string") return undefined;
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return undefined;
  return { hours: parseInt(match[1]), minutes: parseInt(match[2]) };
}

/**
 * A time of day without a date. The field value is an "HH:mm" string, or "" when empty.
 */
export function FormTime({
  form,
  id,
  name,
  placeholder,
  isRequired,
  description,
  onChange,
}: {
  form: any;
  id: string;
  name?: string;
  placeholder?: string;
  isRequired?: boolean;
  description?: string;
  onChange?: (value?: string) => Promise<void>;
}) {
  const [open, setOpen] = useState<boolean>(false);
  const t = useI18nTranslations();
  const { locale, twelveHourClock } = useDateFormatter();

  // AM/PM labels from Intl, only needed on a 12-hour locale
  const periodLabels = useMemo(() => dayPeriodLabels(locale), [locale]);

  // The pending selection the selects show while the field is empty
  const [selectedHours, setSelectedHours] = useState<number>(INITIAL_HOURS);
  const [selectedMinutes, setSelectedMinutes] = useState<number>(INITIAL_MINUTES);

  // The time the selects show: the field's own time, else the pending selection (0–23 / 0–59)
  const currentHours = (value: unknown): number => parseTime(value)?.hours ?? selectedHours;
  const currentMinutes = (value: unknown): number => parseTime(value)?.minutes ?? selectedMinutes;

  // The clock (12/24-hour) follows the resolved locale
  const formatTime = (value: string): string => {
    const time = parseTime(value);
    if (!time) return value;
    if (!twelveHourClock) return `${pad(time.hours)}:${pad(time.minutes)}`;
    const { hour12, period } = from24Hour(time.hours);
    return `${hour12}:${pad(time.minutes)} ${periodLabels[period]}`;
  };

  // 12-hour locales list 1–12 (plus an AM/PM select); 24-hour locales list 0–23
  const hoursOptions = twelveHourClock
    ? Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: (i + 1).toString() }))
    : Array.from({ length: 24 }, (_, i) => ({ value: i, label: pad(i) }));

  const periodOptions: { value: DayPeriod; label: string }[] = [
    { value: "am", label: periodLabels.am },
    { value: "pm", label: periodLabels.pm },
  ];

  // Five-minute steps, plus the field's own minute when it is off-step (a stored 09:32 stays selectable)
  const minutesOptionsFor = (value: unknown) => {
    const steps = Array.from({ length: 12 }, (_, i) => i * 5);
    const minute = currentMinutes(value);
    const minutes = steps.includes(minute) ? steps : [...steps, minute].sort((a, b) => a - b);
    return minutes.map((minute) => ({ value: minute, label: pad(minute) }));
  };

  const hoursItems = Object.fromEntries(hoursOptions.map((option) => [String(option.value), option.label]));
  const periodItems = Object.fromEntries(periodOptions.map((option) => [option.value, option.label]));

  const handleTimeChange = (hours: number, minutes: number) => {
    const value = `${pad(hours)}:${pad(minutes)}`;
    setSelectedHours(hours);
    setSelectedMinutes(minutes);
    form.setValue(id, value);
    if (onChange) onChange(value);
  };

  return (
    <div className="flex w-full flex-col">
      <FormFieldWrapper form={form} name={id} label={name} isRequired={isRequired} description={description}>
        {(field) => {
          const minutesOptions = minutesOptionsFor(field.value);
          const minutesItems = Object.fromEntries(minutesOptions.map((option) => [String(option.value), option.label]));

          return (
            <div className="relative flex flex-row">
              <Popover open={open} onOpenChange={setOpen} modal={true}>
                <div className="flex w-full flex-row items-center justify-between">
                  <PopoverTrigger
                    data-testid={`${id}-trigger`}
                    render={
                      <Button
                        variant={"outline"}
                        className={cn(
                          "min-w-0 flex-1 ps-3 text-start font-normal",
                          !field.value && "text-muted-foreground",
                        )}
                      />
                    }
                  >
                    {field.value ? formatTime(field.value) : <span>{placeholder ?? t(`common.add_time`)}</span>}
                    <ClockIcon className="ms-auto h-4 w-4 opacity-50" />
                  </PopoverTrigger>
                  {field.value && (
                    <CircleXIcon
                      data-testid={`${id}-clear`}
                      className="text-muted hover:text-destructive ms-2 h-6 w-6 shrink-0 cursor-pointer"
                      onClick={() => {
                        // A cleared field reopens at 09:00, like one that was never set
                        setSelectedHours(INITIAL_HOURS);
                        setSelectedMinutes(INITIAL_MINUTES);
                        if (onChange) onChange(undefined);
                        form.setValue(id, "");
                      }}
                    />
                  )}
                </div>
                <PopoverContent className="w-auto p-4" align="start">
                  <div className="flex flex-row items-end justify-center space-x-4">
                    <div className="flex flex-col space-y-2">
                      <Label htmlFor={`${id}-hours-select`}>{t(`common.hours`)}</Label>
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
                          handleTimeChange(hours, currentMinutes(field.value));
                        }}
                      >
                        <SelectTrigger id={`${id}-hours-select`} data-testid={`${id}-hours`} className="w-[70px]">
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
                      <Label htmlFor={`${id}-minutes-select`}>{t(`common.minutes`)}</Label>
                      <Select
                        items={minutesItems}
                        value={String(currentMinutes(field.value))}
                        onValueChange={(value) => {
                          if (!value) return;
                          handleTimeChange(currentHours(field.value), parseInt(value));
                        }}
                      >
                        <SelectTrigger id={`${id}-minutes-select`} data-testid={`${id}-minutes`} className="w-[70px]">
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
                        <Label htmlFor={`${id}-period-select`}>{t(`common.dayPeriod`)}</Label>
                        <Select
                          items={periodItems}
                          value={from24Hour(currentHours(field.value)).period}
                          onValueChange={(value) => {
                            if (!value) return;
                            const hours = to24Hour(from24Hour(currentHours(field.value)).hour12, value as DayPeriod);
                            handleTimeChange(hours, currentMinutes(field.value));
                          }}
                        >
                          <SelectTrigger id={`${id}-period-select`} data-testid={`${id}-period`} className="w-[70px]">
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
                </PopoverContent>
              </Popover>
            </div>
          );
        }}
      </FormFieldWrapper>
    </div>
  );
}
