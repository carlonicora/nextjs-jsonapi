"use client";

import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "../../../../shadcnui";
import { MicroLabel } from "../../../../components/typography";
import type { AssistantInterface } from "../../data/AssistantInterface";
import { groupThreadsByBucket } from "../../utils/groupThreadsByBucket";

interface Props {
  threads: AssistantInterface[];
  activeId?: string;
  onSelect: (id: string) => void;
  /**
   * Starts a new thread. Omit it when the host renders the "new" action
   * elsewhere (the `/assistants` page puts it in the row below the title), and the
   * sidebar then shows only the thread list.
   */
  onNew?: () => void;
  /**
   * Label of the "start a new thread" button. Defaults to the assistant's own
   * copy; a surface that is not the assistant (the handbook chat) passes its
   * own so the control does not read "New assistant" on a handbook page.
   */
  newLabel?: string;
  /** Shown when there are no threads. Same rationale as `newLabel`. */
  emptyLabel?: string;
  /** Optional badge rendered inside each thread button, after the title (e.g. the thread's scope). */
  renderThreadBadge?: (thread: AssistantInterface) => ReactNode;
}

export function AssistantSidebar({
  threads,
  activeId,
  onSelect,
  onNew,
  newLabel,
  emptyLabel,
  renderThreadBadge,
}: Props) {
  const t = useTranslations();
  const groups = groupThreadsByBucket(threads);

  const renderSection = (label: string, items: AssistantInterface[]) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-2">
        <MicroLabel className="px-2 py-1">{label}</MicroLabel>
        {items.map((thread) => (
          <button
            key={thread.id}
            type="button"
            onClick={() => onSelect(thread.id)}
            className={
              "block w-full truncate rounded-md px-2 py-1.5 text-start text-sm " +
              (activeId === thread.id ? "bg-primary/10 text-primary" : "hover:bg-muted text-foreground")
            }
          >
            {thread.title}
            {renderThreadBadge?.(thread)}
          </button>
        ))}
      </div>
    );
  };

  return (
    <aside className="bg-muted/30 flex w-64 flex-col border-e">
      {onNew && (
        <div className="border-b p-3">
          <Button onClick={onNew} className="w-full" size="sm">
            <Plus className="me-1 h-4 w-4" /> {newLabel ?? t("features.assistant.new")}
          </Button>
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-2">
        {threads.length === 0 ? (
          <div className="text-muted-foreground mt-6 text-center text-xs">
            {emptyLabel ?? t("features.assistant.empty_sidebar")}
          </div>
        ) : (
          <>
            {renderSection(t("features.assistant.bucket_today"), groups.today)}
            {renderSection(t("features.assistant.bucket_week"), groups.thisWeek)}
            {renderSection(t("features.assistant.bucket_earlier"), groups.earlier)}
          </>
        )}
      </div>
    </aside>
  );
}
