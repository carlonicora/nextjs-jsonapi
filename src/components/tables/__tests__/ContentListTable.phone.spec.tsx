import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { type ReactNode, useState } from "react";
import { createPortal } from "react-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Badge } from "../../../shadcnui";
import { cellId } from "../cells";
import { ContentListTable } from "../ContentListTable";
import { Button } from "../../../shadcnui";

const mocks = vi.hoisted(() => ({
  columns: [] as any[],
  isMobile: true,
  missingKeys: [] as string[],
}));

vi.mock("../../../hooks", async () => {
  const actual = await vi.importActual("../../../hooks");
  return {
    ...actual,
    useTableGenerator: vi.fn((_type: any, params: any) => ({
      data: params.data.map((item: any) => ({ ...item, jsonApiData: item })),
      columns: mocks.columns,
    })),
  };
});

vi.mock("../../../utils/use-mobile", async () => ({
  ...(await vi.importActual<object>("../../../utils/use-mobile")),
  useIsMobile: () => mocks.isMobile,
}));

vi.mock("next-intl", async () => ({
  ...(await vi.importActual<object>("next-intl")),
  useTranslations: () =>
    Object.assign((key: string) => key, { has: (key: string) => !mocks.missingKeys.includes(key) }),
}));

vi.mock("../ContentTableSearch", () => ({
  ContentTableSearch: () => (
    <div data-testid="content-table-search">
      Search
      <input aria-label="Search box" />
    </div>
  ),
}));

const col = (id: string, cell?: (item: any) => ReactNode, extra: Record<string, unknown> = {}) => ({
  id,
  header: id.toUpperCase(),
  accessorKey: id,
  cell: ({ row }: any) => (cell ? cell(row.original) : row.original[id]),
  ...extra,
});

const items = [
  { id: "1", name: "Bravo", type: "Rental", updatedAt: "2" },
  { id: "2", name: "Alpha", type: "Sale", updatedAt: "3" },
];

const retriever = (overrides: Record<string, any> = {}) =>
  ({
    data: items,
    isLoaded: true,
    ready: true,
    refresh: vi.fn(),
    addAdditionalParameter: vi.fn(),
    removeAdditionalParameter: vi.fn(),
    setRefreshedElement: vi.fn(),
    removeElement: vi.fn(),
    search: vi.fn(),
    setReady: vi.fn(),
    setSort: vi.fn(),
    isSearch: false,
    ...overrides,
  }) as any;

const one = () => retriever({ data: [items[0]] });

type TableProps = Partial<React.ComponentProps<typeof ContentListTable>>;

const tableOf = (props: TableProps = {}) => (
  <ContentListTable
    {...({
      data: one(),
      fields: mocks.columns.map((column) => column.id),
      tableGeneratorType: { name: "things" },
      ...props,
    } as any)}
  />
);

const cellAt = (place: string) => document.querySelector<HTMLElement>(`td[data-phone-cell="${place}"]`)!;

/** A link that records its clicks; jsdom cannot navigate. */
const link = (label: string, onClick: () => void, href = "/record") => (
  <a
    href={href}
    onClick={(event) => {
      event.preventDefault();
      onClick();
    }}
  >
    {label}
  </a>
);

beforeEach(() => {
  mocks.isMobile = true;
  mocks.missingKeys = [];
  window.history.replaceState(null, "", "/things");
});

afterEach(() => {
  mocks.columns = [];
  window.history.replaceState(null, "", "/");
});

describe("ContentListTable phone rows: structure", () => {
  it("marks the table and each cell with its place", () => {
    mocks.columns = [col("name"), col("type"), col("status", () => "Open"), col("actions", () => <button>x</button>)];
    render(tableOf());

    expect(screen.getByRole("table")).toHaveAttribute("data-phone-layout", "rows");
    expect(cellAt("title")).toHaveTextContent("Bravo");
    expect(cellAt("detail")).toHaveTextContent("Rental");
    expect(cellAt("corner")).toHaveTextContent("Open");
    expect(cellAt("actions")).toHaveTextContent("x");
  });

  it("labels a label column with its header, or with phoneLabel", () => {
    mocks.columns = [
      col("name"),
      col("type", undefined, { meta: { phone: "label" } }),
      col("updatedAt", undefined, { meta: { phone: "label", phoneLabel: "Changed" } }),
    ];
    render(tableOf());

    const labels = [...document.querySelectorAll("[data-phone-label]")].map((label) => label.textContent);
    expect(labels).toEqual(["TYPE:", "Changed:"]);
  });

  it("lets badges and shortened text wrap, but not a select's own value", () => {
    mocks.columns = [col("name", () => <Badge>Long</Badge>)];
    render(tableOf());

    expect(cellAt("title")).toHaveClass(
      "max-md:[&_[data-slot=badge]]:h-auto",
      "max-md:[&_[data-slot=badge]]:whitespace-normal",
      "max-md:[&_[class*=line-clamp]:not([data-slot=select-trigger])]:line-clamp-none",
    );
    expect(screen.getByText("Long")).toHaveAttribute("data-slot", "badge");
  });

  it("marks an empty cell and unmarks it once it draws something", async () => {
    let fill: (value: string) => void = () => {};
    function Late() {
      const [value, setValue] = useState("");
      fill = setValue;
      return <span>{value}</span>;
    }
    mocks.columns = [col("name"), col("type", () => <Late />)];
    render(tableOf());

    expect(cellAt("detail")).toHaveAttribute("data-phone-empty", "true");
    expect(cellAt("title")).not.toHaveAttribute("data-phone-empty");

    act(() => fill("27/03/2026"));
    await waitFor(() => expect(cellAt("detail")).not.toHaveAttribute("data-phone-empty"));

    act(() => fill(""));
    await waitFor(() => expect(cellAt("detail")).toHaveAttribute("data-phone-empty", "true"));
  });

  it("marks the empty cells of a row that arrives later", async () => {
    mocks.columns = [col("name"), col("type")];
    const { rerender } = render(tableOf({ data: retriever({ data: [] }) }));
    rerender(tableOf({ data: retriever({ data: [{ id: "9", name: "New" }] }) }));
    await waitFor(() => expect(cellAt("detail")).toHaveAttribute("data-phone-empty", "true"));
  });

  it("keeps table roles, groups and the expanded row", () => {
    mocks.columns = [col("name"), col("type")];
    render(
      tableOf({
        data: retriever(),
        groupBy: "type",
        renderExpandedRow: (item: any) => <p>Detail of {item.name}</p>,
        defaultExpanded: true,
      }),
    );

    expect(screen.getByRole("heading", { name: "Rental" })).toBeInTheDocument();
    expect(screen.getByText("Detail of Bravo")).toBeInTheDocument();
    const row = cellAt("title").closest("tr")!;
    expect(screen.getAllByRole("row")).toContain(row);
    expect(row).toHaveAttribute("role", "row");
    expect(screen.getAllByRole("cell")).toContain(cellAt("title"));
    expect(cellAt("title")).toHaveAttribute("role", "cell");
    for (const cell of document.querySelectorAll("td[colspan]")) expect(cell).toHaveClass("max-md:w-full");
  });

  it.each([
    ["empty", { data: [] }, "ui.empty_states.no_results"],
    ["loading", { data: [], isLoaded: false }, null],
    ["error", { data: [], error: new Error("boom") }, null],
  ])("draws the %s state full width", (_name, overrides, text) => {
    mocks.columns = [col("name"), col("type")];
    render(tableOf({ data: retriever(overrides) }));

    const cell = document.querySelector("td[colspan]")!;
    expect(cell).toHaveClass("max-md:block", "max-md:w-full");
    expect(cell).not.toBeEmptyDOMElement();
    if (text) expect(cell).toHaveTextContent(text);
  });

  it("indents a nested row by its depth", () => {
    mocks.columns = [col("name")];
    const child = { id: "1a", name: "Child" };
    render(
      tableOf({
        expandable: true,
        defaultExpanded: true,
        getSubRows: (row: any) => (row.id === "1" ? [{ ...child, jsonApiData: child }] : []),
      }),
    );

    expect(screen.getByText("Child").closest("tr")!.style.getPropertyValue("--phone-depth")).toBe("1");
    expect(screen.getByText("Bravo").closest("tr")!.style.getPropertyValue("--phone-depth")).toBe("");
  });

  it.each<[string, TableProps]>([
    ["phoneLayout table", { phoneLayout: "table" }],
    ["summaryCells", { summaryCells: { type: "Total" } }],
    ["summaryRows", { summaryRows: [{ testId: "total", cells: { type: "Total" } }] }],
  ])("stays a table with %s", (_name, props) => {
    const open = vi.fn();
    mocks.columns = [col("name", () => link("Open", open), { enableSorting: true }), col("type")];
    render(tableOf(props));

    expect(document.querySelector('[data-phone-layout="rows"]')).toBeNull();
    expect(document.querySelector("[data-phone-cell]")).toBeNull();
    fireEvent.click(screen.getByText("Rental"));
    expect(open).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("list-sort-menu")).toBeNull();
  });
});

describe("ContentListTable phone rows: tap", () => {
  it("follows the title's link", () => {
    const open = vi.fn();
    mocks.columns = [
      col("name", () => (
        <>
          <button>Toggle</button>
          {link("Open", open)}
        </>
      )),
      col("type"),
    ];
    render(tableOf());
    fireEvent.click(cellAt("detail"));
    expect(open).toHaveBeenCalledTimes(1);
  });

  it("clicks the title's first enabled button when there is no link", () => {
    const disabled = vi.fn();
    const open = vi.fn();
    mocks.columns = [
      col("name", () => (
        <>
          <button disabled onClick={disabled}>
            Off
          </button>
          <button onClick={open}>Open</button>
        </>
      )),
      col("type"),
    ];
    render(tableOf());
    fireEvent.click(cellAt("detail"));
    expect(open).toHaveBeenCalledTimes(1);
    expect(disabled).not.toHaveBeenCalled();
  });

  it("clicks the data-phone-tap element, once", () => {
    const other = vi.fn();
    const open = vi.fn();
    mocks.columns = [
      col("name", () => (
        <>
          {link("Other", other)}
          <span data-phone-tap onClick={open}>
            Open
          </span>
        </>
      )),
      col("type"),
    ];
    render(tableOf());
    fireEvent.click(cellAt("detail"));
    expect(open).toHaveBeenCalledTimes(1);
    expect(other).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText("Open"));
    expect(open).toHaveBeenCalledTimes(2);
  });

  it('does nothing when the title holds data-phone-tap="none"', () => {
    const toggle = vi.fn();
    mocks.columns = [
      col("name", () => (
        <>
          <span>Text</span>
          <span data-phone-tap="none">
            <button onClick={toggle}>Toggle</button>
          </span>
        </>
      )),
      col("type"),
    ];
    render(tableOf());
    fireEvent.click(screen.getByText("Text"));
    fireEvent.click(cellAt("detail"));
    expect(toggle).not.toHaveBeenCalled();
  });

  it("ignores a tap beside a disabled button in the actions cell", () => {
    const open = vi.fn();
    mocks.columns = [col("name", () => link("Open", open)), col("actions", () => <button disabled>Delete</button>)];
    render(tableOf());
    fireEvent.click(cellAt("actions"));
    expect(open).not.toHaveBeenCalled();
  });

  it("leaves another column's link and button to themselves", () => {
    const open = vi.fn();
    const client = vi.fn();
    const pick = vi.fn();
    mocks.columns = [
      col("name", () => link("Open", open)),
      col("client", () => link("Client", client, "/client")),
      col("type", () => (
        <button onClick={pick}>
          <span>Pick</span>
        </button>
      )),
    ];
    render(tableOf());
    fireEvent.click(screen.getByText("Client"));
    fireEvent.click(screen.getByText("Pick"));
    expect(client).toHaveBeenCalledTimes(1);
    expect(pick).toHaveBeenCalledTimes(1);
    expect(open).not.toHaveBeenCalled();
  });

  it("ignores a near miss around the checkbox, but not a tap on a leading photo", () => {
    const open = vi.fn();
    mocks.columns = [
      cellId({ name: "id", checkedIds: [], toggleId: vi.fn() }),
      col("photo", () => <img alt="Photo" />, { meta: { phone: "leading" } }),
      col("name", () => link("Open", open)),
    ];
    render(tableOf());
    fireEvent.click(cellAt("leading"));
    expect(open).not.toHaveBeenCalled();
    fireEvent.click(screen.getByAltText("Photo"));
    expect(open).toHaveBeenCalledTimes(1);
  });

  it("ignores a click inside a dialog the row opened", () => {
    const open = vi.fn();
    mocks.columns = [
      col("name", () => link("Open", open)),
      col("type", () => createPortal(<p>Dialog text</p>, document.body)),
    ];
    render(tableOf());
    fireEvent.click(screen.getByText("Dialog text"));
    expect(open).not.toHaveBeenCalled();
  });

  it("calls onRowClick once instead of the title", () => {
    const open = vi.fn();
    const onRowClick = vi.fn();
    mocks.columns = [col("name", () => link("Open", open)), col("type")];
    render(tableOf({ onRowClick }));
    fireEvent.click(cellAt("detail"));
    expect(onRowClick).toHaveBeenCalledTimes(1);
    expect(onRowClick).toHaveBeenCalledWith(items[0]);
    expect(open).not.toHaveBeenCalled();
  });

  it("opens the title on a wider screen", () => {
    mocks.isMobile = false;
    const open = vi.fn();
    mocks.columns = [col("name", () => link("Open", open)), col("type")];
    render(tableOf());
    fireEvent.click(cellAt("detail"));
    expect(open).toHaveBeenCalledTimes(1);
  });
});

describe("ContentListTable phone rows: crossing 768 px", () => {
  it("keeps an open field, an expanded row and a ticked row", () => {
    function Ticked() {
      const [checkedIds, setCheckedIds] = useState<string[]>([]);
      mocks.columns = [
        cellId({ name: "id", checkedIds, toggleId: (id) => setCheckedIds((ids) => [...ids, id]) }),
        col("name", () => <input aria-label="Note" />),
        {
          id: "type",
          header: "TYPE",
          cell: ({ row }: any) => <button onClick={row.getToggleExpandedHandler()}>Expand</button>,
        },
      ];
      return tableOf({ title: "Things", checkedIds, renderExpandedRow: () => <p>Detail</p> });
    }
    const { rerender } = render(<Ticked />);

    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByText("Expand"));
    const input = screen.getByLabelText<HTMLInputElement>("Note");
    fireEvent.change(input, { target: { value: "half written" } });

    for (const isMobile of [false, true]) {
      mocks.isMobile = isMobile;
      rerender(<Ticked />);
      expect(screen.getByTestId("content-list-table-title-bar")).toBeInTheDocument();
      expect(screen.getByLabelText("Note")).toBe(input);
      expect(input).toHaveValue("half written");
      expect(screen.getByText("Detail")).toBeInTheDocument();
      expect(screen.getByRole("checkbox")).toBeChecked();
    }
  });
});

describe("ContentListTable title bar: crossing 768 px", () => {
  const directions = [
    ["phone to wide", true],
    ["wide to phone", false],
  ] as const;

  function CreateForm() {
    const [open, setOpen] = useState(false);
    return open ? <input aria-label="Form field" /> : <button onClick={() => setOpen(true)}>Create</button>;
  }

  /** A filter that owns its open state and draws its picker in a portal. */
  function FilterPicker() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)}>Filters</button>
        {open && createPortal(<input aria-label="Open filter" />, document.body)}
      </>
    );
  }

  /** Draws the list at one width, types into a field, crosses, and expects the same field with its text. */
  const expectFieldKept = (props: TableProps, label: string, startsOnPhone: boolean, open?: () => void) => {
    mocks.isMobile = startsOnPhone;
    mocks.columns = [col("name", undefined, { enableSorting: true })];
    const { rerender } = render(tableOf({ title: "Things", ...props }));
    open?.();
    const input = screen.getByLabelText<HTMLInputElement>(label);
    fireEvent.change(input, { target: { value: "half written" } });

    mocks.isMobile = !startsOnPhone;
    rerender(tableOf({ title: "Things", ...props }));
    expect(screen.queryByTestId("list-sort-menu") !== null).toBe(!startsOnPhone);
    expect(screen.getByLabelText(label)).toBe(input);
    expect(input).toHaveValue("half written");
  };

  it.each(directions)("keeps a form opened from functions, with its text: %s", (_name, startsOnPhone) => {
    expectFieldKept({ functions: <CreateForm /> }, "Form field", startsOnPhone, () =>
      fireEvent.click(screen.getByText("Create")),
    );
  });

  it.each(directions)("keeps a field in filters, with its text: %s", (_name, startsOnPhone) => {
    expectFieldKept({ filters: <input aria-label="Filter" /> }, "Filter", startsOnPhone);
  });

  it.each(directions)("keeps an open filter, with its text: %s", (_name, startsOnPhone) => {
    expectFieldKept({ filters: <FilterPicker /> }, "Open filter", startsOnPhone, () =>
      fireEvent.click(screen.getByText("Filters")),
    );
  });

  it.each(directions)("keeps the search box: %s", (_name, startsOnPhone) => {
    expectFieldKept({ allowSearch: true }, "Search box", startsOnPhone);
  });

  it.each(directions)("names the table by its title: %s", (_name, startsOnPhone) => {
    mocks.columns = [col("name")];
    mocks.isMobile = startsOnPhone;
    const { rerender } = render(tableOf({ title: "Things" }));
    expect(screen.getByRole("table", { name: "Things" })).toBeInTheDocument();

    mocks.isMobile = !startsOnPhone;
    rerender(tableOf({ title: "Things" }));
    expect(screen.getByRole("table", { name: "Things" })).toBeInTheDocument();

    rerender(tableOf());
    expect(screen.getByRole("table")).not.toHaveAttribute("aria-labelledby");
  });

  it.each(directions)("draws the title bar once, outside the table: %s", (_name, startsOnPhone) => {
    mocks.columns = [col("name")];
    mocks.isMobile = startsOnPhone;
    const { rerender } = render(tableOf({ title: "Things" }));
    const bar = screen.getByTestId("content-list-table-title-bar");
    expect(bar.closest("table")).toBeNull();
    expect(screen.getAllByText("Things")).toHaveLength(1);

    mocks.isMobile = !startsOnPhone;
    rerender(tableOf({ title: "Things" }));
    expect(screen.getByTestId("content-list-table-title-bar")).toBe(bar);
    expect(bar.closest("table")).toBeNull();
    expect(screen.getAllByText("Things")).toHaveLength(1);
  });

  it.each([
    ["the button", false],
    ["the open menu", true],
  ])("moves focus to the next control when the sort menu goes: focus on %s", async (_name, opened) => {
    mocks.columns = [col("name", undefined, { enableSorting: true })];
    const props: TableProps = {
      title: "Things",
      titleActions: <button>Before</button>,
      functions: (
        <>
          <button disabled>Off</button>
          <button>Create</button>
        </>
      ),
    };
    const { rerender } = render(tableOf(props));
    act(() => screen.getByTestId("list-sort-menu").focus());
    if (opened) {
      fireEvent.click(screen.getByTestId("list-sort-menu"));
      const menu = await screen.findByRole("menu");
      await waitFor(() => expect(menu.contains(document.activeElement)).toBe(true));
    }

    mocks.isMobile = false;
    rerender(tableOf(props));
    expect(screen.queryByTestId("list-sort-menu")).toBeNull();
    await waitFor(() => expect(screen.getByText("Create")).toHaveFocus());
  });

  it("hands the focus to the library's own Create button, which is not a button element", () => {
    mocks.columns = [col("name", undefined, { enableSorting: true })];
    const props: TableProps = {
      title: "Things",
      allowSearch: false,
      functions: (
        <>
          <Button render={<div />} nativeButton={false} disabled>
            Off
          </Button>
          <Button render={<div />} nativeButton={false}>
            Create
          </Button>
        </>
      ),
    };
    const { rerender } = render(tableOf(props));
    act(() => screen.getByTestId("list-sort-menu").focus());

    mocks.isMobile = false;
    rerender(tableOf(props));
    expect(screen.getByText("Create")).toHaveFocus();
  });

  it("leaves focus alone when the sort menu did not have it", () => {
    mocks.columns = [col("name", undefined, { enableSorting: true })];
    const props: TableProps = {
      title: "Things",
      functions: <button>Create</button>,
      filters: <input aria-label="Filter" />,
    };
    const { rerender } = render(tableOf(props));
    act(() => screen.getByTestId("list-sort-menu").focus());
    act(() => screen.getByText("Create").focus());

    mocks.isMobile = false;
    rerender(tableOf(props));
    expect(screen.getByText("Create")).toHaveFocus();
  });

  it("an untitled list keeps its sort menu on phones", () => {
    mocks.columns = [col("name", undefined, { enableSorting: true })];
    render(tableOf());
    expect(screen.getByTestId("list-sort-menu")).toBeInTheDocument();
    expect(screen.queryByTestId("content-list-table-title-bar")).toBeNull();
  });
});

describe("ContentListTable phone rows: sort menu", () => {
  const openMenu = async () => {
    fireEvent.click(screen.getByTestId("list-sort-menu"));
    await screen.findByRole("menu");
  };
  const option = (id: string) => screen.getByTestId(`list-sort-option-${id}`);
  const names = () => [...document.querySelectorAll('td[data-phone-cell="title"]')].map((cell) => cell.textContent);

  it("cycles through setSort in server mode", async () => {
    mocks.columns = [col("name", undefined, { enableSorting: true }), col("type")];
    const setSort = vi.fn();
    const { rerender } = render(tableOf({ title: "Things", data: retriever({ setSort }) }));

    expect(within(screen.getByTestId("content-list-table-title-bar")).getByTestId("list-sort-menu")).toHaveTextContent(
      "ui.buttons.sort",
    );
    await openMenu();
    expect(screen.queryByTestId("list-sort-option-type")).toBeNull();
    fireEvent.click(option("name"));
    expect(setSort).toHaveBeenLastCalledWith("name");

    rerender(tableOf({ title: "Things", data: retriever({ setSort, sort: "name" }) }));
    expect(option("name")).toHaveAttribute("data-direction", "asc");
    expect(option("name")).toHaveClass("text-primary");
    fireEvent.click(option("name"));
    expect(setSort).toHaveBeenLastCalledWith("-name");

    rerender(tableOf({ title: "Things", data: retriever({ setSort, sort: "-name" }) }));
    expect(option("name")).toHaveAttribute("data-direction", "desc");
    fireEvent.click(option("name"));
    expect(setSort).toHaveBeenLastCalledWith(null);
    expect(setSort).toHaveBeenCalledTimes(3);
  });

  it("reorders the rows in client mode", async () => {
    mocks.columns = [col("name", undefined, { enableSorting: true })];
    const data = retriever();
    render(tableOf({ data, sortMode: "client", sortKey: "things" }));

    expect(names()).toEqual(["Bravo", "Alpha"]);
    await openMenu();
    fireEvent.click(option("name"));
    expect(names()).toEqual(["Alpha", "Bravo"]);
    fireEvent.click(option("name"));
    fireEvent.click(option("name"));
    expect(names()).toEqual(["Bravo", "Alpha"]);
    expect(data.setSort).not.toHaveBeenCalled();
  });

  it("shows the default order muted and lists a hidden column", async () => {
    mocks.columns = [col("name"), col("updatedAt", undefined, { enableSorting: true, meta: { phone: "hidden" } })];
    render(tableOf({ data: retriever({ defaultSort: "-updatedAt" }) }));
    await openMenu();
    expect(option("updatedAt")).toHaveAttribute("data-direction", "desc");
    expect(option("updatedAt")).toHaveClass("text-muted-foreground");
    expect(option("updatedAt")).not.toHaveClass("text-primary");
  });

  it("sits above the rows without a title", () => {
    mocks.columns = [col("name", undefined, { enableSorting: true })];
    render(tableOf());
    const menu = screen.getByTestId("list-sort-menu");
    expect(menu.compareDocumentPosition(screen.getByRole("table"))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(screen.queryByTestId("content-table-search")).toBeNull();
  });

  it("does not bring in a search box the title bar did not have", () => {
    mocks.columns = [col("name", undefined, { enableSorting: true })];
    const { rerender } = render(tableOf({ title: "Things" }));
    expect(screen.getByTestId("list-sort-menu")).toBeInTheDocument();
    expect(screen.queryByTestId("content-table-search")).toBeNull();

    rerender(tableOf({ title: "Things", functions: <span>New</span> }));
    expect(screen.getByTestId("content-table-search")).toBeInTheDocument();
  });

  it.each<[string, TableProps, boolean, boolean]>([
    ["hideHeader", { hideHeader: true }, true, true],
    ["phoneLayout table", { phoneLayout: "table" }, true, true],
    ["no sortable column", {}, false, true],
    ["a wider screen", {}, true, false],
  ])("is absent with %s", (_name, props, enableSorting, isMobile) => {
    mocks.isMobile = isMobile;
    mocks.columns = [col("name", undefined, { enableSorting })];
    render(tableOf({ title: "Things", ...props }));
    expect(screen.queryByTestId("list-sort-menu")).toBeNull();
  });

  it("uses phoneSort for a column that sorts from its own header", async () => {
    const onSelect = vi.fn();
    mocks.columns = [
      col("name", undefined, { meta: { phoneSort: { label: "By name", direction: "desc", onSelect } } }),
    ];
    render(tableOf());
    await openMenu();
    expect(option("name")).toHaveTextContent("By name");
    expect(option("name")).toHaveAttribute("data-direction", "desc");
    fireEvent.click(option("name"));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("shows only the icon when the app has no text for it", () => {
    mocks.missingKeys = ["ui.buttons.sort"];
    mocks.columns = [col("name", undefined, { enableSorting: true })];
    render(tableOf());
    const button = screen.getByRole("button", { name: "Sort" });
    expect(button).toBe(screen.getByTestId("list-sort-menu"));
    expect(button).toHaveTextContent("");
    expect(button.querySelector("svg")).not.toBeNull();
  });
});
