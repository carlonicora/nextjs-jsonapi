"use client";

import { ReactNode, useId } from "react";
import { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { Checkbox, FieldDescription } from "../../shadcnui";
import { FormFieldWrapper } from "./FormFieldWrapper";

interface GdprConsentCheckboxProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  id: Path<T>;
  label: ReactNode;
  description?: string;
  required?: boolean;
}

export function GdprConsentCheckbox<T extends FieldValues>({
  form,
  id,
  label,
  description,
  required,
}: GdprConsentCheckboxProps<T>) {
  const descriptionId = useId();

  return (
    <FormFieldWrapper form={form} name={id} orientation="horizontal" labelFor="input">
      {(field, _fieldState, control) => (
        <div className="flex flex-row items-start space-x-3 space-y-0">
          <Checkbox
            {...control}
            aria-describedby={
              [description && descriptionId, control["aria-describedby"]].filter(Boolean).join(" ") || undefined
            }
            checked={field.value}
            onCheckedChange={field.onChange}
            aria-required={required}
          />
          <div className="space-y-1 leading-none">
            <label htmlFor={control.id} className="text-sm font-normal">
              {label}
              {required && <span className="ms-1 text-destructive">*</span>}
            </label>
            {description && (
              <FieldDescription id={descriptionId} className="text-xs">
                {description}
              </FieldDescription>
            )}
          </div>
        </div>
      )}
    </FormFieldWrapper>
  );
}
