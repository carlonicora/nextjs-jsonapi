import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ push: vi.fn(), errorToast: vi.fn() }));

vi.mock("../../../i18n", () => ({
  useI18nTranslations: () => (key: string) => key,
  useI18nRouter: () => ({ push: mocks.push }),
}));

vi.mock("../../errors", () => ({ errorToast: mocks.errorToast }));

import { CommonDeleter } from "../CommonDeleter";

const PHONE_CLASSES = ["max-md:w-full", "max-md:border-border", "max-md:text-destructive"];

const deleteFunction = vi.fn().mockResolvedValue(undefined);

describe("CommonDeleter phone label", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GIVEN a phoneLabel THEN the trigger is full width, outlined and red on phones and carries the label", () => {
    render(
      <CommonDeleter type="proformas" deleteFunction={deleteFunction} testId="delete" phoneLabel="Elimina proforma" />,
    );

    const button = screen.getByTestId("delete");
    expect(button).toHaveClass(...PHONE_CLASSES);
    expect(button.closest("[data-slot='alert-dialog-trigger']")).toHaveClass("max-md:w-full");
    expect(screen.getByText("Elimina proforma")).toHaveClass("md:hidden");
    expect(screen.queryByText("ui.buttons.delete")).toBeNull();
  });

  it("GIVEN a phoneLabel and a shown default label THEN the default label is hidden on phones", () => {
    render(
      <CommonDeleter
        type="proformas"
        deleteFunction={deleteFunction}
        testId="delete"
        showLabel
        phoneLabel="Elimina proforma"
      />,
    );

    expect(screen.getByText("ui.buttons.delete")).toHaveClass("max-md:hidden");
    expect(screen.getByText("Elimina proforma")).toHaveClass("md:hidden");
  });

  it("GIVEN no phoneLabel THEN the trigger's class and content are unchanged", () => {
    render(<CommonDeleter type="proformas" deleteFunction={deleteFunction} testId="delete" showLabel />);

    const button = screen.getByTestId("delete");
    for (const phoneClass of PHONE_CLASSES) expect(button).not.toHaveClass(phoneClass);
    expect(button).toHaveClass("text-muted-foreground", "hover:text-destructive");
    // The trigger is the button itself, so there is no second button around it.
    expect(button).toHaveAttribute("data-slot", "alert-dialog-trigger");
    expect(button.tagName).toBe("BUTTON");
    expect(screen.getAllByRole("button")).toEqual([button]);
    expect(button.querySelector("span")).toBeNull();
    expect(button).toHaveTextContent(/^ui\.buttons\.delete$/);
  });

  it("GIVEN the default trigger THEN a click opens the dialog", () => {
    render(<CommonDeleter type="proformas" deleteFunction={deleteFunction} testId="delete" />);

    fireEvent.click(screen.getByTestId("delete"));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });

  it("GIVEN a custom trigger THEN phoneLabel is ignored", () => {
    render(
      <CommonDeleter
        type="proformas"
        deleteFunction={deleteFunction}
        trigger={<button data-testid="custom">Custom</button>}
        phoneLabel="Elimina proforma"
      />,
    );

    expect(screen.getByTestId("custom")).not.toHaveClass("max-md:w-full");
    expect(screen.queryByText("Elimina proforma")).toBeNull();
  });
});
