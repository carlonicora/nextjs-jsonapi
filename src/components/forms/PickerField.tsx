"use client";

import { CircleX } from "lucide-react";
import { ReactNode } from "react";
import { PopoverTrigger } from "../../shadcnui/ui/popover";
import { cn } from "../../utils";

export type PickerBoxProps = {
  children: ReactNode;
  isPlaceholder?: boolean;
  /** An icon or avatar before the text. It never shrinks. */
  leading?: ReactNode;
  textId?: string;
  className?: string;
};

/**
 * The look of a picker's field: one line of text, cut with dots, in a box as tall as an `Input`.
 * `FormFieldWrapper` finds the box by `.border-input` to paint an invalid field red.
 */
export function PickerBox({ children, isPlaceholder, leading, textId, className }: PickerBoxProps) {
  return (
    <div
      className={cn(
        "bg-input/20 dark:bg-input/30 border-input flex h-7 max-md:h-10 w-full flex-row items-center justify-start rounded-md border px-2 py-0.5 text-sm md:text-xs/relaxed",
        isPlaceholder && "text-muted-foreground",
        className,
      )}
    >
      {leading && <div className="flex shrink-0 items-center">{leading}</div>}
      <span id={textId} className="min-w-0 flex-1 truncate text-start">
        {children}
      </span>
    </div>
  );
}

export type PickerFieldProps = {
  /** Separate from `value`: a record with an empty name is still a chosen record. */
  hasValue: boolean;
  value: ReactNode;
  placeholder: ReactNode;
  /** Drawn only with a value. */
  leading?: ReactNode;
  /** Without it there is no X. */
  onClear?: () => void;
  disabled?: boolean;
  "data-testid"?: string;
};

/** The row of a picker: the trigger with its box, and the X that clears it. Used inside the picker's `Popover`. */
export function PickerField({
  hasValue,
  value,
  placeholder,
  leading,
  onClear,
  disabled,
  "data-testid": testId,
}: PickerFieldProps) {
  return (
    <div className="flex w-full flex-row items-center justify-between">
      <PopoverTrigger className="w-full min-w-0" disabled={disabled} data-testid={testId}>
        <PickerBox
          isPlaceholder={!hasValue}
          leading={hasValue ? leading : undefined}
          className={disabled ? "cursor-not-allowed opacity-50" : undefined}
        >
          {hasValue ? value : placeholder}
        </PickerBox>
      </PopoverTrigger>
      {hasValue && onClear && !disabled && (
        <CircleX
          className="text-muted hover:text-destructive ms-2 h-4 w-4 shrink-0 cursor-pointer"
          onClick={() => onClear()}
        />
      )}
    </div>
  );
}
