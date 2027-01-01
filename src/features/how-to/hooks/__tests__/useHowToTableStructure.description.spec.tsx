import { render, renderHook, screen } from "@testing-library/react";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { editor } = vi.hoisted(() => ({ editor: vi.fn() }));

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key, useLocale: () => "en" }));
vi.mock("../../../../components", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  BlockNoteEditorContainer: (props: Record<string, unknown>) => {
    editor(props);
    return <div data-testid="editor" />;
  },
}));

import { HowToFields } from "../../data/HowToFields";
import { useHowToTableStructure } from "../useHowToTableStructure";

type Column = { meta?: { className?: string }; cell: (props: any) => React.ReactNode };

const showDescription = (description: unknown) => {
  const { result } = renderHook(() => useHowToTableStructure({ data: [], fields: [HowToFields.description] }));
  const [column] = result.current.columns as unknown as Column[];
  render(<>{column.cell({ row: { original: { jsonApiData: { id: "h1", description } } } })}</>);
  return column;
};

describe("useHowToTableStructure description", () => {
  beforeEach(() => editor.mockClear());

  it("shows rich text with the editor component", () => {
    const blocks = [{ type: "paragraph", content: [{ type: "text", text: "Ciao", styles: {} }] }];
    const column = showDescription(blocks);

    expect(editor).toHaveBeenCalledWith({
      id: "howto-description-h1",
      type: "howto",
      initialContent: blocks,
      size: "sm",
    });
    expect(column.meta?.className).toBe("list-cell-wrap list-cell-clamp");
  });

  it("shows a plain-text summary as text, without the editor", () => {
    showDescription("A short summary");

    expect(screen.getByText("A short summary")).toBeInTheDocument();
    expect(editor).not.toHaveBeenCalled();
  });
});
