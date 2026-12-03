import { render } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { withoutPendingMentions } from "../pendingMentions";

/**
 * The editor's warm-up of mention names must never see a `new:` id (a record the assistant has not
 * created yet): the app would look it up and mark it missing. Mocks as in
 * BlockNoteEditor.empty-change.spec.tsx, trimmed to what a mount needs.
 */
vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("next-themes", () => ({ useTheme: () => ({ resolvedTheme: "light" }) }));
vi.mock("../../../i18n/config", () => ({ useI18nLocale: () => "en" }));
vi.mock("../../../client/config", () => ({ getPublicApiUrl: () => "http://api.test/" }));
vi.mock("../../../client/token", () => ({ getClientToken: async () => "token" }));
vi.mock("../../../contexts", () => ({ useCurrentUserContextOptional: () => undefined }));

vi.mock("@blocknote/react", async () => {
  const React = await import("react");
  const EditorContext = React.createContext<any>(null);
  return {
    EditorContext,
    createReactInlineContentSpec: (config: unknown) => ({ config }),
    getDefaultReactSlashMenuItems: () => [],
    SuggestionMenuController: () => null,
    useBlockNoteEditor: () => React.useContext(EditorContext),
    useExtension: () => undefined,
    useExtensionState: () => "closed",
    useCreateBlockNote: (_options: unknown, deps: React.DependencyList = []) =>
      React.useMemo(() => {
        const editor = {
          document: [] as any[],
          replaceBlocks: (_old: unknown, blocks: any[]) => {
            editor.document = blocks;
          },
          focus: () => undefined,
          getSelection: () => undefined,
          getExtension: () => undefined,
        };
        return editor;
      }, deps),
    BasicTextStyleButton: () => null,
    BlockTypeSelect: () => null,
    CreateLinkButton: () => null,
    FileCaptionButton: () => null,
    FileReplaceButton: () => null,
    TextAlignButton: () => null,
    FormattingToolbar: ({ children }: { children: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
    FormattingToolbarController: ({ formattingToolbar }: { formattingToolbar: () => React.ReactNode }) =>
      React.createElement(React.Fragment, null, formattingToolbar()),
  };
});

vi.mock("@blocknote/shadcn", async () => {
  const React = await import("react");
  const { EditorContext } = (await import("@blocknote/react")) as any;
  return {
    BlockNoteView: ({ editor, children }: { editor: unknown; children: React.ReactNode }) =>
      React.createElement(EditorContext.Provider, { value: editor }, children),
  };
});

vi.mock("@blocknote/xl-ai", () => ({
  AIExtension: vi.fn(),
  AIMenuController: () => null,
  AIToolbarButton: () => null,
  getAISlashMenuItems: () => [],
  getDefaultAIMenuItems: () => [],
  PromptSuggestionMenu: () => null,
  useAIDictionary: () => ({}),
}));
vi.mock("ai", () => ({ DefaultChatTransport: function () {} }));
vi.mock("@blocknote/core", () => ({
  BlockNoteSchema: { create: (config: unknown) => ({ config }) },
  defaultInlineContentSpecs: {},
  filterSuggestionItems: (items: unknown[]) => items,
}));
vi.mock("@blocknote/core/locales", () => ({ en: { core: "en" } }));
vi.mock("@blocknote/xl-ai/locales", () => ({ en: { ai: "en" } }));
vi.mock("@blocknote/shadcn/style.css", () => ({}));
vi.mock("@blocknote/xl-ai/style.css", () => ({}));
vi.mock("../BlockNoteEditorMentionInlineContent", () => ({ createMentionInlineContentSpec: () => ({}) }));

import BlockNoteEditor from "../BlockNoteEditor";

const pending = (alias: string) => ({
  type: "mention",
  props: { id: `new:1a2b3c4d:${alias.toLowerCase()}`, entityType: "npcs", alias },
});
const real = { type: "mention", props: { id: "n1", entityType: "npcs", alias: "Zoe" } };
const text = (value: string) => ({ type: "text", text: value, styles: {} });

const DOCUMENT = [
  { id: "p1", type: "paragraph", content: [text("Meets "), pending("Lantern"), text(" and "), real], children: [] },
  {
    id: "p2",
    type: "paragraph",
    content: [text("Parent")],
    children: [{ id: "p3", type: "paragraph", content: [pending("Ash"), text(" waits")], children: [] }],
  },
  {
    id: "t1",
    type: "table",
    content: {
      type: "tableContent",
      rows: [{ cells: [[pending("Cell")], { type: "tableCell", content: [pending("Wrapped"), real] }] }],
    },
    children: [],
  },
];

const FILTERED = [
  { id: "p1", type: "paragraph", content: [text("Meets "), text(" and "), real], children: [] },
  {
    id: "p2",
    type: "paragraph",
    content: [text("Parent")],
    children: [{ id: "p3", type: "paragraph", content: [text(" waits")], children: [] }],
  },
  {
    id: "t1",
    type: "table",
    content: {
      type: "tableContent",
      rows: [{ cells: [[], { type: "tableCell", content: [real] }] }],
    },
    children: [],
  },
];

describe("withoutPendingMentions", () => {
  it("removes new: mentions from paragraph content, nested children and table cells, keeping real ones", () => {
    expect(withoutPendingMentions(DOCUMENT)).toEqual(FILTERED);
  });

  it("does not mutate its input", () => {
    const snapshot = JSON.parse(JSON.stringify(DOCUMENT));
    withoutPendingMentions(DOCUMENT);
    expect(DOCUMENT).toEqual(snapshot);
  });

  it("returns a document with no pending mention unchanged in content", () => {
    const plain = [{ id: "p1", type: "paragraph", content: [text("Hi "), real], children: [] }];
    expect(withoutPendingMentions(plain)).toEqual(plain);
  });
});

describe("BlockNoteEditor — warming mentions", () => {
  it("warms with the blocks minus the pending mentions when a pending label is set", () => {
    const onWarmMentions = vi.fn();
    render(
      React.createElement(BlockNoteEditor, {
        id: "npc-1",
        type: "npcs",
        initialContent: DOCUMENT as any,
        onWarmMentions,
        pendingMentionLabel: "new",
      }),
    );
    expect(onWarmMentions).toHaveBeenCalledWith(FILTERED);
  });

  it("warms with the blocks as given without a pending label", () => {
    const onWarmMentions = vi.fn();
    render(
      React.createElement(BlockNoteEditor, {
        id: "npc-1",
        type: "npcs",
        initialContent: DOCUMENT as any,
        onWarmMentions,
      }),
    );
    expect(onWarmMentions).toHaveBeenCalledWith(DOCUMENT);
  });
});
