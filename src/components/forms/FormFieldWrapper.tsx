"use client";

import { ReactNode, useCallback, useId, useSyncExternalStore } from "react";
import {
  Controller,
  ControllerFieldState,
  ControllerRenderProps,
  FieldValues,
  Path,
  UseFormReturn,
} from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "../../shadcnui";
import { cn } from "../../utils";

/**
 * What a control needs to belong to its field: spread it on the element the user operates. The ids are
 * generated, so two forms with the same field names never share one.
 */
export type FormFieldControl = {
  id: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
};

type FormFieldWrapperProps<T extends FieldValues> = {
  form: UseFormReturn<T>;
  name: Path<T>;
  label?: string;
  /**
   * A control rendered on the label's own row, right-aligned (a field-scoped
   * action such as "Suggest impression"). Lives here rather than in a second
   * label built by the caller, so the label row stays one element.
   */
  labelAction?: ReactNode;
  description?: ReactNode;
  isRequired?: boolean;
  orientation?: "vertical" | "horizontal" | "responsive";
  className?: string;
  /**
   * What the label (and the description and the error) belong to.
   * - `"group"` (default): the field as a whole. It suits any children: a picker's button keeps its own
   *   name, its value, and a click on the label does nothing.
   * - `"input"`: one native input, textarea, checkbox or switch. A click on the label focuses or toggles it.
   * - `"button"`: one control built on a button, such as a select. It takes the label as its name, and a
   *   click on the label does not press it.
   *
   * With `"input"` and `"button"` the children must spread the third argument, `control`, on that element.
   */
  labelFor?: "group" | "input" | "button";
  children: (
    field: ControllerRenderProps<T, Path<T>>,
    fieldState: ControllerFieldState,
    control: FormFieldControl,
  ) => ReactNode;
  testId?: string;
};

/**
 * A picker draws its own box inside its popover trigger, where `aria-invalid` on a control cannot reach
 * it. The field paints that box as an invalid input. The popup is portalled, so its search box is not.
 */
const INVALID_PICKER_CLASSES =
  "data-[invalid=true]:[&_[data-slot=popover-trigger]_.border-input]:border-destructive data-[invalid=true]:[&_[data-slot=popover-trigger]_.border-input]:ring-[2px] data-[invalid=true]:[&_[data-slot=popover-trigger]_.border-input]:ring-destructive/20 dark:data-[invalid=true]:[&_[data-slot=popover-trigger]_.border-input]:border-destructive/50 dark:data-[invalid=true]:[&_[data-slot=popover-trigger]_.border-input]:ring-destructive/40";

/**
 * Whether the form holds no value for the field. `Controller` cannot tell: for a field set to
 * `undefined` it hands back the default value, so a cleared field would keep showing the stored one.
 */
function useIsCleared<T extends FieldValues>(form: UseFormReturn<T>, name: Path<T>): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const subscription = form.watch(() => onChange());
      return () => subscription.unsubscribe();
    },
    [form],
  );
  const isCleared = () => form.getValues(name) === undefined;
  return useSyncExternalStore(subscribe, isCleared, isCleared);
}

export function FormFieldWrapper<T extends FieldValues>({
  form,
  name,
  label,
  labelAction,
  description,
  isRequired,
  orientation = "vertical",
  className,
  labelFor = "group",
  children,
  testId,
}: FormFieldWrapperProps<T>) {
  const isCleared = useIsCleared(form, name);
  const id = useId();
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const isGroup = labelFor === "group";

  const labelElement = label && (
    <FieldLabel id={labelId} htmlFor={labelFor === "input" ? id : undefined}>
      {label}
      {isRequired && <span className="ms-1 text-destructive">*</span>}
    </FieldLabel>
  );

  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => {
        // An error without a message renders nothing, so nothing may point at it.
        const describedBy =
          [description && descriptionId, fieldState.error?.message && errorId].filter(Boolean).join(" ") || undefined;
        const control: FormFieldControl = { id };
        if (labelFor === "button" && label) control["aria-labelledby"] = labelId;
        if (!isGroup && describedBy) control["aria-describedby"] = describedBy;
        if (fieldState.error) control["aria-invalid"] = true;

        return (
          <Field
            orientation={orientation}
            className={cn(INVALID_PICKER_CLASSES, className)}
            data-invalid={!!fieldState.error}
            data-testid={testId}
            aria-labelledby={isGroup && label ? labelId : undefined}
            aria-describedby={isGroup ? describedBy : undefined}
          >
            {labelElement && labelAction ? (
              <div className="flex w-full items-center justify-between gap-2">
                {labelElement}
                {labelAction}
              </div>
            ) : (
              labelElement
            )}
            {children(isCleared ? { ...field, value: undefined as typeof field.value } : field, fieldState, control)}
            {description && <FieldDescription id={descriptionId}>{description}</FieldDescription>}
            {fieldState.error && <FieldError id={errorId}>{fieldState.error.message}</FieldError>}
          </Field>
        );
      }}
    />
  );
}
