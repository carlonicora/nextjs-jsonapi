import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { itCH } from "date-fns/locale";
import React from "react";
import { FormProvider, useForm, UseFormReturn } from "react-hook-form";
import { beforeEach, describe, expect, it, vi } from "vitest";
import itMessages from "../../../../messages/it.json";
import { FormTime } from "../FormTime";

const formatter = vi.hoisted(() => ({ twelveHourClock: false, locale: "it-IT" }));

// Translations resolve against the library's own Italian messages
vi.mock("../../../i18n", () => ({
  useI18nTranslations: () => (key: string) =>
    key.split(".").reduce<any>((node, part) => (node ? node[part] : undefined), itMessages) ?? key,
  useI18nLocale: () => formatter.locale,
  useI18nDateFnsLocale: () => itCH,
}));

vi.mock("../../../contexts/DateLocaleContext", () => ({
  useDateFormatter: () => ({
    locale: formatter.locale,
    isPublic: false,
    format: () => "",
    relative: () => "",
    twelveHourClock: formatter.twelveHourClock,
  }),
}));

function Harness({
  defaultValues,
  onChange,
  formRef,
  children,
}: {
  defaultValues: Record<string, string>;
  onChange?: (value?: string) => Promise<void>;
  formRef: { current?: UseFormReturn<any> };
  children?: (form: UseFormReturn<any>) => React.ReactNode;
}) {
  const form = useForm({ defaultValues });
  formRef.current = form;
  return (
    <FormProvider {...form}>
      {children ? children(form) : <FormTime form={form} id="dueTime" name="Ora" onChange={onChange} />}
    </FormProvider>
  );
}

async function openPopover(id = "dueTime") {
  await userEvent.click(screen.getByTestId(`${id}-trigger`));
  await waitFor(() => expect(screen.getByTestId(`${id}-hours`)).toBeInTheDocument());
}

async function pick(testId: string, label: string) {
  await userEvent.click(screen.getByTestId(testId));
  const listbox = await screen.findByRole("listbox");
  await userEvent.click(within(listbox).getByRole("option", { name: label }));
  await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
}

async function optionLabels(testId: string): Promise<string[]> {
  await userEvent.click(screen.getByTestId(testId));
  const listbox = await screen.findByRole("listbox");
  const labels = within(listbox)
    .getAllByRole("option")
    .map((option) => option.textContent ?? "");
  await userEvent.keyboard("{Escape}");
  return labels;
}

describe("FormTime", () => {
  beforeEach(() => {
    formatter.twelveHourClock = false;
    formatter.locale = "it-IT";
  });

  it("shows the Italian placeholder and no clear icon when the field is empty", () => {
    const formRef: { current?: UseFormReturn<any> } = {};
    render(<Harness defaultValues={{ dueTime: "" }} formRef={formRef} />);

    expect(screen.getByTestId("dueTime-trigger")).toHaveTextContent("Aggiungi ora");
    expect(screen.queryByTestId("dueTime-clear")).not.toBeInTheDocument();
  });

  it("starts the selects at 09 / 00 and writes the field only on the first pick", async () => {
    const formRef: { current?: UseFormReturn<any> } = {};
    const onChange = vi.fn(async () => {});
    render(<Harness defaultValues={{ dueTime: "" }} formRef={formRef} onChange={onChange} />);

    await openPopover();
    expect(screen.getByTestId("dueTime-hours")).toHaveTextContent("09");
    expect(screen.getByTestId("dueTime-minutes")).toHaveTextContent("00");
    expect(formRef.current!.getValues("dueTime")).toBe("");

    await pick("dueTime-hours", "09");
    expect(formRef.current!.getValues("dueTime")).toBe("09:00");
    expect(onChange).toHaveBeenLastCalledWith("09:00");

    await pick("dueTime-minutes", "30");
    expect(formRef.current!.getValues("dueTime")).toBe("09:30");
    expect(onChange).toHaveBeenLastCalledWith("09:30");
  });

  it("keeps an off-step minute as an option, shows it on the trigger and keeps it when the hour changes", async () => {
    const formRef: { current?: UseFormReturn<any> } = {};
    render(<Harness defaultValues={{ dueTime: "09:32" }} formRef={formRef} />);

    expect(screen.getByTestId("dueTime-trigger")).toHaveTextContent("09:32");

    await openPopover();
    const minutes = await optionLabels("dueTime-minutes");
    expect(minutes).toEqual(["00", "05", "10", "15", "20", "25", "30", "32", "35", "40", "45", "50", "55"]);

    await pick("dueTime-hours", "10");
    expect(formRef.current!.getValues("dueTime")).toBe("10:32");
  });

  it("shows a period select on a 12-hour locale and converts pm to 24-hour", async () => {
    formatter.twelveHourClock = true;
    formatter.locale = "en-US";
    const formRef: { current?: UseFormReturn<any> } = {};
    render(<Harness defaultValues={{ dueTime: "09:30" }} formRef={formRef} />);

    await openPopover();
    expect(screen.getByTestId("dueTime-period")).toBeInTheDocument();
    expect(screen.getByTestId("dueTime-hours")).toHaveTextContent("9");

    await pick("dueTime-period", "PM");
    expect(formRef.current!.getValues("dueTime")).toBe("21:30");
  });

  it("clears the field and calls onChange(undefined)", async () => {
    const formRef: { current?: UseFormReturn<any> } = {};
    const onChange = vi.fn(async () => {});
    render(<Harness defaultValues={{ dueTime: "09:30" }} formRef={formRef} onChange={onChange} />);

    await userEvent.click(screen.getByTestId("dueTime-clear"));

    expect(formRef.current!.getValues("dueTime")).toBe("");
    expect(onChange).toHaveBeenCalledWith(undefined);
    await waitFor(() => expect(screen.queryByTestId("dueTime-clear")).not.toBeInTheDocument());
  });

  it("reopens at 09 / 00 after a picked time is cleared", async () => {
    const formRef: { current?: UseFormReturn<any> } = {};
    render(<Harness defaultValues={{ dueTime: "" }} formRef={formRef} />);

    await openPopover();
    await pick("dueTime-hours", "14");
    expect(formRef.current!.getValues("dueTime")).toBe("14:00");
    await userEvent.keyboard("{Escape}");

    await userEvent.click(screen.getByTestId("dueTime-clear"));
    expect(formRef.current!.getValues("dueTime")).toBe("");

    await openPopover();
    expect(screen.getByTestId("dueTime-hours")).toHaveTextContent("09");
    expect(screen.getByTestId("dueTime-minutes")).toHaveTextContent("00");
  });

  it("gives two instances distinct test ids and label targets", async () => {
    const formRef: { current?: UseFormReturn<any> } = {};
    render(
      <Harness defaultValues={{ a: "", b: "" }} formRef={formRef}>
        {(form) => (
          <>
            <FormTime form={form} id="a" />
            <FormTime form={form} id="b" />
          </>
        )}
      </Harness>,
    );

    expect(screen.getByTestId("a-trigger")).toBeInTheDocument();
    expect(screen.getByTestId("b-trigger")).toBeInTheDocument();

    await openPopover("a");
    expect(screen.getByTestId("a-hours")).toHaveAttribute("id", "a-hours-select");
    expect(screen.getByTestId("a-minutes")).toHaveAttribute("id", "a-minutes-select");
    expect(screen.getByText("Ore").closest("label")).toHaveAttribute("for", "a-hours-select");
    expect(screen.getByText("Minuti").closest("label")).toHaveAttribute("for", "a-minutes-select");
    await userEvent.keyboard("{Escape}");

    await openPopover("b");
    expect(screen.getByTestId("b-hours")).toHaveAttribute("id", "b-hours-select");
    expect(screen.getByTestId("b-minutes")).toHaveAttribute("id", "b-minutes-select");
    expect(screen.getByText("Ore").closest("label")).toHaveAttribute("for", "b-hours-select");
  });
});
