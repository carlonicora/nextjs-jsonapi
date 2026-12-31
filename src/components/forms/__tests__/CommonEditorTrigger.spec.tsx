import { fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, it } from "vitest";
import { ActionBarProvider } from "../../../contexts/ActionBarContext";
import { Dialog, DialogContent, DialogTitle } from "../../../shadcnui";
import { CommonEditorTrigger } from "../CommonEditorTrigger";

function renderTrigger(inRow: boolean, props: Partial<ComponentProps<typeof CommonEditorTrigger>>) {
  return render(
    <ActionBarProvider value={inRow}>
      <Dialog>
        <CommonEditorTrigger isEdit={false} testId="x-edit" {...props} />
        <DialogContent>
          <DialogTitle>Form</DialogTitle>
        </DialogContent>
      </Dialog>
    </ActionBarProvider>,
  );
}

describe("CommonEditorTrigger", () => {
  it("labels the edit pencil in the row below the title, as one solid button", () => {
    renderTrigger(true, { isEdit: true });
    // One match: no button nested in the trigger.
    const button = screen.getByRole("button", { name: "ui.buttons.edit" });
    expect(button).toHaveClass("bg-primary");
    expect(button).not.toHaveClass("text-muted-foreground");
    expect(button).toHaveAttribute("data-testid", "x-edit");
    expect(button.querySelector("svg")).not.toBeNull();
  });

  it("keeps the bare pencil outside the row", () => {
    renderTrigger(false, { isEdit: true });
    const button = screen.getByTestId("x-edit");
    expect(screen.getAllByRole("button")).toEqual([button]);
    expect(button).toHaveTextContent("");
    expect(button).toHaveAccessibleName("ui.buttons.edit");
    expect(button).toHaveClass("text-muted-foreground");
    expect(button).not.toHaveClass("bg-primary");
  });

  describe.each([
    ["in the row", true],
    ["outside the row", false],
  ])("%s", (_place, inRow) => {
    it.each([
      ["the default create label", {}, "ui.buttons.create"],
      ["a create label of its own", { create: "New note" }, "New note"],
      ["a title", { isEdit: true, title: "Rename" }, "Rename"],
    ])("draws %s in one outlined button", (_name, props, label) => {
      renderTrigger(inRow, props);
      const button = screen.getByRole("button", { name: label });
      expect(button).toHaveTextContent(label);
      expect(button).toHaveClass("border-border");
      expect(button).toHaveAttribute("data-testid", "x-edit");
    });

    it("opens the dialog", () => {
      renderTrigger(inRow, { isEdit: true });
      fireEvent.click(screen.getByTestId("x-edit"));
      expect(screen.getByRole("dialog", { name: "Form" })).toBeInTheDocument();
    });
  });
});
