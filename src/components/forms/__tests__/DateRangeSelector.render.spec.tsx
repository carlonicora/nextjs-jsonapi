import { describe, expect, it, vi } from "vitest";
import { renderWithProviders, screen, userEvent } from "../../../testing";
import { DateRangeSelector } from "../DateRangeSelector";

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
      <DateRangeSelector onDateChange={vi.fn()} initialRange={RANGE} disabledAfter={DEC_19} triggerTestId="period" />,
    );

    const trigger = screen.getByTestId("period");
    await user.click(trigger);

    expect(dayButton(DEC_20)).toBeDisabled();
    expect(dayButton(DEC_19)).not.toBeDisabled();
  });

  it("disables no day without disabledAfter", async () => {
    const user = userEvent.setup();
    renderWithProviders(<DateRangeSelector onDateChange={vi.fn()} initialRange={RANGE} triggerTestId="period" />);

    await user.click(screen.getByTestId("period"));

    const days = Array.from(document.querySelectorAll<HTMLButtonElement>("button[data-day]"));
    expect(days.length).toBeGreaterThan(0);
    expect(days.filter((day) => day.disabled)).toHaveLength(0);
  });
});
