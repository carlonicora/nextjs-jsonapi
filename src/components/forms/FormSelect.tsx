"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../shadcnui";
import { FormFieldWrapper } from "./FormFieldWrapper";

const EMPTY_VALUE = "__empty__";

export function FormSelect({
  form,
  id,
  name,
  description,
  placeholder,
  disabled,
  values,
  onChange,
  useRows,
  testId,
  allowEmpty,
  isRequired,
}: {
  form: any;
  id: string;
  name?: string;
  description?: string;
  placeholder?: string;
  disabled?: boolean;
  values: { id: string; text: string }[];
  onChange?: (value: string) => void;
  useRows?: boolean;
  testId?: string;
  allowEmpty?: boolean;
  isRequired?: boolean;
}) {
  return (
    <div className="flex w-full flex-col">
      <FormFieldWrapper
        form={form}
        name={id}
        label={name}
        description={description}
        isRequired={isRequired}
        orientation={useRows ? "horizontal" : "vertical"}
        testId={testId}
        labelFor="button"
      >
        {(field, _fieldState, control) => (
          <Select
            onValueChange={(e) => {
              const actual = e === EMPTY_VALUE ? "" : e;
              field.onChange(actual);
              if (onChange) onChange(actual);
            }}
            // Never pass undefined: Base UI decides controlled vs uncontrolled on
            // first render, and a later undefined→string change triggers the
            // "changing uncontrolled to controlled" warning.
            value={field.value || (allowEmpty ? EMPTY_VALUE : "")}
            disabled={disabled}
            data-testid={testId}
          >
            <SelectTrigger {...control} className="w-full">
              <SelectValue>
                {field.value ? values.find((v) => v.id === field.value)?.text : (placeholder ?? "")}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {allowEmpty && (
                <SelectItem value={EMPTY_VALUE} className="text-muted-foreground">
                  {placeholder ?? ""}
                </SelectItem>
              )}
              {values.map((type: { id: string; text: string }) => (
                <SelectItem key={type.id} value={type.id}>
                  {type.text}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </FormFieldWrapper>
    </div>
  );
}
