import { act, fireEvent, render, screen } from "@testing-library/react";
import { enGB } from "date-fns/locale";
import { useForm, UseFormReturn } from "react-hook-form";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FormDateTime } from "../FormDateTime";

vi.mock("../../../i18n", () => ({
  useI18nLocale: () => "en-GB",
  useI18nDateFnsLocale: () => enGB,
  useI18nTranslations: () => (key: string) => key,
}));

vi.mock("../../../contexts/DateLocaleContext", () => ({
  useDateFormatter: () => ({ locale: "en-GB", twelveHourClock: false, format: (date: Date) => date.toDateString() }),
}));

let form: UseFormReturn<{ at?: Date }>;

function Harness({ at }: { at?: Date }) {
  form = useForm<{ at?: Date }>({ defaultValues: { at } });
  return <FormDateTime form={form} id="at" />;
}

const trigger = () => screen.getAllByRole("button")[0];
/** The month on screen, as the calendar names its grid. */
const shownMonth = () => screen.getByRole("grid").getAttribute("aria-label");

describe("FormDateTime", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 7, 10, 0) });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("opens an empty field on the current month", async () => {
    render(<Harness />);
    fireEvent.click(trigger());
    await screen.findByRole("grid");
    expect(shownMonth()).toBe("December 2026");
  });

  it("opens on the month of a value written from outside after it was drawn", async () => {
    render(<Harness />);
    act(() => form.setValue("at", new Date(2027, 2, 15, 9, 0)));
    fireEvent.click(trigger());
    await screen.findByRole("grid");
    expect(shownMonth()).toBe("March 2027");
  });
});
