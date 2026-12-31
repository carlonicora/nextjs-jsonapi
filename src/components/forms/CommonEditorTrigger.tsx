"use client";

import { PencilIcon, PlusCircleIcon } from "lucide-react";

import { useTranslations } from "next-intl";
import React from "react";
import { useIsInActionBar } from "../../contexts/ActionBarContext";
import { Button, DialogTrigger } from "../../shadcnui";

type CommonEditorTriggerProps = { isEdit: boolean; edit?: string; create?: string; testId?: string; title?: string };

export function CommonEditorTrigger({ isEdit, edit: _edit, create, testId, title }: CommonEditorTriggerProps) {
  const t = useTranslations();
  const inActionBar = useIsInActionBar();

  // `render`, not a Button inside the trigger: the trigger is a button itself.
  if (title)
    return <DialogTrigger render={<Button size="sm" variant="outline" data-testid={testId} />}>{title}</DialogTrigger>;

  if (isEdit)
    return (
      <DialogTrigger
        render={
          <Button
            size="sm"
            variant={inActionBar ? "default" : "ghost"}
            className={inActionBar ? undefined : "text-muted-foreground"}
            aria-label={inActionBar ? undefined : t(`ui.buttons.edit`)}
            data-testid={testId}
          />
        }
      >
        <PencilIcon />
        {inActionBar && t(`ui.buttons.edit`)}
      </DialogTrigger>
    );

  return (
    <DialogTrigger render={<Button size="sm" variant="outline" data-testid={testId} />}>
      {create ? create : t(`ui.buttons.create`)}
    </DialogTrigger>
  );
}

export const CommonAddTrigger = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<typeof Button>>(
  (props, ref) => (
    <Button ref={ref} variant="ghost" size="sm" className="text-muted-foreground" {...props}>
      <PlusCircleIcon />
    </Button>
  ),
);
CommonAddTrigger.displayName = "CommonAddTrigger";
