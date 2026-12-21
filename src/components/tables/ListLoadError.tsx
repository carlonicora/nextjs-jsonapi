"use client";

import { cn } from "@/index";
import { useTranslations } from "next-intl";

/**
 * What a list shows when its load failed, in place of its empty state: role 11 error text
 * (`text-destructive text-xs/relaxed`), announced as an alert. `ContentListTable` and `ContentListGrid`
 * render it when their retriever's `error` is set; a block that loads its own data uses it for the same
 * failure, so every failed load reads the same.
 */
export function ListLoadError({ className }: { className?: string }) {
  const t = useTranslations();
  return (
    <p role="alert" data-testid="list-load-error" className={cn("text-destructive text-xs/relaxed", className)}>
      {t("ui.error_states.load_failed")}
    </p>
  );
}
