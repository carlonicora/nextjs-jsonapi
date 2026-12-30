import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ComponentProps, type ReactNode, useState } from "react";
import { createPortal } from "react-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configureI18n } from "../../../i18n";
import { cellId } from "../cells";
import { ContentListTable } from "../ContentListTable";

const mocks = vi.hoisted(() => ({ columns: [] as any[], isMobile: false, visited: [] as string[] }));

vi.mock("../../../hooks", async () => ({
  ...(await vi.importActual<object>("../../../hooks")),
  useTableGenerator: vi.fn((_type: any, params: any) => ({
    data: params.data.map((item: any) => ({ ...item, jsonApiData: item })),
    columns: mocks.columns,
  })),
}));

vi.mock("../../../utils/use-mobile", async () => ({
  ...(await vi.importActual<object>("../../../utils/use-mobile")),
  useIsMobile: () => mocks.isMobile,
}));

const col = (id: string, cell?: (item: any) => ReactNode, extra: Record<string, unknown> = {}) => ({
  id,
  header: id.toUpperCase(),
  accessorKey: id,
  cell: ({ row }: any) => (cell ? cell(row.original) : row.original[id]),
  ...extra,
});

const items = [
  { id: "1", name: "Bravo", type: "Rental" },
  { id: "2", name: "Alpha", type: "Sale" },
];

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

const cellAt = (place: string) => document.querySelector<HTMLElement>(`td[data-row-cell="${place}"]`)!;
const rowOf = (place = "title") => cellAt(place).closest("tr")!;
const middleClick = (element: Element) => fireEvent(element, new MouseEvent("auxclick", { bubbles: true, button: 1 }));
const middleDown = (element: Element) => fireEvent.mouseDown(element, { button: 1 });

type TableProps = Partial<ComponentProps<typeof ContentListTable>>;

describe.each(["rows", "table"] as const)("ContentListTable row click: phoneLayout %s", (phoneLayout) => {
  const open = vi.fn();
  const windowOpen = vi.fn();

  const tableOf = (props: TableProps = {}, data: any[] = [items[0]]) => (
    <ContentListTable
      {...({
        data: { data, isLoaded: true, ready: true, setSort: vi.fn() },
        fields: mocks.columns.map((column) => column.id),
        tableGeneratorType: { name: "things" },
        phoneLayout,
        ...props,
      } as any)}
    />
  );

  beforeEach(() => {
    open.mockClear();
    windowOpen.mockClear();
    vi.stubGlobal("open", windowOpen);
    mocks.isMobile = false;
    mocks.visited = [];
    mocks.columns = [col("name", () => link("Open", open)), col("type")];
    configureI18n({
      Link: ({ href, children, prefetch: _prefetch, ...props }: any) => (
        <a
          {...props}
          href={href}
          onClick={(event) => {
            event.preventDefault();
            mocks.visited.push(href);
          }}
        >
          {children}
        </a>
      ),
    } as any);
  });

  afterEach(() => {
    window.getSelection()?.removeAllRanges();
    vi.unstubAllGlobals();
  });

  describe("what a click opens", () => {
    it.each([
      ["desktop", false],
      ["phone", true],
    ])("activates the title's link once: %s", (_name, isMobile) => {
      mocks.isMobile = isMobile;
      render(tableOf());
      fireEvent.click(cellAt("detail"));
      expect(open).toHaveBeenCalledTimes(1);
      expect(windowOpen).not.toHaveBeenCalled();
    });

    it("activates the title's first enabled button when there is no link", () => {
      const disabled = vi.fn();
      mocks.columns = [
        col("name", () => (
          <>
            <button disabled onClick={disabled}>
              Off
            </button>
            <button onClick={open}>Edit</button>
          </>
        )),
        col("type"),
      ];
      render(tableOf());
      fireEvent.click(cellAt("detail"));
      expect(open).toHaveBeenCalledTimes(1);
      expect(disabled).not.toHaveBeenCalled();
    });

    it("prefers a data-phone-tap element", () => {
      const other = vi.fn();
      mocks.columns = [
        col("name", () => (
          <>
            {link("Other", other)}
            <span data-phone-tap onClick={open}>
              Preview
            </span>
          </>
        )),
        col("type"),
      ];
      render(tableOf());
      fireEvent.click(cellAt("detail"));
      expect(open).toHaveBeenCalledTimes(1);
      expect(other).not.toHaveBeenCalled();
    });
  });

  describe("what keeps its own click", () => {
    it.each<[string, ReactNode]>([
      ["link", <a href="#x">Hit</a>],
      ["button", <button>Hit</button>],
      ["checkbox", <input type="checkbox" data-testid="hit" />],
      ["input", <input data-testid="hit" />],
      ["select", <select data-testid="hit" />],
      ["label", <label>Hit</label>],
      ...[
        "option",
        "menu",
        "menuitemcheckbox",
        "menuitemradio",
        "radio",
        "listbox",
        "textbox",
        "spinbutton",
        "slider",
      ].map((role): [string, ReactNode] => [`role ${role}`, <div role={role}>Hit</div>]),
    ])("%s", (_name, control) => {
      mocks.columns = [col("name", () => link("Open", open)), col("type", () => control)];
      render(tableOf());
      const hit = screen.queryByTestId("hit") ?? screen.getByText("Hit");
      fireEvent.click(hit);
      middleClick(hit);
      expect(open).not.toHaveBeenCalled();
      expect(windowOpen).not.toHaveBeenCalled();
    });

    it("the actions cell, beside its button", () => {
      mocks.columns = [col("name", () => link("Open", open)), col("actions", () => <button>Delete</button>)];
      render(tableOf());
      fireEvent.click(cellAt("actions"));
      expect(open).not.toHaveBeenCalled();
    });

    it("the cell of a row checkbox", () => {
      mocks.columns = [
        cellId({ name: "id", checkedIds: [], toggleId: vi.fn() }),
        col("name", () => link("Open", open)),
      ];
      render(tableOf());
      fireEvent.click(cellAt("leading"));
      expect(open).not.toHaveBeenCalled();
    });

    it("a dialog rendered from the row", () => {
      mocks.columns = [
        col("name", () => link("Open", open)),
        col("type", () => createPortal(<p>Dialog text</p>, document.body)),
      ];
      render(tableOf());
      const text = screen.getByText("Dialog text");
      fireEvent.click(text);
      middleClick(text);
      expect(middleDown(text)).toBe(true);
      expect(open).not.toHaveBeenCalled();
      expect(windowOpen).not.toHaveBeenCalled();
    });

    it('a title with data-phone-tap="none"', () => {
      mocks.columns = [col("name", () => <span data-phone-tap="none">{link("Open", open)}</span>), col("type")];
      render(tableOf());
      fireEvent.click(cellAt("detail"));
      expect(open).not.toHaveBeenCalled();
      expect(rowOf()).not.toHaveAttribute("data-row-opens");
    });
  });

  describe("selected text", () => {
    it("in the row stops the click", () => {
      render(tableOf());
      window.getSelection()!.selectAllChildren(cellAt("detail"));
      fireEvent.click(cellAt("detail"));
      expect(open).not.toHaveBeenCalled();
    });

    it("elsewhere on the page does not", () => {
      render(
        <>
          <p>Elsewhere</p>
          {tableOf()}
        </>,
      );
      window.getSelection()!.selectAllChildren(screen.getByText("Elsewhere"));
      fireEvent.click(cellAt("detail"));
      expect(open).toHaveBeenCalledTimes(1);
    });
  });

  describe("new tab", () => {
    it.each<[string, (cell: Element) => void]>([
      ["Ctrl-click", (cell) => fireEvent.click(cell, { ctrlKey: true })],
      ["Cmd-click", (cell) => fireEvent.click(cell, { metaKey: true })],
      ["middle-click", middleClick],
    ])("%s opens the link in one", (_name, click) => {
      render(tableOf());
      click(cellAt("detail"));
      expect(windowOpen).toHaveBeenCalledTimes(1);
      expect(windowOpen).toHaveBeenCalledWith(screen.getByText<HTMLAnchorElement>("Open").href, "_blank", "noopener");
      expect(open).not.toHaveBeenCalled();
    });

    it("a button title takes Ctrl and Cmd as a plain click and ignores the middle button", () => {
      mocks.columns = [col("name", () => <button onClick={open}>Edit</button>), col("type")];
      render(tableOf());
      fireEvent.click(cellAt("detail"), { ctrlKey: true });
      fireEvent.click(cellAt("detail"), { metaKey: true });
      expect(open).toHaveBeenCalledTimes(2);
      expect(middleDown(cellAt("detail"))).toBe(true);
      middleClick(cellAt("detail"));
      expect(open).toHaveBeenCalledTimes(2);
      expect(windowOpen).not.toHaveBeenCalled();
    });

    it("a right click does nothing", () => {
      render(tableOf());
      fireEvent(cellAt("detail"), new MouseEvent("auxclick", { bubbles: true, button: 2 }));
      expect(open).not.toHaveBeenCalled();
      expect(windowOpen).not.toHaveBeenCalled();
    });

    it("the middle button starts no scroll mode, and the main one still selects text", () => {
      render(tableOf());
      // fireEvent returns false when the default was prevented.
      expect(middleDown(cellAt("detail"))).toBe(false);
      expect(fireEvent.mouseDown(cellAt("detail"), { button: 0 })).toBe(true);
    });
  });

  describe("rowTarget", () => {
    const rowTarget = (item: any) => ({ href: `/movements/${item.id}`, label: `Open ${item.name}` });

    it("is what the click activates, not the title's link", () => {
      render(tableOf({ rowTarget }));
      fireEvent.click(cellAt("detail"));
      expect(mocks.visited).toEqual(["/movements/1"]);
      expect(open).not.toHaveBeenCalled();

      middleClick(cellAt("detail"));
      expect(windowOpen).toHaveBeenCalledWith(expect.stringMatching(/\/movements\/1$/), "_blank", "noopener");
    });

    it('works when the title has data-phone-tap="none"', () => {
      mocks.columns = [col("name", () => <span data-phone-tap="none">Bravo</span>), col("type")];
      render(tableOf({ rowTarget }));
      fireEvent.click(cellAt("detail"));
      expect(mocks.visited).toEqual(["/movements/1"]);
      expect(rowOf()).toHaveAttribute("data-row-opens");
    });

    it("is a named link in the title cell that Tab reaches after the title's", async () => {
      render(tableOf({ rowTarget }));
      const target = screen.getByRole("link", { name: "Open Bravo" });
      expect(target).toBe(screen.getByTestId("list-row-target"));
      expect(cellAt("title")).toContainElement(target);

      const user = userEvent.setup();
      await user.tab();
      expect(screen.getByText("Open")).toHaveFocus();
      await user.tab();
      expect(target).toHaveFocus();
    });

    it("leaves the title's own link to itself", () => {
      render(tableOf({ rowTarget }));
      fireEvent.click(screen.getByText("Open"));
      expect(open).toHaveBeenCalledTimes(1);
      expect(mocks.visited).toEqual([]);
    });

    it("falls back to the title for a row without one", () => {
      render(tableOf({ rowTarget: () => undefined }));
      expect(screen.queryByTestId("list-row-target")).toBeNull();
      fireEvent.click(cellAt("detail"));
      expect(open).toHaveBeenCalledTimes(1);
    });
  });

  describe("data-row-opens", () => {
    it("is on the rows that open something only", () => {
      mocks.columns = [col("name", (item) => (item.id === "1" ? link("Open", open) : item.name)), col("type")];
      render(tableOf({}, items));
      expect(screen.getByText("Rental").closest("tr")).toHaveAttribute("data-row-opens");
      expect(screen.getByText("Sale").closest("tr")).not.toHaveAttribute("data-row-opens");
    });

    it("follows a title link added or removed later", async () => {
      let show: (value: boolean) => void = () => {};
      function Late() {
        const [linked, setLinked] = useState(false);
        show = setLinked;
        return linked ? link("Open", open) : <span>Bravo</span>;
      }
      mocks.columns = [col("name", () => <Late />), col("type")];
      render(tableOf());
      expect(rowOf()).not.toHaveAttribute("data-row-opens");
      act(() => show(true));
      await waitFor(() => expect(rowOf()).toHaveAttribute("data-row-opens"));
      act(() => show(false));
      await waitFor(() => expect(rowOf()).not.toHaveAttribute("data-row-opens"));
    });

    it("follows a title button that becomes disabled", async () => {
      let disable: (value: boolean) => void = () => {};
      function Edit() {
        const [disabled, setDisabled] = useState(false);
        disable = setDisabled;
        return <button disabled={disabled}>Edit</button>;
      }
      mocks.columns = [col("name", () => <Edit />), col("type")];
      render(tableOf());
      expect(rowOf()).toHaveAttribute("data-row-opens");
      act(() => disable(true));
      await waitFor(() => expect(rowOf()).not.toHaveAttribute("data-row-opens"));
    });
  });

  it("with onRowClick calls that function only", () => {
    const onRowClick = vi.fn();
    render(tableOf({ onRowClick }));
    expect(rowOf()).not.toHaveAttribute("data-row-opens");

    fireEvent.click(cellAt("detail"));
    fireEvent.click(cellAt("detail"), { ctrlKey: true });
    expect(onRowClick).toHaveBeenCalledTimes(2);
    expect(onRowClick).toHaveBeenLastCalledWith(items[0]);
    expect(open).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText("Open"));
    expect(onRowClick).toHaveBeenCalledTimes(3);
    expect(open).toHaveBeenCalledTimes(1);

    expect(middleDown(cellAt("detail"))).toBe(true);
    middleClick(cellAt("detail"));
    expect(onRowClick).toHaveBeenCalledTimes(3);
    expect(windowOpen).not.toHaveBeenCalled();
  });

  it("opens nothing from an expanded row, a group row or the summary row", () => {
    render(
      tableOf({
        groupBy: "type",
        groupLabel: (key) => `Group ${key}`,
        renderExpandedRow: () => <p>Detail</p>,
        defaultExpanded: true,
        summaryCells: { type: "Total" },
      }),
    );
    for (const text of ["Group Rental", "Detail", "Total"]) {
      const element = screen.getByText(text);
      fireEvent.click(element);
      middleClick(element);
      expect(element.closest("tr")).not.toHaveAttribute("data-row-opens");
    }
    expect(open).not.toHaveBeenCalled();
    expect(windowOpen).not.toHaveBeenCalled();
  });
});
