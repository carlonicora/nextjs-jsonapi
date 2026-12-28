import { describe, expect, it } from "vitest";
import { type ColumnMeta, type PhoneHint, isCellEmpty, phoneCells } from "../phoneRow";

const column = (id: string, phone?: PhoneHint): { id: string; meta?: ColumnMeta } => ({
  id,
  ...(phone && { meta: { phone } }),
});

const placed = (columns: { id: string; meta?: ColumnMeta }[]) => {
  const cells = phoneCells(columns);
  return columns.map(({ id }) => cells[id].cell);
};

describe("phoneCells", () => {
  it("places columns without hints by position and name", () => {
    expect(placed([column("name"), column("type"), column("status"), column("date"), column("actions")])).toEqual([
      "title",
      "detail",
      "corner",
      "detail",
      "actions",
    ]);
  });

  it("makes a status in first position the title", () => {
    expect(placed([column("status"), column("bom")])).toEqual(["title", "detail"]);
  });

  it("skips a leading column when choosing the title", () => {
    expect(placed([column("id", "leading"), column("name")])).toEqual(["leading", "title"]);
  });

  it("uses the title hint and labels the label hint", () => {
    const cells = phoneCells([column("position", "label"), column("description", "title")]);
    expect(cells.position).toEqual({ cell: "detail", labelled: true });
    expect(cells.description).toEqual({ cell: "title", labelled: false });
  });

  it("keeps the first of two title hints", () => {
    expect(placed([column("a", "title"), column("b", "title")])).toEqual(["title", "detail"]);
  });

  it("falls back to the first labelled column, without its label", () => {
    const cells = phoneCells([column("code", "label"), column("qty", "label")]);
    expect(cells.code).toEqual({ cell: "title", labelled: false });
    expect(cells.qty).toEqual({ cell: "detail", labelled: true });
  });

  it("lets a hint win over the column name", () => {
    expect(placed([column("actions", "corner"), column("name")])).toEqual(["corner", "title"]);
  });

  it("never makes a hidden column the title", () => {
    expect(placed([column("name", "hidden"), column("code")])).toEqual(["hidden", "title"]);
  });

  it("has no title when only leading, actions and hidden columns exist", () => {
    expect(placed([column("id", "leading"), column("actions"), column("x", "hidden")])).toEqual([
      "leading",
      "actions",
      "hidden",
    ]);
  });
});

describe("isCellEmpty", () => {
  const cell = (html: string) => {
    const element = document.createElement("div");
    element.innerHTML = html;
    return element;
  };

  it.each([
    ["no children", ""],
    ["an empty span", "<span></span>"],
    ["blank text", "<span> &nbsp;</span>"],
    ["an sr-only text", '<span class="sr-only">None</span>'],
    ["a label alone", "<span data-phone-label>Qty:</span>"],
  ])("is true for %s", (_name, html) => {
    expect(isCellEmpty(cell(html))).toBe(true);
  });

  it.each([
    ["a dash", "—"],
    ["an svg", "<svg></svg>"],
    ["an image", '<img alt="">'],
    ["a button", "<button></button>"],
    ["zero", "0"],
    ["a label with a value", "<span data-phone-label>Qty:</span>5"],
  ])("is false for %s", (_name, html) => {
    expect(isCellEmpty(cell(html))).toBe(false);
  });
});
