"use client";

import { Checkbox, FieldLabel, Tooltip, TooltipContent, TooltipTrigger } from "../../shadcnui";
import { FormFieldWrapper } from "./FormFieldWrapper";

type FormCheckboxProps = {
  form: any;
  id: string;
  name: string;
  labelBefore?: boolean;
  description?: string;
  isRequired?: boolean;
};

export function FormCheckbox({ form, id, name, labelBefore, description, isRequired }: FormCheckboxProps) {
  const simpleLabel = (controlId: string) => {
    return (
      // Phone: the label fills the row and is 40px tall, so the whole row toggles the box.
      <FieldLabel
        htmlFor={controlId}
        className={`font-normal ${labelBefore ? "" : "ms-3"} max-md:min-h-10 max-md:flex-1`}
      >
        {name}
      </FieldLabel>
    );
  };

  const label = (controlId: string) => {
    if (!description) return simpleLabel(controlId);
    else
      return (
        <Tooltip>
          <TooltipTrigger>{simpleLabel(controlId)}</TooltipTrigger>
          <TooltipContent>{description}</TooltipContent>
        </Tooltip>
      );
  };

  return (
    <div className="flex w-full flex-col">
      <FormFieldWrapper form={form} name={id} orientation="horizontal" labelFor="input">
        {(field, _fieldState, control) => (
          <div className="flex gap-x-4 max-md:min-h-10 max-md:items-center">
            {labelBefore && label(control.id)}
            {labelBefore && isRequired && <span className="ms-1 text-destructive">*</span>}
            <Checkbox {...control} checked={field.value ?? false} onCheckedChange={field.onChange} />
            {!labelBefore && label(control.id)}
            {!labelBefore && isRequired && <span className="ms-1 text-destructive">*</span>}
          </div>
        )}
      </FormFieldWrapper>
    </div>
  );
}
