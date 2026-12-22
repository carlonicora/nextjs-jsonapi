"use client";

import { ReactNode, useCallback, useSyncExternalStore } from "react";
import {
  Controller,
  ControllerFieldState,
  ControllerRenderProps,
  FieldValues,
  Path,
  UseFormReturn,
} from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "../../shadcnui";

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
  children: (field: ControllerRenderProps<T, Path<T>>, fieldState: ControllerFieldState) => ReactNode;
  testId?: string;
};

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
  children,
  testId,
}: FormFieldWrapperProps<T>) {
  const isCleared = useIsCleared(form, name);

  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <Field orientation={orientation} className={className} data-invalid={!!fieldState.error} data-testid={testId}>
          {label &&
            (labelAction ? (
              <div className="flex w-full items-center justify-between gap-2">
                <FieldLabel>
                  {label}
                  {isRequired && <span className="ms-1 text-destructive">*</span>}
                </FieldLabel>
                {labelAction}
              </div>
            ) : (
              <FieldLabel>
                {label}
                {isRequired && <span className="ms-1 text-destructive">*</span>}
              </FieldLabel>
            ))}
          {children(isCleared ? { ...field, value: undefined as typeof field.value } : field, fieldState)}
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
        </Field>
      )}
    />
  );
}
