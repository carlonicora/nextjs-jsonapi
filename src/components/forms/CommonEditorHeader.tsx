"use client";

import { useTranslations } from "next-intl";
import { DialogDescription, DialogHeader, DialogTitle } from "../../shadcnui";
import { createLabels } from "./createLabels";

type CommonEditorHeaderProps = {
  type: string;
  name?: string;
  title?: string;
  description?: string;
  /** The module of the record: lets the app write its own create texts for this type (`createLabels`). */
  module?: { name: string };
};

export function CommonEditorHeader({ type, name, title, description, module }: CommonEditorHeaderProps) {
  const t = useTranslations();
  const createTexts = createLabels(t, { type, module });

  return (
    <DialogHeader>
      <DialogTitle>
        {title
          ? title
          : name
            ? t(`common.edit.update.title`, {
                type: type,
              })
            : createTexts.title}
      </DialogTitle>
      <DialogDescription>
        {description
          ? description
          : name
            ? t(`common.edit.update.description`, {
                type: type,
                name: name,
              })
            : createTexts.description}
      </DialogDescription>
    </DialogHeader>
  );
}
