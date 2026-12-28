"use client";

import { useId } from "react";
import { FieldDescription, FieldLabel, Switch } from "../../shadcnui";
import { FormFieldWrapper } from "./FormFieldWrapper";

export function FormSwitch({
  form,
  id,
  name,
  disabled,
  description,
}: {
  form: any;
  id: string;
  name?: string;
  disabled?: boolean;
  description?: string;
}) {
  const descriptionId = useId();

  return (
    <div className="flex w-full flex-col">
      <FormFieldWrapper form={form} name={id} orientation="horizontal" labelFor="input">
        {(field, _fieldState, control) => (
          <div className="flex flex-row gap-x-4">
            <Switch
              {...control}
              aria-describedby={
                [description && descriptionId, control["aria-describedby"]].filter(Boolean).join(" ") || undefined
              }
              checked={field.value}
              onCheckedChange={field.onChange}
              disabled={disabled}
            />
            {name && <FieldLabel htmlFor={control.id}>{name}</FieldLabel>}
          </div>
        )}
      </FormFieldWrapper>
      {description && <FieldDescription id={descriptionId}>{description}</FieldDescription>}
    </div>
  );
}
