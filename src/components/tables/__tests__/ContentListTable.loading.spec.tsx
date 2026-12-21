import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ContentListTable } from "../ContentListTable";

/**
 * A list still loading its first page says so: the empty state ("no results") is only true once
 * a load has answered with nothing. Rows still held during a later load (sort, page) stay visible.
 */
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

describe("ContentListTable loading state", () => {
  it("shows the loading state, not the empty state, while the first load has not answered", () => {
    render(
      <ContentListTable
        data={retriever({ isLoaded: false, data: undefined })}
        fields={["name"]}
        tableGeneratorType={mockModule}
        emptyState={<span>nothing here</span>}
      />,
    );
    expect(screen.getByTestId("list-loading")).toBeInTheDocument();
    expect(screen.queryByText("nothing here")).not.toBeInTheDocument();
    expect(screen.queryByText("ui.empty_states.no_results")).not.toBeInTheDocument();
  });

  it("shows the empty state, not a loading state that never ends, for a list not ready to load", () => {
    render(
      <ContentListTable
        data={retriever({ ready: false, isLoaded: false, data: undefined })}
        fields={["name"]}
        tableGeneratorType={mockModule}
      />,
    );
    expect(screen.getByText("ui.empty_states.no_results")).toBeInTheDocument();
    expect(screen.queryByTestId("list-loading")).not.toBeInTheDocument();
  });

  it("keeps the rows it holds while a later load runs", () => {
    render(
      <ContentListTable
        data={retriever({ isLoaded: false, data: [{ id: "1", name: "Row one" }] })}
        fields={["name"]}
        tableGeneratorType={mockModule}
      />,
    );
    expect(screen.getByText("Row one")).toBeInTheDocument();
    expect(screen.queryByTestId("list-loading")).not.toBeInTheDocument();
  });

  it("shows the empty state once a load has answered with nothing", () => {
    render(
      <ContentListTable
        data={retriever({ isLoaded: true, data: [] })}
        fields={["name"]}
        tableGeneratorType={mockModule}
      />,
    );
    expect(screen.getByText("ui.empty_states.no_results")).toBeInTheDocument();
    expect(screen.queryByTestId("list-loading")).not.toBeInTheDocument();
  });

  it("shows the error, not the loading state, when the load failed", () => {
    render(
      <ContentListTable
        data={retriever({ isLoaded: true, data: [], error: new Error("down") })}
        fields={["name"]}
        tableGeneratorType={mockModule}
      />,
    );
    expect(screen.getByTestId("list-load-error")).toBeInTheDocument();
    expect(screen.queryByTestId("list-loading")).not.toBeInTheDocument();
  });
});
