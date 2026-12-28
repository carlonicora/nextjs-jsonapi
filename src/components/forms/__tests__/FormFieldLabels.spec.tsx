import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ReactNode } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { describe, expect, it, vi } from "vitest";
import { Popover, PopoverTrigger, TooltipProvider } from "../../../shadcnui";
import { FormCheckbox } from "../FormCheckbox";
import { FormDate } from "../FormDate";
import { FormDateTime } from "../FormDateTime";
import { FormFieldWrapper } from "../FormFieldWrapper";
import { FormInput } from "../FormInput";
import { FormPassword } from "../FormPassword";
import { FormPlaceAutocomplete } from "../FormPlaceAutocomplete";
import { FormSelect } from "../FormSelect";
import { FormSlider } from "../FormSlider";
import { FormSwitch } from "../FormSwitch";
import { FormTextarea } from "../FormTextarea";
import { FormTime } from "../FormTime";
import { GdprConsentCheckbox } from "../GdprConsentCheckbox";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key, useLocale: () => "en" }));

let form: UseFormReturn<any>;

function Harness({ children, values = {} }: { children: (form: any) => ReactNode; values?: Record<string, unknown> }) {
  form = useForm<any>({ defaultValues: values });
  return <TooltipProvider>{children(form)}</TooltipProvider>;
}

/** Every id in the document is there once, and every id a relation points at exists. */
function expectSoundIds() {
  const all = Array.from(document.querySelectorAll("[id]")).map((element) => element.id);
  expect(new Set(all).size).toBe(all.length);
  for (const attribute of ["for", "aria-labelledby", "aria-describedby"]) {
    document.querySelectorAll(`[${attribute}]`).forEach((element) => {
      for (const id of element.getAttribute(attribute)!.split(" ")) expect(all).toContain(id);
    });
  }
}

describe("form fields and their labels", () => {
  it.each([
    ["FormInput", (f: any) => <FormInput form={f} id="field" name="Title" description="Help" />],
    [
      "FormInput currency",
      (f: any) => <FormInput form={f} id="field" name="Title" description="Help" type="currency" />,
    ],
    ["FormTextarea", (f: any) => <FormTextarea form={f} id="field" name="Title" description="Help" />],
    ["FormDate", (f: any) => <FormDate form={f} id="field" name="Title" description="Help" />],
    [
      "FormPlaceAutocomplete",
      (f: any) => <FormPlaceAutocomplete form={f} id="field" name="Title" description="Help" />,
    ],
  ])("%s: the label names the text box and moves the focus to it", async (_name, field) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Harness>{field}</Harness>);
    const box = screen.getByRole("textbox", { name: "Title" });
    expect(box).toHaveAccessibleDescription("Help");
    expect(screen.getByLabelText("Title")).toBe(box);

    await userEvent.click(screen.getByText("Title"));

    expect(document.activeElement).toBe(box);
    expect(screen.queryByRole("dialog")).toBeNull();
    expectSoundIds();
  });

  it("FormPassword: the label names the password box", () => {
    render(<Harness>{(f) => <FormPassword form={f} id="field" name="Secret" description="Help" />}</Harness>);
    const box = screen.getByLabelText("Secret");
    expect(box).toHaveAttribute("type", "password");
    expect(box).toHaveAccessibleDescription("Help");
    expectSoundIds();
  });

  it("FormSelect: the label names the select and a click on it does not open it", async () => {
    render(
      <Harness values={{ field: "a" }}>
        {(f) => <FormSelect form={f} id="field" name="Kind" description="Help" values={[{ id: "a", text: "Alpha" }]} />}
      </Harness>,
    );
    const select = screen.getByRole("combobox", { name: "Kind" });
    expect(select).toHaveAccessibleDescription("Help");
    expect(select).toHaveTextContent("Alpha");

    await userEvent.click(screen.getByText("Kind"));

    expect(select).toHaveAttribute("aria-expanded", "false");
    expectSoundIds();
  });

  it("FormSlider: the label names the slider", () => {
    render(
      <Harness values={{ field: 20 }}>
        {(f) => <FormSlider form={f} id="field" name="Share" description="Help" />}
      </Harness>,
    );
    expect(screen.getByRole("group", { name: "Share" })).toHaveAccessibleDescription("Help");
    // jsdom has no layout, so the thumb stays hidden and has no computed name there: its label is read directly.
    const thumb = screen.getByRole("slider", { hidden: true });
    expect(thumb).toHaveAttribute("aria-labelledby", screen.getByText("Share").id);
    expectSoundIds();
  });

  it.each([
    ["FormDateTime", (f: any) => <FormDateTime form={f} id="field" name="Start" description="Help" />],
    ["FormTime", (f: any) => <FormTime form={f} id="field" name="Start" description="Help" />],
  ])("%s: the label names the group, a click on it opens nothing", async (_name, field) => {
    render(<Harness>{field}</Harness>);
    const group = screen.getByRole("group", { name: "Start" });
    expect(group).toHaveAccessibleDescription("Help");

    await userEvent.click(screen.getByText("Start"));

    expect(screen.queryByRole("dialog")).toBeNull();
    expectSoundIds();
  });

  it("FormSwitch: the text names the switch, describes it and toggles it once", async () => {
    render(
      <Harness values={{ field: false }}>
        {(f) => <FormSwitch form={f} id="field" name="Active" description="Help" />}
      </Harness>,
    );
    const control = screen.getByRole("switch", { name: "Active" });
    expect(control).toHaveAccessibleDescription("Help");

    await userEvent.click(screen.getByText("Active"));

    expect(form.getValues("field")).toBe(true);
    expectSoundIds();
  });

  it("GdprConsentCheckbox: the text names the box and toggles it, a link inside it does not", async () => {
    render(
      <Harness values={{ field: false }}>
        {(f) => (
          <GdprConsentCheckbox
            form={f}
            id="field"
            description="Help"
            label={
              <>
                I accept the <a href="#terms">terms</a>
              </>
            }
          />
        )}
      </Harness>,
    );
    const box = screen.getByRole("checkbox", { name: "I accept the terms" });
    expect(box).toHaveAccessibleDescription("Help");

    // A plain click: user-event forwards every click inside a label to its control, a browser spares a link.
    fireEvent.click(screen.getByText("terms"));
    expect(form.getValues("field")).toBe(false);
    await userEvent.click(screen.getByText(/I accept the/));
    expect(form.getValues("field")).toBe(true);
    expectSoundIds();
  });

  it("two forms with the same field names share no id, and each label works its own control", async () => {
    render(
      <>
        <Harness values={{ active: false, title: "" }}>
          {(f) => (
            <div data-testid="one">
              <FormCheckbox form={f} id="active" name="First" />
              <FormInput form={f} id="title" name="First title" />
            </div>
          )}
        </Harness>
        <Harness values={{ active: false, title: "" }}>
          {(f) => (
            <div data-testid="two">
              <FormCheckbox form={f} id="active" name="Second" />
              <FormInput form={f} id="title" name="Second title" />
            </div>
          )}
        </Harness>
      </>,
    );

    await userEvent.click(screen.getByText("Second"));

    expect(screen.getByRole("checkbox", { name: "First" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Second" })).toBeChecked();
    expectSoundIds();
  });

  it("an error is part of the description, and marks the control invalid", async () => {
    render(<Harness>{(f) => <FormInput form={f} id="field" name="Title" description="Help" />}</Harness>);
    const box = screen.getByRole("textbox", { name: "Title" });
    expect(box).not.toHaveAttribute("aria-invalid");

    await act(async () => form.setError("field", { message: "Required" }));

    expect(box).toHaveAccessibleDescription("Help Required");
    expect(box).toHaveAttribute("aria-invalid", "true");
    expectSoundIds();
  });

  it("custom children: the field is a named, described group and its button keeps its own name", async () => {
    const onClick = vi.fn();
    render(
      <Harness>
        {(f) => (
          <FormFieldWrapper form={f} name="field" label="Project" description="Help">
            {() => (
              <button type="button" onClick={onClick}>
                Acme
              </button>
            )}
          </FormFieldWrapper>
        )}
      </Harness>,
    );
    expect(screen.getByRole("group", { name: "Project" })).toHaveAccessibleDescription("Help");
    expect(screen.getByRole("button", { name: "Acme" })).toBeInTheDocument();

    await userEvent.click(screen.getByText("Project"));

    expect(onClick).not.toHaveBeenCalled();
    expectSoundIds();
  });

  it("an invalid field paints the box of a picker, and leaves the caller's own classes in place", async () => {
    render(
      <Harness>
        {(f) => (
          <FormFieldWrapper form={f} name="field" label="Project" className="col-span-2">
            {() => (
              <Popover>
                <PopoverTrigger>
                  <div className="border-input">Acme</div>
                </PopoverTrigger>
              </Popover>
            )}
          </FormFieldWrapper>
        )}
      </Harness>,
    );
    const field = screen.getByRole("group", { name: "Project" });
    expect(field).toHaveClass(
      "col-span-2",
      "data-[invalid=true]:[&_[data-slot=popover-trigger]_.border-input]:border-destructive",
    );
    expect(field.querySelector("[data-slot=popover-trigger] .border-input")).toHaveTextContent("Acme");
    expect(field).toHaveAttribute("data-invalid", "false");

    await act(async () => form.setError("field", { message: "Required" }));

    expect(field).toHaveAttribute("data-invalid", "true");
  });

  it("a custom input takes the label through the render argument", async () => {
    render(
      <Harness>
        {(f) => (
          <FormFieldWrapper form={f} name="field" label="Port" labelFor="input" labelAction={<button>Reset</button>}>
            {(field, _state, control) => <input {...field} {...control} value={field.value ?? ""} />}
          </FormFieldWrapper>
        )}
      </Harness>,
    );
    expect(screen.getByLabelText("Port")).toBe(screen.getByRole("textbox", { name: "Port" }));
    expectSoundIds();
  });

  it("a field without a label names nothing", () => {
    render(
      <Harness>
        {(f) => (
          <FormFieldWrapper form={f} name="field">
            {() => <output />}
          </FormFieldWrapper>
        )}
      </Harness>,
    );
    expect(screen.getByRole("group")).not.toHaveAttribute("aria-labelledby");
    expectSoundIds();
  });
});
