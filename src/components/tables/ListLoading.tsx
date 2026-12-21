"use client";

import { cn } from "@/index";
import { Skeleton } from "../../shadcnui";

/**
 * What a list shows while its first load has not answered, in place of its empty state: the empty
 * state ("no results") is only true once a load has answered with nothing. The three skeleton lines
 * are the library's loading recipe for a list (`AdminCompanyPayments`). `ContentListTable` and
 * `ContentListGrid` render it when their retriever is ready, not loaded and holds no rows (a list not ready to load waits
 * for input and shows its empty state); rows held during a
 * later load stay visible instead.
 */
export function ListLoading({ className }: { className?: string }) {
  return (
    <div data-testid="list-loading" aria-busy="true" className={cn("flex flex-col gap-y-2", className)}>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  );
}
