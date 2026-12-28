"use client";

import { ReactNode } from "react";
import { Textarea } from "../../shadcnui";
import { cn } from "../../utils";
import { FormFieldWrapper } from "./FormFieldWrapper";

export function FormTextarea({
  form,
  id,
  name,
  className,
  placeholder,
  testId,
  description,
  isRequired,
  textareaRef,
  disabled,
}: {
  form: any;
  id: string;
  name: string;
  placeholder?: string;
  className?: string;
  testId?: string;
  description?: ReactNode;
  isRequired?: boolean;
  textareaRef?: React.RefObject<HTMLTextAreaElement>;
  disabled?: boolean;
}) {
  return (
    <div className="flex w-full flex-col">
      <FormFieldWrapper
        form={form}
        name={id}
        label={name}
        description={description}
        isRequired={isRequired}
        testId={testId}
        labelFor="input"
      >
        {(field, _fieldState, control) => (
          <Textarea
            {...field}
            {...control}
            ref={textareaRef}
            className={cn("min-h-96 w-full", className)}
            disabled={disabled === true || form.formState.isSubmitting}
            placeholder={placeholder}
            data-testid={testId}
          />
        )}
      </FormFieldWrapper>
    </div>
  );
}
