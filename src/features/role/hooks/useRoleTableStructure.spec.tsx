import { render, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RoleFields } from "../data";
import { useRoleTableStructure } from "./useRoleTableStructure";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key, useLocale: () => "en" }));

describe("useRoleTableStructure wrapping columns", () => {
  const column = (id: string): any => {
    const { result } = renderHook(() => useRoleTableStructure({ data: [], fields: Object.values(RoleFields) as any }));
    const found = (result.current.columns as any[]).find((candidate) => candidate.id === id);
    expect(found).toBeDefined();
    return found;
  };
  const classes = (id: string): string[] => (column(id).meta?.className ?? "").split(" ").filter(Boolean);

  it("lets the name wrap, with no line limit", () => {
    expect(classes("name")).toEqual(["list-cell-wrap"]);
  });

  it("lets the description wrap and stop at two lines", () => {
    expect(classes("description")).toEqual(["list-cell-wrap", "list-cell-clamp"]);
  });

  it("keeps the creation date on one line", () => {
    expect(classes("createdAt")).not.toContain("list-cell-wrap");
    expect(classes("createdAt")).not.toContain("list-cell-clamp");
  });

  it("renders the description in a span, the element the two-line stop needs", () => {
    const { container } = render(column("description").cell({ row: { getValue: () => "Manages users" } }));
    expect(container.firstElementChild?.tagName).toBe("SPAN");
    expect(container.firstElementChild).toHaveTextContent("Manages users");
  });
});
