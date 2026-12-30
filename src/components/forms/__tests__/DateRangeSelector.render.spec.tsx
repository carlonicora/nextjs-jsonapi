import { NextIntlClientProvider } from "next-intl";
import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import itMessages from "../../../../messages/it.json";
import { renderWithProviders, screen, userEvent } from "../../../testing";
import { DateRangeSelector } from "../DateRangeSelector";

// vitest.setup.ts replaces next-intl with a stub whose t() returns the key; the trigger's own text is
// pinned here, so this spec reads the real next-intl and the library's Italian messages.
vi.mock("next-intl", async () => await vi.importActual<typeof import("next-intl")>("next-intl"));

function italian(ui: ReactElement) {
  return (
    <NextIntlClientProvider locale="it" messages={itMessages} timeZone="Europe/Rome">
      {ui}
    </NextIntlClientProvider>
  );
}

const RANGE = { from: new Date(2026, 11, 1), to: new Date(2026, 11, 10) };
const DEC_19 = new Date(2026, 11, 19);
const DEC_20 = new Date(2026, 11, 20);

/** The calendar day button for a date (`CalendarDayButton` sets `data-day` to the local date string). */
function dayButton(date: Date): HTMLElement {
  const button = document.querySelector<HTMLElement>(`button[data-day="${date.toLocaleDateString()}"]`);
  if (!button) throw new Error(`No day button for ${date.toDateString()}`);
  return button;
}

describe("DateRangeSelector rendering", () => {
  it("puts triggerTestId on the trigger and disables the days after disabledAfter", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      italian(
        <DateRangeSelector onDateChange={vi.fn()} initialRange={RANGE} disabledAfter={DEC_19} triggerTestId="period" />,
      ),
    );

    const trigger = screen.getByTestId("period");
    await user.click(trigger);

    expect(dayButton(DEC_20)).toBeDisabled();
    expect(dayButton(DEC_19)).not.toBeDisabled();
  });

  it("disables no day without disabledAfter", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      italian(<DateRangeSelector onDateChange={vi.fn()} initialRange={RANGE} triggerTestId="period" />),
    );

    await user.click(screen.getByTestId("period"));

    const days = Array.from(document.querySelectorAll<HTMLButtonElement>("button[data-day]"));
    expect(days.length).toBeGreaterThan(0);
    expect(days.filter((day) => day.disabled)).toHaveLength(0);
  });

  describe("compact", () => {
    const selector = (props: { initialRange?: typeof RANGE; onDateChange?: () => void }) =>
      italian(
        <DateRangeSelector
          compact
          avoidSettingDates
          placeholder="Consegna Prevista"
          triggerTestId="period"
          onDateChange={props.onDateChange ?? vi.fn()}
          initialRange={props.initialRange}
        />,
      );

    it("shows the placeholder and is not 300 px wide, before and after mount", () => {
      const before = document.createElement("div");
      before.innerHTML = renderToString(selector({}));
      const serverTrigger = before.querySelector('[data-testid="period"]');
      expect(serverTrigger).toHaveTextContent(/^Consegna Prevista$/);
      expect(serverTrigger).not.toHaveClass("w-[300px]");
      expect(serverTrigger).not.toHaveAttribute("id", "date");

      renderWithProviders(selector({}));
      const trigger = screen.getByTestId("period");
      expect(trigger).toHaveTextContent(/^Consegna Prevista$/);
      expect(trigger).not.toHaveClass("w-[300px]");
      expect(trigger).not.toHaveAttribute("id", "date");
    });

    it("closed with one day picked, it shows the applied range again", async () => {
      const user = userEvent.setup();
      const onDateChange = vi.fn();
      renderWithProviders(selector({ initialRange: RANGE, onDateChange }));
      const trigger = screen.getByTestId("period");
      const applied = trigger.textContent;

      await user.click(trigger);
      await user.click(dayButton(DEC_19));
      expect(trigger.textContent).not.toBe(applied);
      await user.keyboard("{Escape}");

      expect(trigger.textContent).toBe(applied);
      expect(onDateChange).not.toHaveBeenCalled();
    });

    it("closed with one day picked and no applied range, it shows the placeholder again", async () => {
      const user = userEvent.setup();
      const onDateChange = vi.fn();
      renderWithProviders(selector({ onDateChange }));
      const trigger = screen.getByTestId("period");

      await user.click(trigger);
      // The empty calendar opens on the current month, whatever it is.
      const today = new Date();
      await user.click(dayButton(new Date(today.getFullYear(), today.getMonth(), 15)));
      expect(trigger).not.toHaveTextContent("Consegna Prevista");
      await user.keyboard("{Escape}");

      expect(trigger).toHaveTextContent(/^Consegna Prevista$/);
      expect(onDateChange).not.toHaveBeenCalled();
    });
  });

  it("without compact the trigger keeps its width and its own text", () => {
    renderWithProviders(italian(<DateRangeSelector avoidSettingDates onDateChange={vi.fn()} triggerTestId="period" />));

    const trigger = screen.getByTestId("period");
    expect(trigger).toHaveClass("w-[300px]");
    expect(trigger).toHaveAttribute("id", "date");
    expect(trigger).toHaveTextContent(/^Scegli una data$/);
  });
});
