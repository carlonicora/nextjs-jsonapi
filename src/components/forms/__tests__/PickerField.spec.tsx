import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ComponentProps } from "react";
import { useForm, UseFormReturn } from "react-hook-form";
import { describe, expect, it, vi } from "vitest";
import { Popover } from "../../../shadcnui/ui/popover";
import { FormFieldWrapper } from "../FormFieldWrapper";
import { PickerBox, PickerField } from "../PickerField";

const LONG_NAME = "Un nome molto lungo";

function renderField(props: Partial<ComponentProps<typeof PickerField>> = {}) {
  return render(
    <Popover open={false}>
      <PickerField hasValue={false} value="" placeholder="Cerca" {...props} />
    </Popover>,
  );
}

const clearIcons = (container: HTMLElement) => container.querySelectorAll("svg.lucide-circle-x");

/** One line, cut with dots, in a box with the height classes of an `Input`. */
function expectFits(shown: HTMLElement) {
  expect(shown).toHaveClass("min-w-0", "flex-1", "truncate", "text-start");
  expect(shown.parentElement).toHaveClass("border-input", "h-7", "max-md:h-10");
  expect(shown.closest("[data-slot=popover-trigger]")).toHaveClass("min-w-0");
}

describe("PickerField", () => {
  it("keeps a value on one line, in a box as tall as an input", () => {
    renderField({ hasValue: true, value: LONG_NAME });
    const shown = screen.getByText(LONG_NAME);
    expectFits(shown);
    expect(shown.parentElement).not.toHaveClass("text-muted-foreground");
  });

  it("keeps the placeholder on one line, in the muted colour", () => {
    renderField();
    const shown = screen.getByText("Cerca");
    expectFits(shown);
    expect(shown.parentElement).toHaveClass("text-muted-foreground");
  });

  it("a chosen record with an empty name is still chosen", () => {
    const { container } = renderField({ hasValue: true, value: "", onClear: vi.fn() });
    expect(screen.queryByText("Cerca")).not.toBeInTheDocument();
    expect(clearIcons(container)).toHaveLength(1);
  });

  it("the X clears and does not open the list", async () => {
    const onClear = vi.fn();
    const onOpenChange = vi.fn();
    const { container } = render(
      <Popover open={false} onOpenChange={onOpenChange}>
        <PickerField hasValue value={LONG_NAME} placeholder="Cerca" onClear={onClear} />
      </Popover>,
    );
    await userEvent.click(clearIcons(container)[0]);
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it.each<[string, Partial<ComponentProps<typeof PickerField>>]>([
    ["without a value", { hasValue: false, onClear: () => {} }],
    ["without onClear", { hasValue: true, value: LONG_NAME }],
    ["when disabled", { hasValue: true, value: LONG_NAME, onClear: () => {}, disabled: true }],
  ])("shows no X %s", (_case, props) => {
    const { container } = renderField(props);
    expect(clearIcons(container)).toHaveLength(0);
  });

  it("disabled: the button cannot be pressed and the box says so", () => {
    renderField({ hasValue: true, value: LONG_NAME, disabled: true });
    expect(screen.getByRole("button")).toBeDisabled();
    expect(screen.getByText(LONG_NAME).parentElement).toHaveClass("cursor-not-allowed", "opacity-50");
  });

  it("leading is drawn only with a value, and does not shrink", () => {
    const leading = <i data-testid="leading" />;
    const { unmount } = renderField({ hasValue: true, value: LONG_NAME, leading });
    expect(screen.getByTestId("leading").parentElement).toHaveClass("shrink-0");
    unmount();
    renderField({ leading });
    expect(screen.queryByTestId("leading")).not.toBeInTheDocument();
  });

  it("puts data-testid on the trigger", () => {
    renderField({ "data-testid": "picker" });
    expect(screen.getByTestId("picker")).toHaveAttribute("data-slot", "popover-trigger");
  });

  it("an invalid field can paint the box", () => {
    let form!: UseFormReturn<{ picked?: string }>;
    function Host() {
      form = useForm<{ picked?: string }>();
      return (
        <FormFieldWrapper form={form} name="picked" testId="field">
          {() => (
            <Popover open={false}>
              <PickerField hasValue={false} value="" placeholder="Cerca" />
            </Popover>
          )}
        </FormFieldWrapper>
      );
    }
    const { container } = render(<Host />);
    act(() => form.setError("picked", { message: "Obbligatorio" }));
    expect(screen.getByTestId("field")).toHaveAttribute("data-invalid", "true");
    expect(container.querySelector("[data-slot=popover-trigger] .border-input")).toBe(
      screen.getByText("Cerca").parentElement,
    );
  });
});

describe("PickerBox", () => {
  it("passes textId and className on", () => {
    render(
      <PickerBox textId="text" className="gap-2">
        Grigio
      </PickerBox>,
    );
    const shown = screen.getByText("Grigio");
    expect(shown).toHaveAttribute("id", "text");
    expect(shown.parentElement).toHaveClass("gap-2", "h-7");
  });
});
