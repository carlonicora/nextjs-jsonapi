import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ActionBarProvider } from "../../../../../contexts/ActionBarContext";
import { UserResentInvitationEmail } from "../UserResentInvitationEmail";

vi.mock("../../../../../components", () => ({ errorToast: vi.fn() }));

vi.mock("../../../contexts", () => ({
  useCurrentUserContext: () => ({ hasPermissionToModule: () => true }),
}));

// The registry throws for modules nobody registered.
vi.mock("../../../../../core", () => ({ Modules: { User: { name: "users", pageUrl: "/users" } } }));

vi.mock("../../../data/user.service", () => ({ UserService: { sendInvitation: vi.fn() } }));

const USER = { id: "u1", email: "ada@example.com", company: { id: "c1" } } as any;

function renderButton(inRow: boolean) {
  return render(
    <ActionBarProvider value={inRow}>
      <UserResentInvitationEmail user={USER} />
    </ActionBarProvider>,
  );
}

describe("UserResentInvitationEmail", () => {
  it("is one labelled button in the row below the title", () => {
    renderButton(true);
    const button = screen.getByRole("button", { name: "user.buttons.resend_activation" });
    expect(screen.getAllByRole("button")).toEqual([button]);
    expect(button).toHaveClass("border-border");
    expect(button).not.toHaveClass("text-muted-foreground");
    expect(button.querySelector("svg")).not.toBeNull();
  });

  it("is one bare icon outside the row", () => {
    renderButton(false);
    const button = screen.getByRole("button");
    expect(button).toHaveTextContent("");
    expect(button).toHaveAccessibleName("user.buttons.resend_activation");
    expect(button).toHaveClass("text-muted-foreground");
    expect(button).not.toHaveClass("border-border");
  });

  it.each([true, false])("opens the dialog (in the row: %s)", (inRow) => {
    renderButton(inRow);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("dialog", { name: "user.resend_activation.title" })).toBeInTheDocument();
  });

  it.each([true, false])("keeps the tooltip (in the row: %s)", async (inRow) => {
    renderButton(inRow);
    fireEvent.focus(screen.getByRole("button"));
    await vi.waitFor(() =>
      expect(document.querySelector("[data-slot=tooltip-content]")).toHaveTextContent("user.buttons.resend_activation"),
    );
  });
});
