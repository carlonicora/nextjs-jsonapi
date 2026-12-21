import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ContentListTable } from "../ContentListTable";
import { ListLoadError } from "../ListLoadError";

vi.mock("../../../hooks", async () => {
  const actual = await vi.importActual("../../../hooks");
  return {
    ...actual,
    useTableGenerator: vi.fn((_type: any, params: any) => ({
      data: params.data.map((item: any) => ({ ...item, jsonApiData: item })),
      columns: [{ id: "name", header: "Name", accessorKey: "name", cell: ({ row }: any) => row.original.name }],
    })),
  };
});

vi.mock("../ContentTableSearch", () => ({
  ContentTableSearch: () => <div data-testid="content-table-search">Search</div>,
}));

const retriever = (overrides: Record<string, unknown>) =>
  ({
    data: [],
    isLoaded: true,
    ready: true,
    next: undefined,
    previous: undefined,
    refresh: vi.fn(),
    addAdditionalParameter: vi.fn(),
    removeAdditionalParameter: vi.fn(),
    setRefreshedElement: vi.fn(),
    removeElement: vi.fn(),
    search: vi.fn(),
    setReady: vi.fn(),
    isSearch: false,
    ...overrides,
  }) as any;

const mockModule = { name: "things", icon: undefined } as any;

describe("ListLoadError", () => {
  it("renders the load-failed text as an alert", () => {
    render(<ListLoadError />);
    expect(screen.getByRole("alert")).toHaveTextContent("ui.error_states.load_failed");
    expect(screen.getByTestId("list-load-error")).toBeInTheDocument();
  });
});

describe("ContentListTable error state", () => {
  it("shows the error instead of the empty state when the load failed", () => {
    render(
      <ContentListTable
        data={retriever({ error: new Error("down") })}
        fields={["name"]}
        tableGeneratorType={mockModule}
      />,
    );
    expect(screen.getByTestId("list-load-error")).toHaveTextContent("ui.error_states.load_failed");
    expect(screen.queryByText("ui.empty_states.no_results")).not.toBeInTheDocument();
  });

  it("shows the error instead of rows still held from an earlier load, and no summary row", () => {
    render(
      <ContentListTable
        data={retriever({ data: [{ id: "1", name: "Row one" }], error: new Error("down") })}
        fields={["name"]}
        tableGeneratorType={mockModule}
        summaryRows={[{ testId: "totals", cells: { name: "Total" } }]}
      />,
    );
    expect(screen.getByTestId("list-load-error")).toBeInTheDocument();
    expect(screen.queryByText("Row one")).not.toBeInTheDocument();
    expect(screen.queryByTestId("totals")).not.toBeInTheDocument();
  });

  it("shows the empty state when there is no error", () => {
    render(<ContentListTable data={retriever({})} fields={["name"]} tableGeneratorType={mockModule} />);
    expect(screen.getByText("ui.empty_states.no_results")).toBeInTheDocument();
    expect(screen.queryByTestId("list-load-error")).not.toBeInTheDocument();
  });
});
