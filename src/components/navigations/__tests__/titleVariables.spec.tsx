import { render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SharedProvider } from "../../../contexts/SharedContext";
import { RoundPageContainerTitle } from "../../containers/RoundPageContainerTitle";
import { ContentListTable } from "../../tables/ContentListTable";
import { ContentTitle } from "../ContentTitle";
import { PageSection } from "../PageSection";

// Every app sets these variables or keeps the fallback, so the strings are the contract.
const TITLE_COLOR = "text-[color:var(--title-color,var(--primary))]";
const TITLE_ICON_COLOR = "text-[color:var(--title-icon-color,var(--primary))]";
const TITLE_WEIGHT = "font-[number:var(--title-weight,600)]";
const TITLE_LINE = "border-[color:var(--title-line-color,var(--primary))]";

const mocks = vi.hoisted(() => ({ mobile: false }));

vi.mock("@/utils", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/utils")>()),
  useIsMobile: () => mocks.mobile,
}));

// The hook's own file, not the barrel: the barrel's original imports this table back.
vi.mock("../../../hooks/useTableGenerator", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../hooks/useTableGenerator")>()),
  useTableGenerator: (_type: unknown, params: { data: { id: string; name: string }[] }) => ({
    data: params.data.map((item) => ({ ...item, jsonApiData: item })),
    columns: [{ id: "name", header: "Name", accessorKey: "name" }],
  }),
}));

const Icon = (props: ComponentProps<"svg">) => <svg data-testid="module-icon" {...props} />;
const thingsModule = { name: "things", pageUrl: "/things", icon: Icon } as any;

beforeEach(() => {
  mocks.mobile = false;
});

describe("ContentTitle", () => {
  it("draws the name in the title colour and weight", () => {
    render(<ContentTitle element="Acme" />);
    const name = screen.getByText("Acme");
    expect(name).toHaveClass(TITLE_COLOR, TITLE_WEIGHT, "text-3xl");
    expect(name).not.toHaveClass("text-primary");
    expect(name).not.toHaveClass("font-semibold");
  });
});

describe("PageSection", () => {
  it.each([
    ["normal", false],
    ["small", true],
  ])("draws a %s title in the title colour, semi-bold, with a teal arrow", (_size, small) => {
    render(
      <PageSection title="Details" small={small}>
        body
      </PageSection>,
    );
    const heading = screen.getByRole("heading", { level: 2, name: "Details" });
    expect(heading).toHaveClass(TITLE_COLOR, "font-semibold", small ? "text-sm" : "text-lg");
    expect(heading).not.toHaveClass("text-primary");
    expect(heading.parentElement?.querySelector("svg")).toHaveClass("text-primary");

    const line = heading.parentElement?.parentElement;
    expect(line).not.toHaveClass("border-primary");
    if (small) {
      expect(line).toHaveClass("border-muted");
      expect(line).not.toHaveClass(TITLE_LINE);
    } else {
      expect(line).toHaveClass(TITLE_LINE);
    }
  });

  it("keeps the arrow of a closed section teal", () => {
    render(
      <PageSection title="Details" open={false}>
        body
      </PageSection>,
    );
    const heading = screen.getByRole("heading", { level: 2, name: "Details" });
    expect(heading.parentElement?.querySelector("svg")).toHaveClass("text-primary");
  });
});

describe("RoundPageContainerTitle", () => {
  function renderTitle() {
    return render(
      <SharedProvider value={{ breadcrumbs: [], title: { type: "Company", element: "Acme" } }}>
        <RoundPageContainerTitle module={thingsModule} showDetails={false} setShowDetails={() => {}} />
      </SharedProvider>,
    );
  }

  it("draws the heading in the title colour and weight on a computer", () => {
    renderTitle();
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveClass(TITLE_COLOR, TITLE_WEIGHT, "text-xl");
    expect(heading).not.toHaveClass("text-primary");
    expect(heading).not.toHaveClass("font-semibold");
  });

  it("draws the name inside the grey heading in the title colour and weight on a phone", () => {
    mocks.mobile = true;
    renderTitle();
    expect(screen.getByRole("heading", { level: 1 })).toHaveClass("text-muted-foreground", "font-light");
    const name = screen.getByText("Acme");
    expect(name).toHaveClass(TITLE_COLOR, TITLE_WEIGHT);
    expect(name).not.toHaveClass("text-primary");
    expect(name).not.toHaveClass("font-semibold");
  });

  it("draws the module icon in the title icon colour", () => {
    renderTitle();
    const icon = screen.getByTestId("page-title-icon");
    expect(icon).toHaveClass(TITLE_ICON_COLOR);
    expect(icon).not.toHaveClass("text-primary");
  });
});

describe("ContentListTable", () => {
  it("keeps the title bar teal for its buttons and draws the icon in the title icon colour", () => {
    const data = {
      data: [{ id: "1", name: "Row one" }],
      isLoaded: true,
      ready: true,
      pageInfo: { startItem: 1, endItem: 1 },
      addAdditionalParameter: vi.fn(),
      removeAdditionalParameter: vi.fn(),
      search: vi.fn(),
    } as any;
    render(
      <ContentListTable
        data={data}
        fields={["name"]}
        tableGeneratorType={thingsModule}
        title="Things"
        allowSearch={false}
      />,
    );
    expect(screen.getByTestId("content-list-table-title-bar")).toHaveClass("text-primary");
    const icon = screen.getByTestId("module-icon");
    expect(icon).toHaveClass(TITLE_ICON_COLOR);
    expect(icon).not.toHaveClass("text-primary");
  });
});
