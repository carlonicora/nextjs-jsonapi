/** Id prefix of a mention to a record the assistant has not created yet. */
const PENDING_MENTION_PREFIX = "new:";

function isPendingMention(node: unknown): boolean {
  if (!node || typeof node !== "object") return false;
  const { type, props } = node as { type?: unknown; props?: { id?: unknown } };
  return type === "mention" && typeof props?.id === "string" && props.id.startsWith(PENDING_MENTION_PREFIX);
}

function withoutPendingInline(content: unknown[]): unknown[] {
  return content.filter((node) => !isPendingMention(node));
}

/** A table cell: an inline array, or a `{ type: "tableCell", content }` object. */
function withoutPendingCell(cell: unknown): unknown {
  if (Array.isArray(cell)) return withoutPendingInline(cell);
  if (cell && typeof cell === "object" && Array.isArray((cell as { content?: unknown }).content))
    return { ...(cell as object), content: withoutPendingInline((cell as { content: unknown[] }).content) };
  return cell;
}

function withoutPendingContent(content: unknown): unknown {
  if (Array.isArray(content)) return withoutPendingInline(content);
  if (content && typeof content === "object" && Array.isArray((content as { rows?: unknown }).rows)) {
    const table = content as { rows: unknown[] };
    return {
      ...table,
      rows: table.rows.map((row) =>
        row && typeof row === "object" && Array.isArray((row as { cells?: unknown }).cells)
          ? { ...(row as object), cells: (row as { cells: unknown[] }).cells.map(withoutPendingCell) }
          : row,
      ),
    };
  }
  return content;
}

/**
 * New blocks with every mention to a not-yet-created record (`new:` id) removed: from block
 * content, table cells and nested children. The input is never mutated.
 */
export function withoutPendingMentions(blocks: unknown[]): unknown[] {
  return blocks.map((block) => {
    if (!block || typeof block !== "object") return block;
    const source = block as { content?: unknown; children?: unknown };
    const next: Record<string, unknown> = { ...(block as object) };
    if ("content" in source) next.content = withoutPendingContent(source.content);
    if (Array.isArray(source.children)) next.children = withoutPendingMentions(source.children);
    return next;
  });
}
