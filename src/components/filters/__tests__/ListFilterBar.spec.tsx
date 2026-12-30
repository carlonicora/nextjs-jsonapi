import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import type { ReactElement } from "react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import itMessages from "../../../../messages/it.json";
import type { ListFilterControlProps, ListFilterDefinition, ListFilters, ListFilterValue } from "../../../hooks";
import { ListFilterBar } from "../ListFilterBar";
import { ListFilterEmptyState } from "../ListFilterEmptyState";

// vitest.setup.ts replaces next-intl with a stub whose t() returns the key. This spec pins the
// real texts, so it reads the real next-intl and the library's own Italian messages.
vi.mock("next-intl", async () => await vi.importActual<typeof import("next-intl")>("next-intl"));

const STATUS: ListFilterDefinition = {
  kind: "options",
  name: "status",
  label: "Stato",
  options: [
    { value: "draft", label: "Bozza" },
    { value: "sent", label: "Inviato" },
    { value: "closed", label: "Chiuso" },
  ],
};
const PERIOD: ListFilterDefinition = { kind: "period", name: "period", label: "Consegna Prevista" };
const OVERDUE: ListFilterDefinition = { kind: "toggle", name: "condition", label: "In ritardo", value: "overdue" };

function buildFilters(overrides: Partial<ListFilters>): ListFilters {
  return {
    definitions: [],
    values: {},
    query: undefined,
    active: false,
    ready: true,
    setValue: vi.fn(),
    clear: vi.fn(),
    ...overrides,
  };
}

function italian(ui: ReactElement) {
  return (
    <NextIntlClientProvider locale="it" messages={itMessages} timeZone="Europe/Rome">
      {ui}
    </NextIntlClientProvider>
  );
}

/** Holds the values as the hook does, so a change comes back to the bar as its new value. */
function StatefulBar({
  definitions,
  initial = {},
  setValue,
}: {
  definitions: ListFilterDefinition[];
  initial?: Record<string, ListFilterValue>;
  setValue: ListFilters["setValue"];
}) {
  const [values, setValues] = useState(initial);
  return (
    <>
      <ListFilterBar
        filters={buildFilters({
          definitions,
          values,
          setValue: (name, value) => {
            setValue(name, value);
            setValues(({ [name]: _previous, ...rest }) => (value ? { ...rest, [name]: value } : rest));
          },
        })}
      />
      <button type="button" onClick={() => setValues({})}>
        outside
      </button>
    </>
  );
}

/** The calendar day button for a date (`CalendarDayButton` sets `data-day` to the local date string). */
function dayButton(date: Date): HTMLElement {
  const button = document.querySelector<HTMLElement>(`button[data-day="${date.toLocaleDateString()}"]`);
  if (!button) throw new Error(`No day button for ${date.toDateString()}`);
  return button;
}

describe("ListFilterBar", () => {
  it("draws the filters in the order of the definitions and hands a record filter its props", () => {
    const setValue = vi.fn();
    const value = { values: ["id-1"], label: "Rossi Srl" };
    const renderRecord = vi.fn((props: ListFilterControlProps) => <button data-testid={props.testId}>x</button>);
    render(
      italian(
        <ListFilterBar
          filters={buildFilters({
            definitions: [
              { kind: "record", name: "account", label: "Cliente", render: renderRecord },
              STATUS,
              PERIOD,
              OVERDUE,
            ],
            values: { account: value },
            setValue,
          })}
        />,
      ),
    );

    expect(screen.getAllByTestId(/^list-filter-/).map((element) => element.dataset.testid)).toEqual([
      "list-filter-account",
      "list-filter-status",
      "list-filter-period",
      "list-filter-condition-overdue",
    ]);

    const props = renderRecord.mock.calls[0][0];
    expect(props).toEqual({
      label: "Cliente",
      value,
      onChange: expect.any(Function),
      testId: "list-filter-account",
    });
    props.onChange(undefined);
    expect(setValue).toHaveBeenCalledWith("account", undefined);
  });

  describe("status", () => {
    it.each([
      [undefined, "Stato"],
      [{ values: ["draft"] }, "Stato: Bozza"],
      [{ values: ["draft", "closed"] }, "Stato: 2 selezionati"],
    ])("with %o its button says %s", (value, text) => {
      render(
        italian(
          <ListFilterBar filters={buildFilters({ definitions: [STATUS], values: value ? { status: value } : {} })} />,
        ),
      );

      expect(screen.getByTestId("list-filter-status")).toHaveTextContent(new RegExp(`^${text}$`));
    });

    it("keeps the menu open while ticking, in the order of the options, and unticking the last clears it", async () => {
      const user = userEvent.setup();
      const setValue = vi.fn();
      render(italian(<StatefulBar definitions={[STATUS]} setValue={setValue} />));

      await user.click(screen.getByTestId("list-filter-status"));
      const closed = await screen.findByTestId("list-filter-status-option-closed");
      expect(closed).toHaveAttribute("role", "menuitemcheckbox");
      expect(closed).toHaveClass("max-md:min-h-[44px]");
      expect(closed).toHaveTextContent("Chiuso");

      await user.click(closed);
      expect(setValue).toHaveBeenLastCalledWith("status", { values: ["closed"] });
      expect(closed).toHaveAttribute("aria-checked", "true");

      await user.click(screen.getByTestId("list-filter-status-option-draft"));
      expect(setValue).toHaveBeenLastCalledWith("status", { values: ["draft", "closed"] });

      await user.click(screen.getByTestId("list-filter-status-option-draft"));
      await user.click(screen.getByTestId("list-filter-status-option-closed"));
      expect(setValue).toHaveBeenLastCalledWith("status", undefined);
      expect(screen.getByRole("menu")).toBeInTheDocument();
    });
  });

  describe("period", () => {
    // Only the clock: the empty calendar opens on the current month.
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date(2026, 11, 5));
    });
    afterEach(() => {
      vi.useRealTimers();
    });

    it("shows the label, then the picked days, keeping the focus on its button", async () => {
      const user = userEvent.setup();
      const setValue = vi.fn();
      render(italian(<StatefulBar definitions={[PERIOD]} setValue={setValue} />));

      const trigger = screen.getByTestId("list-filter-period");
      expect(trigger).toHaveTextContent(/^Consegna Prevista$/);

      await user.click(trigger);
      await user.click(dayButton(new Date(2026, 11, 10)));
      expect(setValue).not.toHaveBeenCalled();
      await user.click(dayButton(new Date(2026, 11, 20)));

      expect(setValue).toHaveBeenCalledTimes(1);
      expect(setValue).toHaveBeenCalledWith("period", { values: ["2026-12-10", "2026-12-20"] });
      expect(screen.getByTestId("list-filter-period")).toBe(trigger);
      expect(trigger).toHaveTextContent(/10.*2026 - .*20.*2026/);
      await waitFor(() => expect(trigger).toHaveFocus());
    });

    it("shows the period it is given, and Clear removes it", async () => {
      const user = userEvent.setup();
      const setValue = vi.fn();
      render(
        italian(
          <StatefulBar
            definitions={[PERIOD]}
            initial={{ period: { values: ["2026-12-01", "2026-12-31"] } }}
            setValue={setValue}
          />,
        ),
      );

      const trigger = screen.getByTestId("list-filter-period");
      expect(trigger).toHaveTextContent(/1.*2026 - .*31.*2026/);

      await user.click(trigger);
      await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Svuota" }));

      expect(setValue).toHaveBeenCalledWith("period", undefined);
      expect(trigger).toHaveTextContent(/^Consegna Prevista$/);
    });

    it("empties its button when the period is removed from outside", async () => {
      const user = userEvent.setup();
      const setValue = vi.fn();
      render(
        italian(
          <StatefulBar
            definitions={[PERIOD]}
            initial={{ period: { values: ["2026-12-01", "2026-12-31"] } }}
            setValue={setValue}
          />,
        ),
      );

      await user.click(screen.getByRole("button", { name: "outside" }));

      expect(screen.getByTestId("list-filter-period")).toHaveTextContent(/^Consegna Prevista$/);
      expect(setValue).not.toHaveBeenCalled();
    });

    it("empties its button when a period picked here is then removed from outside", async () => {
      const user = userEvent.setup();
      render(italian(<StatefulBar definitions={[PERIOD]} setValue={vi.fn()} />));

      await user.click(screen.getByTestId("list-filter-period"));
      await user.click(dayButton(new Date(2026, 11, 10)));
      await user.click(dayButton(new Date(2026, 11, 20)));
      await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
      await user.click(screen.getByRole("button", { name: "outside" }));

      expect(screen.getByTestId("list-filter-period")).toHaveTextContent(/^Consegna Prevista$/);
    });
  });

  it("a toggle is pressed or not, and sets or removes its value", async () => {
    const user = userEvent.setup();
    const setValue = vi.fn();
    render(italian(<StatefulBar definitions={[OVERDUE]} setValue={setValue} />));

    const toggle = screen.getByTestId("list-filter-condition-overdue");
    expect(toggle).toHaveTextContent("In ritardo");
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    await user.click(toggle);
    expect(setValue).toHaveBeenLastCalledWith("condition", { values: ["overdue"] });
    expect(toggle).toHaveAttribute("aria-pressed", "true");

    await user.click(toggle);
    expect(setValue).toHaveBeenLastCalledWith("condition", undefined);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
  });
});

describe("ListFilterEmptyState", () => {
  it("says that nothing matches and clears the filters once", async () => {
    const user = userEvent.setup();
    const clear = vi.fn();
    render(italian(<ListFilterEmptyState filters={buildFilters({ active: true, clear })} />));

    expect(screen.getByText("Nessun record corrisponde ai filtri.")).toBeInTheDocument();
    const button = screen.getByTestId("list-filters-clear");
    expect(button).toHaveTextContent("Rimuovi i filtri");

    await user.click(button);
    expect(clear).toHaveBeenCalledTimes(1);
  });
});
