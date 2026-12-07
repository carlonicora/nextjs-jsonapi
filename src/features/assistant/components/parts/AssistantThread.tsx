"use client";

import { Loader2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useLayoutEffect, useRef } from "react";
import type { AssistantMessageInterface } from "../../../assistant-message/data/AssistantMessageInterface";
import {
  MessageList,
  type AfterMessageRenderer,
  type BesideMessageRenderer,
} from "../../../assistant-message/components/MessageList";
import type { ApprovalActionRenderer, MentionRenderer } from "../../../assistant-message/components/MessageItem";
import { useAssistantContextOptional } from "../../contexts/AssistantContext";
import { AssistantStatusLine } from "./AssistantStatusLine";

interface Props {
  messages: AssistantMessageInterface[];
  sending: boolean;
  status?: string;
  /** Omitted, the thread is read-only: suggested questions render disabled. */
  onSelectFollowUp?: (q: string) => void;
  failedMessageIds?: Set<string>;
  onRetry?: (tempId: string) => void;
  renderApprovalAction?: ApprovalActionRenderer;
  renderMention?: MentionRenderer;
  /** Host slot rendered after each message (see `AfterMessageRenderer`). */
  renderAfterMessage?: AfterMessageRenderer;
  /**
   * Opt-in: content rendered BESIDE each message (see `BesideMessageRenderer`).
   * Given, every row is a two-column grid from `lg` up; omitted, the thread
   * renders exactly as before.
   */
  renderBesideMessage?: BesideMessageRenderer;
  /** Hides the sources panel and the suggested questions under each reply. */
  hideSources?: boolean;
  /**
   * Re-scrolls the newest message into view whenever it changes. A host whose
   * content below the thread changes height after the messages render (a
   * composer swapped for a taller card) passes a key for that content, so the
   * newest message does not end up under it.
   */
  scrollKey?: string;
}

export function AssistantThread({
  messages,
  sending,
  status,
  onSelectFollowUp,
  failedMessageIds,
  onRetry,
  renderApprovalAction,
  renderMention,
  renderAfterMessage,
  renderBesideMessage,
  hideSources = false,
  scrollKey,
}: Props) {
  const t = useTranslations();
  const lastMessageRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const topSentinelRef = useRef<HTMLDivElement>(null);

  // Older pages come from the provider, and only when this thread shows the
  // provider's own message list (a host may render other messages inside one).
  const ctx = useAssistantContextOptional();
  const paging = ctx && ctx.messages === messages ? ctx : null;
  const hasOlderMessages = paging?.hasOlderMessages ?? false;
  const loadingOlderMessages = paging?.loadingOlderMessages ?? false;
  const loadOlderMessages = paging?.loadOlderMessages;

  const newestId = messages.reduce<AssistantMessageInterface | undefined>(
    (newest, m) => (!newest || m.position > newest.position ? m : newest),
    undefined,
  )?.id;

  // `block: "start"` on purpose: the reader should land on the FIRST line of the
  // newest message, not at the end of the thread. Scrolling to the bottom would
  // drop them at the last line of a long answer and force them to scroll back up.
  // Keyed on the newest message (and the host's scrollKey), so prepending older
  // pages never jumps down.
  // The first scroll is instant: it must leave the top of the thread before the
  // older-page observer below starts watching, or opening a thread reads a page.
  const hasScrolledRef = useRef(false);
  useEffect(() => {
    lastMessageRef.current?.scrollIntoView({
      block: "start",
      behavior: hasScrolledRef.current ? "smooth" : "auto",
    });
    if (lastMessageRef.current) hasScrolledRef.current = true;
  }, [newestId, sending, scrollKey]);

  // Prepending a page grows the content above the reader: shift the scroll by
  // the added height so the message they were reading stays where it was.
  const oldestId = messages.reduce<AssistantMessageInterface | undefined>(
    (oldest, m) => (!oldest || m.position < oldest.position ? m : oldest),
    undefined,
  )?.id;
  const scrollHeightBeforeRef = useRef<number | null>(null);
  const previousOldestIdRef = useRef(oldestId);
  useLayoutEffect(() => {
    const el = scrollRef.current;
    const before = scrollHeightBeforeRef.current;
    if (el && before !== null && previousOldestIdRef.current !== oldestId) {
      el.scrollTop += el.scrollHeight - before;
    }
    previousOldestIdRef.current = oldestId;
    scrollHeightBeforeRef.current = null;
  }, [oldestId]);

  // Reaching the top of the thread reads the next older page. Re-created after
  // every page, so a page that still leaves the top in view reads the next one.
  useEffect(() => {
    const root = scrollRef.current;
    const sentinel = topSentinelRef.current;
    if (!root || !sentinel || !hasOlderMessages || loadingOlderMessages || !loadOlderMessages) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        scrollHeightBeforeRef.current = root.scrollHeight;
        void loadOlderMessages();
      },
      { root },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasOlderMessages, loadingOlderMessages, loadOlderMessages, oldestId]);

  return (
    <div ref={scrollRef} className="flex-1 min-w-0 overflow-x-hidden overflow-y-auto px-6 py-5">
      {hasOlderMessages && (
        <div
          ref={topSentinelRef}
          className="flex justify-center pb-3"
          data-testid="assistant-older-messages"
          aria-live="polite"
        >
          {loadingOlderMessages && (
            <Loader2Icon className="h-4 w-4 animate-spin text-muted-foreground" aria-label={t("common.loading")} />
          )}
        </div>
      )}
      <MessageList
        messages={messages}
        onSelectFollowUp={onSelectFollowUp}
        failedMessageIds={failedMessageIds}
        onRetry={onRetry}
        renderApprovalAction={renderApprovalAction}
        renderMention={renderMention}
        lastMessageRef={lastMessageRef}
        renderAfterMessage={renderAfterMessage}
        renderBesideMessage={renderBesideMessage}
        hideSources={hideSources}
      />
      {sending && <AssistantStatusLine status={status} />}
    </div>
  );
}
