"use client";

import {
  type BlockNoteEditor as BlockNoteEditorInstance,
  BlockNoteSchema,
  defaultInlineContentSpecs,
  filterSuggestionItems,
  PartialBlock,
} from "@blocknote/core";
import * as coreLocales from "@blocknote/core/locales";
import {
  createReactInlineContentSpec,
  DefaultReactSuggestionItem,
  getDefaultReactSlashMenuItems,
  SuggestionMenuController,
  SuggestionMenuProps,
  useBlockNoteEditor,
  useCreateBlockNote,
  useExtension,
  useExtensionState,
} from "@blocknote/react";
import { BlockNoteView } from "@blocknote/shadcn";
import "@blocknote/shadcn/style.css";
import {
  AIExtension,
  AIMenuController,
  getAISlashMenuItems,
  getDefaultAIMenuItems,
  PromptSuggestionMenu,
  useAIDictionary,
} from "@blocknote/xl-ai";
import * as aiLocales from "@blocknote/xl-ai/locales";
import "@blocknote/xl-ai/style.css";
import { DefaultChatTransport } from "ai";
import { CheckIcon, LanguagesIcon, SparklesIcon, TypeIcon, WandSparklesIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getPublicApiUrl } from "../../client/config";
import { getClientToken } from "../../client/token";
import { useCurrentUserContextOptional } from "../../contexts";
import { S3Interface } from "../../features/s3/data";
import { S3Service } from "../../features/s3/data/s3.service";
import { UserInterface } from "../../features/user/data";
import { useI18nLocale } from "../../i18n/config";
import { Button } from "../../shadcnui";
import { BlockNoteDiffUtil, BlockNoteWordDiffRendererUtil, cn } from "../../utils";
import { errorToast } from "../errors";
import { BlockNoteAiGenerateAction, generateActionItems } from "./BlockNoteEditorAiActions";
import { BlockNoteEditorFormattingToolbar } from "./BlockNoteEditorFormattingToolbar";
import {
  type BlockNoteCollaboration,
  buildBlockNoteEditorOptions,
  isDocumentEmpty,
  removeTrailingEmptyBlocks as trimTrailingEmptyBlocks,
  resolveEditable,
} from "./blockNoteEditorOptions";
import { BlockNoteEditorMentionHoverCard } from "./BlockNoteEditorMentionHoverCard";
import {
  createMentionInlineContentSpec,
  type MentionNameResolver,
  type MentionResolveFn,
} from "./BlockNoteEditorMentionInlineContent";
import { BlockNoteEditorMentionSuggestionMenu } from "./BlockNoteEditorSuggestionMenuController";
import { withoutPendingMentions } from "./pendingMentions";

/**
 * Lets app code trigger a whole-document AI action from OUTSIDE the editor
 * (a visible button next to the field label, for instance) without owning the
 * BlockNote instance. Delivered through a plain prop, not a React `ref`:
 * `BlockNoteEditorContainer` is a `next/dynamic` import wrapped in
 * `React.memo`, and refs do not pass through that reliably.
 */
export type BlockNoteAiHandle = { invokeAi: (type: BlockNoteAiGenerateAction) => void };

export type BlockNoteAiConfig = {
  endpoint: string;
  entityType: string;
  entityId?: string;
  /** Whole-document actions shown when nothing is selected. Default: ["fill-template"]. */
  actions?: BlockNoteAiGenerateAction[];
};

/**
 * Replaces the editor's `/` menu with the host's own (the Assistant's skill
 * menu). BlockNote keeps one suggestion menu per trigger character, so when
 * this is set the block-type and AI `/` menus are not mounted.
 */
export type BlockNoteSlashSuggestions<T extends DefaultReactSuggestionItem = DefaultReactSuggestionItem> = {
  getItems: (query: string, editor: BlockNoteEditorInstance<any, any, any>) => Promise<T[]>;
  suggestionMenuComponent: React.FC<SuggestionMenuProps<T>>;
};

export type BlockNoteEditorProps = {
  id: string;
  type: string;
  initialContent?: PartialBlock[];
  onChange?: (content: any, isEmpty: boolean, hasUnresolvedDiff: boolean) => void;
  size?: "sm" | "md";
  className?: string;
  markdownContent?: string;
  diffContent?: PartialBlock[];
  placeholder?: string;
  bordered?: boolean;
  /**
   * Storage folder for pasted images, used instead of the current company's
   * `companies/<companyId>/<type>` folder: the image key becomes
   * `<uploadKeyPrefix>/<id>/<file name>`. For platform content edited by users
   * who belong to no company (the blog). Omitted: the company folder, as before.
   */
  uploadKeyPrefix?: string;
  inlineContentSpecs?: Record<string, any>;
  renderOverlays?: (editor: any) => React.ReactNode;
  enableMentions?: boolean;
  disableMentions?: boolean;
  mentionSearchFn?: import("./BlockNoteEditorSuggestionMenuController").MentionSearchFn;
  mentionSearchParams?: Record<string, string>;
  mentionResolveFn?: MentionResolveFn;
  suggestionMenuComponent?: React.FC<SuggestionMenuProps<DefaultReactSuggestionItem>>;
  mentionNameResolver?: MentionNameResolver;
  onWarmMentions?: (blocks: PartialBlock[]) => void;
  /**
   * Set: a mention whose id starts with `new:` (a record not created yet) renders as a chip with
   * this label, and is left out of the blocks handed to `onWarmMentions`.
   */
  pendingMentionLabel?: string;
  aiConfig?: BlockNoteAiConfig;
  // When the editor is inside a bounded flex column (parent gives it a real
  // height via flex-1+min-h-0), set this so `.bn-container` shrinks to that
  // height and scrolls internally. Without it the editor grows to fit its
  // content and pushes the surrounding form to scroll instead.
  stretch?: boolean;
  // Gates AI on top of `aiConfig` (credit availability, etc.). Defaults to
  // true so existing callers that only pass `aiConfig` are unaffected. When
  // false, the AI toolbar button and AI slash items are hidden, the editor
  // falls back to the plain slash menu, an open AI menu or run is closed, and
  // no AI request is sent. The AI extension itself stays: toggling this never
  // rebuilds the editor, so unsaved text survives credits running out.
  aiEnabled?: boolean;
  // Filled with a {@link BlockNoteAiHandle} while the editor is mounted and AI
  // is on, so a control outside the editor can run a whole-document AI action.
  // Cleared on unmount and whenever AI is unavailable.
  aiHandleRef?: React.MutableRefObject<BlockNoteAiHandle | null>;
  /**
   * Live co-editing (Yjs). When set, the Yjs document is the content: used
   * instead of `initialContent`/`onChange`. Changing `collaboration.fragment`
   * rebuilds the editor.
   */
  collaboration?: BlockNoteCollaboration;
  /** true: image uploads are off (no paste/drop upload, no upload tab). */
  disableUploads?: boolean;
  /**
   * Overrides the default `onChange !== undefined` editability, e.g. for a
   * collaborative editor, which has no `onChange`.
   */
  editable?: boolean;
  /** Custom `/` menu; absent, the editor keeps its block-type (and AI) `/` menu. */
  slashSuggestions?: BlockNoteSlashSuggestions<any>;
};

const createDiffActionsInlineContentSpec = (
  handleAcceptChange: (diffId: string) => void,
  handleRejectChange: (diffId: string) => void,
  labels: { accept: string; reject: string },
) => {
  return createReactInlineContentSpec(
    {
      type: "diffActions",
      propSchema: {
        diffIds: {
          default: "",
        },
      },
      content: "none",
    },
    {
      render: (props) => {
        const diffIds = props.inlineContent.props.diffIds;

        return (
          <span className="diff-actions-container mx-2 inline-flex items-center gap-1 align-middle">
            <Button
              title={labels.accept}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                diffIds.split(",").forEach((id: string) => handleAcceptChange(id.trim()));
              }}
            >
              <CheckIcon className="text-success h-3 w-3" />
            </Button>
            <Button
              title={labels.reject}
              className="mx-2 p-0"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                diffIds.split(",").forEach((id: string) => handleRejectChange(id.trim()));
              }}
            >
              <XIcon className="text-destructive h-3 w-3" />
            </Button>
          </span>
        );
      },
    },
  );
};

/**
 * Custom AI menu wrapper. Surfaces our backend-driven action items
 * (Improve Writing, Fix Spelling) above the free-form prompt input.
 *
 * Why a custom wrapper instead of `<AIMenu items={…}>` with the BlockNote
 * defaults: BlockNote's `PromptSuggestionMenu` hijacks Enter to pick the
 * highlighted item whenever `items.length > 0`. We gate items on
 *   - status === "user-input"
 *   - editor has a selection
 *   - prompt input is empty
 * so the moment the user types, items disappear and Enter falls back to
 * free-form submission. Outside `user-input` (review / error states) we
 * keep BlockNote's default review buttons (accept/revert/retry/cancel).
 *
 * Each custom item passes a `type` discriminator on `chatRequestOptions.body`.
 * That field flows through `chat.sendMessage(msg, opts)` to the transport's
 * `prepareSendMessagesRequest({messages, body})` (see types.ts in
 * `@blocknote/xl-ai` — `ChatRequestOptions = Parameters<Chat["sendMessage"]>[1]`).
 * The backend dispatcher reads `body.type` and routes to a per-type handler
 * with its own canonical prompt. NO prompt text lives in this file.
 */
function NarrAIMenu({ actions }: { actions?: BlockNoteAiGenerateAction[] }) {
  const t = useTranslations();
  const editor = useBlockNoteEditor();
  const ai = useExtension(AIExtension);
  const dict = useAIDictionary();
  const status = useExtensionState(AIExtension, {
    selector: (s) => (s.aiMenuState !== "closed" ? s.aiMenuState.status : "closed"),
  });
  const [prompt, setPrompt] = useState("");
  // Set by items that pre-fill the input (Translate) so handleSubmit knows
  // which `type` to attach when the user submits the captured text. Cleared
  // after submit or on status change.
  const pendingTypeRef = useRef<string | null>(null);

  useEffect(() => {
    if (status === "ai-writing" || status === "user-reviewing" || status === "error" || status === "closed") {
      setPrompt("");
      pendingTypeRef.current = null;
    }
  }, [status]);

  // Selection-edit ops operate per-block. If the user's selection only
  // covers part of a block (cursor mid-paragraph dragged to mid-next), the
  // rewrite would silently replace the WHOLE containing blocks — beyond
  // what the user highlighted. Expand the selection to whole-block bounds
  // BEFORE invokeAI so the user sees exactly what will be rewritten.
  const expandSelectionToBlocks = useCallback(() => {
    const sel = editor.getSelection?.();
    const blocks = (sel as any)?.blocks;
    if (!Array.isArray(blocks) || blocks.length === 0) return;
    const first = blocks[0];
    const last = blocks[blocks.length - 1];
    try {
      (editor as any).setSelection?.(first, last);
    } catch {
      // If BlockNote's setSelection signature changes, fail silently — the
      // backend still operates per-block, so we just lose the visual hint.
    }
  }, [editor]);

  const items = useMemo(() => {
    // Outside user-input (reviewing / error), use BlockNote's default
    // review buttons (accept/revert/retry/cancel). Need to wrap onItemClick
    // because the default items expect a setPrompt argument.
    if (status !== "user-input") {
      return getDefaultAIMenuItems(editor, status).map((item) => ({
        ...item,
        onItemClick: () => item.onItemClick(setPrompt),
      }));
    }
    const hasSelection = editor.getSelection() !== undefined;
    const hasTyped = prompt.trim().length > 0;
    // Once the user starts typing, hide all items so Enter submits the
    // free-form (or pending-type) prompt instead of being hijacked.
    if (hasTyped) return [];

    const invokeGenerate = (type: BlockNoteAiGenerateAction) => {
      void ai.invokeAI({
        userPrompt: type,
        useSelection: false,
        chatRequestOptions: { body: { type } },
      });
    };
    // Whole-document items are shown in BOTH contexts (with and without
    // selection) because they operate on the whole document — they ignore any
    // active selection. Listed first so the first one is the
    // default-highlighted item.
    const generateItems = generateActionItems(actions, invokeGenerate, t);

    if (hasSelection) {
      // Selection-edit items + the always-available whole-document items.
      // Each selection item invokes ai.invokeAI with chatRequestOptions
      // carrying the `type` body field. The userPrompt is a short tag — the
      // backend ignores it and uses the canonical prompt for the type instead.
      return [
        ...generateItems,
        {
          key: "improve_writing",
          title: t("ui.editor.ai.improve_writing"),
          aliases: ["improve", "rewrite", "polish"],
          icon: <SparklesIcon size={18} />,
          size: "small" as const,
          onItemClick: () => {
            expandSelectionToBlocks();
            void ai.invokeAI({
              userPrompt: "improve-writing",
              useSelection: true,
              chatRequestOptions: { body: { type: "improve-writing" } },
            });
          },
        },
        {
          key: "fix_spelling",
          title: t("ui.editor.ai.fix_spelling"),
          aliases: ["spelling", "grammar", "typo"],
          icon: <TypeIcon size={18} />,
          size: "small" as const,
          onItemClick: () => {
            expandSelectionToBlocks();
            void ai.invokeAI({
              userPrompt: "fix-spelling",
              useSelection: true,
              chatRequestOptions: { body: { type: "fix-spelling" } },
            });
          },
        },
        {
          key: "translate",
          title: t("ui.editor.ai.translate"),
          aliases: ["translate", "language"],
          icon: <LanguagesIcon size={18} />,
          size: "small" as const,
          // Pre-fills the input with a placeholder. User appends/replaces
          // with the target language and submits via Enter. handleSubmit
          // reads pendingTypeRef and forwards `type: "translate"`. We
          // expand the selection now so the user sees the scope before
          // typing the language — handleSubmit doesn't re-expand.
          onItemClick: () => {
            expandSelectionToBlocks();
            pendingTypeRef.current = "translate";
            setPrompt(t("ui.editor.ai.translate_prefill"));
          },
        },
        {
          key: "simplify",
          title: t("ui.editor.ai.simplify"),
          aliases: ["simplify", "easier", "plain"],
          icon: <WandSparklesIcon size={18} />,
          size: "small" as const,
          onItemClick: () => {
            expandSelectionToBlocks();
            void ai.invokeAI({
              userPrompt: "simplify",
              useSelection: true,
              chatRequestOptions: { body: { type: "simplify" } },
            });
          },
        },
      ];
    }

    // No selection (the /ai slash menu path): just the whole-document items.
    // Free-form typing still works — once the user types, items hide and
    // Enter submits with no type (backend defaults to fill-template).
    return generateItems;
  }, [editor, status, prompt, ai, expandSelectionToBlocks, actions, t]);

  const handleSubmit = useCallback(
    async (userPrompt: string) => {
      if (!userPrompt.trim()) return;
      const pendingType = pendingTypeRef.current;
      pendingTypeRef.current = null;
      const body = pendingType ? { type: pendingType } : undefined;
      await ai.invokeAI({
        userPrompt,
        useSelection: editor.getSelection() !== undefined,
        ...(body ? { chatRequestOptions: { body } } : {}),
      });
    },
    [ai, editor],
  );

  const placeholder =
    status === "thinking"
      ? dict.ai_menu.status.thinking
      : status === "ai-writing"
        ? dict.ai_menu.status.editing
        : status === "error"
          ? dict.ai_menu.status.error
          : dict.ai_menu.input_placeholder;

  const disabled = status === "thinking" || status === "ai-writing";

  return (
    <PromptSuggestionMenu
      items={items}
      onManualPromptSubmit={handleSubmit}
      promptText={prompt}
      onPromptTextChange={setPrompt}
      placeholder={placeholder}
      disabled={disabled}
      icon={
        <div className="bn-combobox-icon">
          <SparklesIcon size={16} />
        </div>
      }
    />
  );
}

export default function BlockNoteEditor({
  id,
  type,
  initialContent,
  onChange,
  size,
  className,
  markdownContent,
  diffContent,
  placeholder,
  bordered,
  uploadKeyPrefix,
  inlineContentSpecs,
  renderOverlays,
  enableMentions,
  disableMentions,
  mentionSearchFn,
  mentionSearchParams,
  mentionResolveFn,
  suggestionMenuComponent,
  mentionNameResolver,
  onWarmMentions,
  pendingMentionLabel,
  aiConfig,
  stretch,
  aiEnabled = true,
  aiHandleRef,
  collaboration,
  disableUploads,
  editable,
  slashSuggestions,
}: BlockNoteEditorProps): React.JSX.Element {
  const isEditable = resolveEditable({ editable, onChange });
  const t = useTranslations();
  const locale = useI18nLocale();
  const { resolvedTheme } = useTheme();
  // Optional on purpose: a host app may mount its own user context instead of
  // this package's, and the editor already degrades without a company — image
  // upload reports it (`uploadImage`) and the AI transport simply omits the
  // company header. Throwing here would take the whole page down instead.
  const company = useCurrentUserContextOptional<UserInterface>()?.company ?? null;

  const [acceptedChanges, setAcceptedChanges] = useState<Set<string>>(new Set());
  const [rejectedChanges, setRejectedChanges] = useState<Set<string>>(new Set());

  const editorRef = useRef<HTMLDivElement>(null);

  // Ensure side menu buttons don't trigger form submission
  useEffect(() => {
    if (!editorRef.current) return;
    const setButtonTypes = () => {
      editorRef.current?.querySelectorAll(".bn-side-menu button").forEach((btn) => {
        if (!btn.getAttribute("type")) {
          btn.setAttribute("type", "button");
        }
      });
    };
    const observer = new MutationObserver(setButtonTypes);
    observer.observe(editorRef.current, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  const handleAcceptChange = useCallback((diffId: string) => {
    setAcceptedChanges((prev) => new Set([...prev, diffId]));
    setRejectedChanges((prev) => {
      const newSet = new Set(prev);
      newSet.delete(diffId);
      return newSet;
    });
  }, []);

  const handleRejectChange = useCallback((diffId: string) => {
    setRejectedChanges((prev) => new Set([...prev, diffId]));
    setAcceptedChanges((prev) => {
      const newSet = new Set(prev);
      newSet.delete(diffId);
      return newSet;
    });
  }, []);

  const DiffActionsInlineContent = useMemo(
    () =>
      createDiffActionsInlineContentSpec(handleAcceptChange, handleRejectChange, {
        accept: t("ui.editor.accept_change"),
        reject: t("ui.editor.reject_change"),
      }),
    [handleAcceptChange, handleRejectChange, t],
  );

  const mentionSpec = useMemo(
    () => createMentionInlineContentSpec(mentionResolveFn, disableMentions, mentionNameResolver, pendingMentionLabel),
    [disableMentions, mentionResolveFn, mentionNameResolver, pendingMentionLabel],
  );

  const schema = useMemo(
    () =>
      BlockNoteSchema.create({
        inlineContentSpecs: {
          ...defaultInlineContentSpecs,
          diffActions: DiffActionsInlineContent,
          mention: mentionSpec,
          ...inlineContentSpecs,
        },
      } as any),
    [DiffActionsInlineContent, mentionSpec, inlineContentSpecs],
  );

  const docRef = useRef<{ getDoc: () => any[] }>({ getDoc: () => [] });
  // Selection getter used by the AI transport to attach `selectionBlocks` to
  // the outgoing request metadata. Populated in a useEffect once the editor
  // instance exists; reads the current BlockNote selection on every send.
  const selectionRef = useRef<{ getSelectedBlocks: () => any[] }>({ getSelectedBlocks: () => [] });

  // Callers pass `aiConfig` as an inline object, the company arrives after the
  // first render and `aiEnabled` flips with credits, so none of them may key
  // the AI extension: every new extension means a new editor, which restarts
  // from `initialContent` and drops unsaved text. The transport and the outside
  // handle read them through this ref at send time.
  const aiRequestRef = useRef({ aiConfig, companyId: company?.id, aiEnabled });
  useEffect(() => {
    aiRequestRef.current = { aiConfig, companyId: company?.id, aiEnabled };
  });

  const hasAiConfig = !!aiConfig;
  const aiEndpoint = aiConfig?.endpoint;
  const aiExtension = useMemo(() => {
    if (!hasAiConfig || !aiEndpoint) return undefined;
    const base = getPublicApiUrl();
    const url = new URL(aiEndpoint, base.endsWith("/") ? base : base + "/").toString();
    return AIExtension({
      transport: new DefaultChatTransport({
        api: url,
        credentials: "include",
        headers: async () => {
          const headers: Record<string, string> = { "x-language": locale };
          const token = await getClientToken();
          if (token) headers["Authorization"] = `Bearer ${token}`;
          const companyId = aiRequestRef.current.companyId;
          if (companyId) headers["x-companyid"] = companyId;
          return headers;
        },
        prepareSendMessagesRequest: ({ messages, body }: any) => {
          // Last guard before the network: AI switched off while a request was
          // being started never reaches the endpoint. Throwing here puts the
          // AI menu in its error state instead of sending.
          if (!aiRequestRef.current.aiEnabled) throw new Error("AI is disabled");
          const latestAiConfig = aiRequestRef.current.aiConfig;
          let lastUserIdx = -1;
          for (let i = messages.length - 1; i >= 0; i--) {
            if (messages[i]?.role === "user") {
              lastUserIdx = i;
              break;
            }
          }
          const selectedBlocks = selectionRef.current.getSelectedBlocks();
          const augmented = messages.map((m: any, i: number) =>
            i === lastUserIdx
              ? {
                  ...m,
                  metadata: {
                    ...(m.metadata ?? {}),
                    entityType: latestAiConfig?.entityType,
                    entityId: latestAiConfig?.entityId,
                    blocks: docRef.current.getDoc(),
                    selectionBlocks: selectedBlocks,
                  },
                }
              : m,
          );
          return { body: { ...(body ?? {}), messages: augmented } };
        },
      }),
    });
  }, [hasAiConfig, aiEndpoint, locale]);

  const uploadImage = useCallback(
    async (file: File): Promise<string> => {
      if (!company && !uploadKeyPrefix) {
        errorToast({
          title: t(`common.errors.upload`),
          error: t(`common.errors.upload_description`),
        });
        throw new Error(t(`common.errors.upload`));
      }

      const fileType = file.type;
      const key = uploadKeyPrefix
        ? `${uploadKeyPrefix}/${id}/${file.name}`
        : `companies/${company!.id}/${type}/${id}/${file.name}`;

      const s3: S3Interface = await S3Service.getPreSignedUrl({
        key: key,
        contentType: fileType,
        isPublic: true,
      });

      await fetch(s3.url, {
        method: "PUT",
        headers: s3.headers,
        body: file,
      });

      const signedImage: S3Interface = await S3Service.getSignedUrl({
        key: key,
        isPublic: true,
      });

      return signedImage.url;
    },
    [company, id, t, type, uploadKeyPrefix],
  );

  // Utility: Remove trailing empty blocks for read-only display
  const removeTrailingEmptyBlocks = useCallback(
    (blocks: PartialBlock[]): PartialBlock[] => {
      if (!blocks || blocks.length === 0) return blocks;

      // Only remove trailing empty blocks in read-only mode
      if (onChange !== undefined) return blocks;

      return trimTrailingEmptyBlocks(blocks);
    },
    [onChange],
  );

  const processedContent = useMemo(() => {
    if (diffContent && initialContent) {
      try {
        const diffResult = BlockNoteDiffUtil.diff(initialContent, diffContent);
        const renderedDiff = BlockNoteWordDiffRendererUtil.renderWordDiffs(
          diffResult.blocks,
          handleAcceptChange,
          handleRejectChange,
          acceptedChanges,
          rejectedChanges,
        );
        return removeTrailingEmptyBlocks(renderedDiff);
      } catch (_error) {
        return initialContent && Array.isArray(initialContent) && initialContent.length > 0
          ? removeTrailingEmptyBlocks(initialContent)
          : [];
      }
    }

    if (!initialContent) {
      return [];
    }

    if (!Array.isArray(initialContent)) {
      return [];
    }

    return initialContent.length > 0 ? removeTrailingEmptyBlocks(initialContent) : [];
  }, [
    initialContent,
    diffContent,
    handleAcceptChange,
    handleRejectChange,
    acceptedChanges,
    rejectedChanges,
    removeTrailingEmptyBlocks,
  ]);

  const validatedInitialContent = useMemo(() => {
    if (processedContent && Array.isArray(processedContent) && processedContent.length > 0) {
      const validatedContent = processedContent.filter((block) => {
        if (!block || typeof block !== "object") return false;
        if (!(block as any).type) return false;
        return true;
      });
      return validatedContent.length > 0 ? (validatedContent as PartialBlock[]) : undefined;
    }
    return undefined;
  }, [processedContent]);

  // BlockNote's own UI text (slash menu, toolbar, AI menu) in the active
  // language; English when BlockNote has no dictionary for it.
  const language = locale.split("-")[0];
  const coreDictionary = (coreLocales as Record<string, typeof coreLocales.en>)[language] ?? coreLocales.en;
  const aiDictionary = (aiLocales as Record<string, typeof aiLocales.en>)[language] ?? aiLocales.en;

  const editor = useCreateBlockNote(
    useMemo(
      () =>
        buildBlockNoteEditorOptions({
          placeholder: placeholder || t(`common.blocknote.placeholder`),
          schema,
          initialContent: validatedInitialContent,
          uploadFile: uploadImage,
          disableUploads,
          aiExtension,
          coreDictionary,
          aiDictionary,
          collaboration,
        }),
      [
        placeholder,
        t,
        schema,
        validatedInitialContent,
        uploadImage,
        disableUploads,
        aiExtension,
        coreDictionary,
        aiDictionary,
        collaboration,
      ],
    ),
    // useCreateBlockNote memoises on THIS list, not on the options' identity
    // (@blocknote/react: useMemo(() => BlockNoteEditor.create(options), deps),
    // deps defaulting to []). Without it the editor keeps the extensions of its
    // first render: AI config arriving later (user loaded after mount)
    // rendered the AI UI over an editor with no AIExtension, and BlockNote's
    // useExtension threw "Extension not found". The other options keep their
    // first-render values, as before. `aiEnabled` is deliberately not here.
    // A new Yjs fragment (another document) needs a new editor bound to it.
    [aiExtension, collaboration?.fragment],
  );

  // Every AI surface keys off the editor actually rendered, never off the
  // props: those can disagree with the options that editor was created with.
  // `aiEnabled` then hides that UI without touching the editor.
  const hasAiExtension = !!editor.getExtension(AIExtension);
  const aiActive = hasAiExtension && aiEnabled;

  // AI switched off while its menu is open or a run is streaming: hiding the
  // AIMenuController alone would leave the editor read-only (openAIMenuAtBlock
  // sets isEditable = false) and the AI suggestions in the document. Stop the
  // request, then reject the suggestions, or just close an idle prompt menu.
  useEffect(() => {
    if (aiEnabled || !hasAiExtension) return;
    const ai = editor.getExtension(AIExtension);
    if (!ai) return;
    const dismiss = async () => {
      const menu = ai.store.state.aiMenuState;
      if (menu === "closed") return;
      if (menu.status === "thinking" || menu.status === "ai-writing") await ai.abort("AI disabled");
      const after = ai.store.state.aiMenuState;
      if (after === "closed") return;
      if (after.status === "user-input") ai.closeAIMenu();
      else ai.rejectChanges();
    };
    dismiss().catch((error) => console.error("Closing the AI menu failed:", error));
  }, [aiEnabled, hasAiExtension, editor]);

  // Publish the outside-the-editor AI trigger. `editor.getExtension(AIExtension)`
  // is BlockNote 0.54's documented lookup by extension factory (core's
  // `getExtension` resolves a function argument through `extensionFactories`),
  // so the instance is reachable without the `useExtension` hook that only
  // works inside the BlockNote context (NarrAIMenu). The menu MUST be opened
  // first: `invokeAI` routes every status update through `setAIResponseStatus`,
  // which is a no-op while `aiMenuState === "closed"` — without the open menu
  // the request runs but the accept / reject UI never appears.
  useEffect(() => {
    if (!aiHandleRef) return;
    if (!aiActive) {
      aiHandleRef.current = null;
      return;
    }
    aiHandleRef.current = {
      invokeAi: (type: BlockNoteAiGenerateAction) => {
        // A caller may hold the handle across the render that turns AI off.
        if (!aiRequestRef.current.aiEnabled) return;
        const ai = editor.getExtension(AIExtension);
        if (!ai) return;
        editor.focus();
        const blocks = editor.document;
        const anchor = blocks?.[blocks.length - 1];
        if (anchor?.id) ai.openAIMenuAtBlock(anchor.id);
        void ai.invokeAI({
          userPrompt: type,
          useSelection: false,
          chatRequestOptions: { body: { type } },
        });
      },
    };
    return () => {
      aiHandleRef.current = null;
    };
  }, [aiHandleRef, aiActive, editor]);

  // Tracks the hash of the document the editor itself just emitted via onChange.
  // The sync effect below uses it to skip replaceBlocks when the parent's
  // initialContent is just an echo of our own emission (form-controlled flow).
  const lastEmittedHashRef = useRef<string | null>(null);

  // Whether the parent's copy of the text is empty: the content it handed in, then each change
  // reported to it. A change from empty to still empty is not reported: BlockNote emits one when an
  // empty editor mounts (its trailing empty paragraph), and reported it became a save of nothing on
  // every view of a page with an empty field.
  const processedContentRef = useRef<any[]>([]);
  const parentKnowsEmptyRef = useRef<boolean | null>(null);

  // The document the editor holds right after loading the parent's text, until the first change
  // that differs from it. Loading text BlockNote stores in a fuller shape (block ids, default props,
  // children: text written by the server, an import, the API) emits a change of the same text.
  // Reported, it became a save on every view of such a page, and offline a queued change.
  const loadedHashRef = useRef<string | null>(null);
  // True while replaceBlocks loads the parent's text: BlockNote fires onChange synchronously
  // inside it, before loadedHashRef can be set.
  const loadingFromParentRef = useRef(false);

  const handleChange = useCallback(async () => {
    if (!onChange) return;
    const newBlocks = editor.document;
    const newHash = JSON.stringify(newBlocks);
    if (loadingFromParentRef.current) {
      lastEmittedHashRef.current = newHash;
      return;
    }
    if (loadedHashRef.current !== null) {
      if (newHash === loadedHashRef.current) {
        lastEmittedHashRef.current = newHash;
        return;
      }
      loadedHashRef.current = null;
    }
    lastEmittedHashRef.current = newHash;
    const isEmpty = isDocumentEmpty(newBlocks);
    const wasEmpty = parentKnowsEmptyRef.current ?? isDocumentEmpty(processedContentRef.current);
    if (isEmpty && wasEmpty) return;
    parentKnowsEmptyRef.current = isEmpty;

    function hasUnresolvedDiffsRecursive(block: any): boolean {
      if (!block || typeof block !== "object") return false;
      let diffId = undefined;
      if (block.props && block.props.diffId) diffId = block.props.diffId;
      if (!diffId && block.attrs && block.attrs.diffId) diffId = block.attrs.diffId;
      if (diffId && !acceptedChanges.has(diffId) && !rejectedChanges.has(diffId)) {
        return true;
      }

      if (block.content) {
        const contentArr = Array.isArray(block.content) ? block.content : [block.content];
        for (const inline of contentArr) {
          if (inline && typeof inline === "object") {
            if (inline.type === "diffActions" && inline.props && inline.props.diffIds) {
              const ids =
                typeof inline.props.diffIds === "string" ? inline.props.diffIds.split(",") : inline.props.diffIds;
              for (const id of ids) {
                const trimmed = (id || "").toString().trim();
                if (trimmed && !acceptedChanges.has(trimmed) && !rejectedChanges.has(trimmed)) {
                  return true;
                }
              }
            }
            if (inline.props && inline.props.diffId) {
              const diffIdInline = inline.props.diffId;
              if (diffIdInline && !acceptedChanges.has(diffIdInline) && !rejectedChanges.has(diffIdInline)) {
                return true;
              }
            }
            if (inline.children && Array.isArray(inline.children)) {
              for (const child of inline.children) {
                if (hasUnresolvedDiffsRecursive(child)) return true;
              }
            }
          }
        }
      }
      if (Array.isArray(block.children)) {
        for (const child of block.children) {
          if (hasUnresolvedDiffsRecursive(child)) return true;
        }
      }
      return false;
    }

    let hasUnresolvedDiff = false;
    if (Array.isArray(newBlocks)) {
      hasUnresolvedDiff = newBlocks.some((block: any) => hasUnresolvedDiffsRecursive(block));
    }

    onChange(newBlocks, isEmpty, hasUnresolvedDiff);
  }, [editor, onChange, id, acceptedChanges, rejectedChanges]);

  processedContentRef.current = processedContent as any[];
  // A diff render (the suggested changes, or the text after an accept or a reject) is not the
  // parent's text: the parent learns it, and whether changes are unresolved, from the change
  // BlockNote emits when it loads it.
  const rendersDiffRef = useRef(false);
  rendersDiffRef.current = !!(diffContent && initialContent);

  // Utility: deep equality for arrays of blocks
  const areBlocksEqual = (a: any[], b: any[]): boolean => {
    return JSON.stringify(a) === JSON.stringify(b);
  };

  // Only initialize from markdownContent once per value, and only if different
  const hasInitializedFromMarkdown = useRef<string | null>(null);
  useEffect(() => {
    const updateContent = async (markdown: string) => {
      const blocks = await editor.tryParseMarkdownToBlocks(markdown);
      if (!areBlocksEqual(blocks, editor.document)) {
        editor.replaceBlocks(editor.document, blocks);
      }
    };

    if (markdownContent && hasInitializedFromMarkdown.current !== markdownContent) {
      hasInitializedFromMarkdown.current = markdownContent;
      updateContent(markdownContent).then(() => handleChange());
    }
  }, [markdownContent, editor]);

  // Update editor content when diff content changes, but only if different
  // Prevent unnecessary replaceBlocks calls that reset scroll/cursor.
  const previousContentHashRef = useRef<string | null>(null);
  useEffect(() => {
    if (!processedContent || !editor) return;
    // A collaborative editor's content IS the shared Yjs document: it has no initialContent,
    // so processedContent is [] and replaceBlocks would wipe the document it just loaded,
    // and that wipe would be synced to every other writer and stored.
    if (collaboration) return;
    const hash = JSON.stringify(processedContent);
    if (previousContentHashRef.current === hash) return; // no changes
    // New content from the parent: that is now the text it knows.
    parentKnowsEmptyRef.current = isDocumentEmpty(processedContent as any[]);
    // Skip replaceBlocks when the new initialContent is just an echo of what
    // the editor itself emitted. Without this, a form-controlled parent
    // (FormBlockNote) round-trips field.value back as initialContent on every
    // keystroke and triggers replaceBlocks, which resets the cursor and can
    // strip just-inserted inline content like mentions.
    if (lastEmittedHashRef.current === hash) {
      previousContentHashRef.current = hash;
      return;
    }
    const currentHash = JSON.stringify(editor.document);
    if (currentHash === hash) {
      previousContentHashRef.current = hash;
      return; // already in sync
    }
    if (rendersDiffRef.current) {
      loadedHashRef.current = null;
      editor.replaceBlocks(editor.document, processedContent as PartialBlock[]);
      previousContentHashRef.current = hash;
      return;
    }
    loadingFromParentRef.current = true;
    try {
      editor.replaceBlocks(editor.document, processedContent as PartialBlock[]);
    } finally {
      loadingFromParentRef.current = false;
    }
    // The parent's text, as BlockNote now holds it: a change of the same text emitted after the
    // load is not an edit either.
    loadedHashRef.current = JSON.stringify(editor.document);
    previousContentHashRef.current = hash;
  }, [processedContent, editor, collaboration]);

  useEffect(() => {
    if (!onWarmMentions || !initialContent || !Array.isArray(initialContent) || initialContent.length === 0) return;
    onWarmMentions(pendingMentionLabel ? (withoutPendingMentions(initialContent) as PartialBlock[]) : initialContent);
  }, [onWarmMentions, initialContent, pendingMentionLabel]);

  useEffect(() => {
    docRef.current.getDoc = () => editor?.document ?? [];
    selectionRef.current.getSelectedBlocks = () => {
      const sel = editor?.getSelection?.();
      const blocks = (sel as any)?.blocks;
      return Array.isArray(blocks) ? blocks : [];
    };
  }, [editor]);

  // Handle audio received from whisper transcription
  const _handleAudioReceived = useCallback(
    (message: string) => {
      try {
        // Ensure the editor has focus
        const editorElement = editorRef.current?.querySelector('[contenteditable="true"]') as HTMLElement;
        if (editorElement && document.activeElement !== editorElement) {
          editorElement.focus();
        }

        // Insert the transcribed text at the current cursor position
        editor.insertInlineContent(message);
      } catch (error) {
        console.error("Error inserting transcribed text:", error);
        // Fallback: try to insert at the end of the document
        try {
          const blocks = editor.document;
          if (blocks.length > 0) {
            const lastBlock = blocks[blocks.length - 1];
            editor.setTextCursorPosition(lastBlock.id, "end");
            editor.insertInlineContent(message);
          }
        } catch (fallbackError) {
          console.error("Fallback insertion also failed:", fallbackError);
        }
      }
    },
    [editor],
  );

  // Stable identity: BlockNote reloads the menu items whenever getItems changes,
  // so a new function per render would reload them in a loop.
  const slashGetItems = useCallback(
    (query: string) => (slashSuggestions ? slashSuggestions.getItems(query, editor) : Promise.resolve([])),
    [slashSuggestions, editor],
  );

  return (
    <div
      ref={editorRef}
      className={cn(
        bordered ? "rounded-md border border-input bg-input/20 dark:bg-input/30" : "",
        "flex flex-col w-full",
        // Pin BlockNote's font-size so it doesn't jump from 14→16px when the
        // xl-ai AIMenu mounts. The shadcn theme sets `.bn-default-styles {
        // font-size: 16px }` explicitly; outside AI mode the form's text-sm
        // wins via cascade, but ForkYDocExtension re-evaluates the style
        // context on AI activation and the explicit 16px takes over.
        // Phone: an editable field types at 16px, or iPhone Safari zooms the
        // page in on focus. The two ranges never overlap, so neither depends on
        // CSS source order to win.
        isEditable
          ? "md:[&_.bn-default-styles]:!text-sm max-md:[&_.bn-default-styles]:!text-base"
          : "[&_.bn-default-styles]:!text-sm",
        className,
      )}
    >
      <BlockNoteView
        editor={editor}
        onChange={handleChange}
        editable={isEditable}
        formattingToolbar={false}
        slashMenu={!aiActive && !slashSuggestions}
        // Follow the app theme: hardcoding "light" leaves dark (light-theme)
        // text on the dark card, which is nearly unreadable in dark mode.
        theme={resolvedTheme === "dark" ? "dark" : "light"}
        // `className` is applied by BlockNote to both the main `.bn-container`
        // AND `editor.portalElement` (the floating-UI portal root). Gate `p-4`
        // on `.bn-container` so it doesn't add padding to the empty portal
        // element and produce a phantom scrollbar on the wrapper.
        className={cn(
          "BlockNoteView flex-1",
          isEditable && "[&.bn-container]:p-4",
          // In stretch mode the parent chain caps our height via flex; without
          // these two classes the `.bn-container` keeps `min-height: auto`
          // (its content's intrinsic height) and pushes the bordered wrapper
          // — and the surrounding EditorSheet form — to scroll instead of
          // scrolling internally.
          isEditable && stretch && "[&.bn-container]:min-h-0 [&.bn-container]:overflow-y-auto",
          // Phone — these reach the floating menus because BlockNote puts this
          // className on its portal root too. The formatting toolbar (~450px)
          // scrolls sideways instead of losing alignment and link off-screen;
          // the slash menu is capped to the screen and drops its keyboard
          // shortcut badges, which mean nothing on a touch screen.
          "max-md:[&_.bn-formatting-toolbar]:max-w-[calc(100vw-1rem)] max-md:[&_.bn-formatting-toolbar]:overflow-x-auto max-md:[&_.bn-formatting-toolbar>*]:shrink-0",
          "max-md:[&_.bn-suggestion-menu]:max-w-[calc(100vw-1rem)] max-md:[&_.bn-suggestion-menu_[role=option]>[data-position=right]]:hidden",
          size === "sm" && "small",
        )}
      >
        <BlockNoteEditorFormattingToolbar showAI={aiActive} />
        {enableMentions && mentionSearchFn && (
          <BlockNoteEditorMentionSuggestionMenu
            editor={editor}
            mentionSearchFn={mentionSearchFn}
            mentionSearchParams={mentionSearchParams}
            suggestionMenuComponent={suggestionMenuComponent}
          />
        )}
        {renderOverlays?.(editor)}
        {enableMentions && mentionResolveFn && (
          <BlockNoteEditorMentionHoverCard containerRef={editorRef} mentionResolveFn={mentionResolveFn} />
        )}
        {slashSuggestions && (
          <SuggestionMenuController
            triggerCharacter="/"
            getItems={slashGetItems}
            suggestionMenuComponent={slashSuggestions.suggestionMenuComponent}
          />
        )}
        {aiActive && !slashSuggestions && (
          <SuggestionMenuController
            triggerCharacter="/"
            getItems={async (query: string) =>
              filterSuggestionItems([...getDefaultReactSlashMenuItems(editor), ...getAISlashMenuItems(editor)], query)
            }
          />
        )}
        {aiActive && <AIMenuController aiMenu={() => <NarrAIMenu actions={aiConfig?.actions} />} />}
      </BlockNoteView>
    </div>
  );
}
