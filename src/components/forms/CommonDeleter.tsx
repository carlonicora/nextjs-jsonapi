"use client";

import { LoaderCircleIcon, Trash2Icon } from "lucide-react";
import { isValidElement, ReactNode, useState } from "react";
import { useIsInActionBar } from "../../contexts/ActionBarContext";
import { useI18nRouter, useI18nTranslations } from "../../i18n";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from "../../shadcnui";
import { cn } from "../../utils";
import { errorToast } from "../errors";

type CommonDeleterProps = {
  type?: string;
  /** Override the type-derived dialog title. */
  title?: string;
  /** Override the type-derived dialog subtitle. */
  subtitle?: string;
  /** Override the type-derived dialog body; rendered as-is. */
  description?: ReactNode;
  deleteFunction: () => Promise<void>;
  redirectTo?: string;
  forceShow?: boolean;
  testId?: string;
  /** Custom trigger element replacing the default trash button. */
  trigger?: ReactNode;
  /**
   * Force the default trigger to show / hide its text label. Left unset it
   * follows `useIsInActionBar()`: labelled in a page action bar, glyph-only in
   * a table row or a sheet header, where there is no room for the word.
   */
  showLabel?: boolean;
  /**
   * Opt-in: on phones the default trigger becomes a full-width outlined button
   * with red text showing this label. A custom `trigger` ignores it.
   */
  phoneLabel?: string;
  onSuccess?: () => void | Promise<void>;
  /** Fired after a successful delete, in addition to redirect/onSuccess. */
  propagateChanges?: () => void;
};

export function CommonDeleter({
  deleteFunction,
  redirectTo,
  type,
  title,
  subtitle,
  description,
  forceShow,
  testId,
  trigger,
  showLabel,
  phoneLabel,
  onSuccess,
  propagateChanges,
}: CommonDeleterProps) {
  const t = useI18nTranslations();
  // Called unconditionally: `showLabel ?? useIsInActionBar()` would skip the
  // hook whenever the prop is set, breaking the rules of hooks.
  const inActionBar = useIsInActionBar();
  const isLabelled = showLabel ?? inActionBar;
  const router = useI18nRouter();
  const [open, setOpen] = useState<boolean>(forceShow || false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteFunction();

      setOpen(false);
      if (onSuccess) await onSuccess();
      else if (redirectTo) router.push(redirectTo);
      if (propagateChanges) propagateChanges();
    } catch (error) {
      errorToast({ title: t(`common.errors.delete`), error: error });
    }
    setIsDeleting(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      {forceShow ? null : isValidElement(trigger) ? (
        // A caller-supplied element trigger must REPLACE the trigger's own
        // <button> via `render` — wrapping it as a child would nest a <button>
        // inside AlertDialogTrigger's <button> (invalid HTML / hydration error).
        <AlertDialogTrigger render={trigger} />
      ) : (
        <AlertDialogTrigger className={phoneLabel && !trigger ? "max-md:w-full" : undefined}>
          {trigger || (
            <Button
              render={<div />}
              nativeButton={false}
              size="sm"
              variant={isLabelled ? "outline" : "ghost"}
              className={cn(
                "text-muted-foreground hover:text-destructive",
                phoneLabel && "max-md:text-destructive max-md:border-border max-md:w-full max-md:text-[15px]",
              )}
              data-testid={testId}
            >
              <Trash2Icon />
              {isLabelled &&
                (phoneLabel ? <span className="max-md:hidden">{t(`ui.buttons.delete`)}</span> : t(`ui.buttons.delete`))}
              {phoneLabel && <span className="md:hidden">{phoneLabel}</span>}
            </Button>
          )}
        </AlertDialogTrigger>
      )}
      <AlertDialogContent className={`flex max-h-[70vh] max-w-3xl flex-col overflow-y-auto`}>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {title ?? t(`common.delete.title`, { type: t(`entities.${type}`, { count: 1 }) })}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {subtitle ?? t(`common.delete.subtitle`, { type: t(`entities.${type}`, { count: 1 }) })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {description !== undefined ? (
          description
        ) : (
          <div className="text-destructive p-4 text-sm">
            {t(`common.delete.description`, { type: t(`entities.${type}`, { count: 1 }) })}
          </div>
        )}
        <div className="flex justify-end">
          <Button
            className="me-2"
            variant={"outline"}
            type={`button`}
            onClick={() => setOpen(false)}
            disabled={isDeleting}
          >
            {t(`ui.buttons.cancel`)}
          </Button>
          <Button
            type="submit"
            onClick={(e) => {
              e.preventDefault();
              handleDelete();
            }}
            variant={"destructive"}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                {t(`ui.buttons.is_deleting`)}
                <LoaderCircleIcon className="animate-spin-slow h-5 w-5" />
              </>
            ) : (
              t(`ui.buttons.delete`)
            )}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
