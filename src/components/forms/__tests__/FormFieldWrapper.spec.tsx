import { act, render, screen } from "@testing-library/react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { describe, expect, it } from "vitest";
import { FormFieldWrapper } from "../FormFieldWrapper";

type Values = { project?: { id: string; name: string } };

const STORED = { id: "p1", name: "Stored project" };
const OTHER = { id: "p2", name: "Other project" };

describe("FormFieldWrapper", () => {
  let form: UseFormReturn<Values>;
  let formRenders = 0;

  function Harness({ project }: { project?: Values["project"] }) {
    form = useForm<Values>({ defaultValues: { project } });
    formRenders++;
    return (
      <FormFieldWrapper form={form} name="project">
        {(field) => <output>{(field.value as Values["project"])?.name ?? "empty"}</output>}
      </FormFieldWrapper>
    );
  }
  const shown = () => screen.getByRole("status").textContent;
  const set = (project?: Values["project"]) =>
    act(async () => form.setValue("project", project, { shouldDirty: true }));

  it("shows the stored value, then an empty field once it is cleared with undefined", async () => {
    render(<Harness project={STORED} />);
    expect(shown()).toBe("Stored project");

    await set(undefined);

    expect(shown()).toBe("empty");
    expect(form.getValues("project")).toBeUndefined();
  });

  it("clears a value picked after the stored one, and shows a value picked after a clear", async () => {
    render(<Harness project={STORED} />);

    await set(OTHER);
    expect(shown()).toBe("Other project");
    await set(undefined);
    expect(shown()).toBe("empty");
    await set(STORED);
    expect(shown()).toBe("Stored project");
  });

  it("shows the stored value again after a reset", async () => {
    render(<Harness project={STORED} />);
    await set(undefined);

    await act(async () => form.reset());

    expect(shown()).toBe("Stored project");
  });

  it("does not render the whole form again when a field is cleared", async () => {
    render(<Harness project={STORED} />);
    const before = formRenders;

    await act(async () => form.setValue("project", undefined));

    expect(shown()).toBe("empty");
    expect(formRenders).toBe(before);
  });
});
