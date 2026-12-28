"use client";

import { FormFieldWrapper } from "./FormFieldWrapper";
import { PasswordInput } from "./PasswordInput";

export function FormPassword({
  form,
  id,
  name,
  placeholder,
  onBlur,
  disabled,
  testId,
  isRequired,
  description,
}: {
  form: any;
  id: string;
  name?: string;
  placeholder?: string;
  onBlur?: () => Promise<void>;
  disabled?: boolean;
  testId?: string;
  isRequired?: boolean;
  description?: string;
}) {
  return (
    <div className="flex w-full flex-col">
      <FormFieldWrapper
        form={form}
        name={id}
        label={name}
        isRequired={isRequired}
        description={description}
        testId={testId}
        labelFor="input"
      >
        {(field, _fieldState, control) => (
          <PasswordInput
            {...field}
            {...control}
            className="w-full"
            disabled={disabled === true || form.formState.isSubmitting}
            placeholder={placeholder ? placeholder : ""}
            onBlur={onBlur}
            data-testid={testId}
          />
        )}
      </FormFieldWrapper>
    </div>
  );
}
