import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ActionBarProvider } from "../../../../contexts/ActionBarContext";
import { AccountDeletionAdminTrigger } from "../AccountDeletionAdminTrigger";

const mocks = vi.hoisted(() => ({ findByUser: vi.fn() }));

vi.mock("../../data/account-deletion.service", () => ({
  AccountDeletionService: { findByUser: mocks.findByUser, requestForUser: vi.fn() },
}));

vi.mock("../../../../components/errors/errorToast", () => ({ errorToast: vi.fn() }));

vi.mock("../../../../core/registry/ModuleRegistry", () => ({ ModuleRegistry: { has: () => true } }));

vi.mock("../../../../contexts/DateLocaleContext", () => ({
  useDateFormatter: () => ({ format: () => "a date" }),
}));

vi.mock("../../../../roles", () => ({ getRoleId: () => ({ Administrator: "administrator" }) }));

vi.mock("../../../user/contexts/CurrentUserContext", () => ({
  useCurrentUserContext: () => ({ hasRole: () => true }),
}));

const USER = { id: "u1", email: "ada@example.com" } as any;
const STATUS = { hasDeliverableEmail: true, hasActiveSubscription: false };

/** Renders with the request still open; `resolve` answers it. */
function renderTrigger(inRow: boolean) {
  let answer: (status: object) => void = () => {};
  mocks.findByUser.mockReturnValue(new Promise((resolve) => (answer = resolve)));
  render(
    <div data-testid="host">
      <ActionBarProvider value={inRow}>
        <AccountDeletionAdminTrigger user={USER} />
      </ActionBarProvider>
    </div>,
  );
  return { resolve: (status: object) => act(async () => answer(status)) };
}

describe("AccountDeletionAdminTrigger", () => {
  beforeEach(() => {
    mocks.findByUser.mockReset();
  });

  it("draws nothing before the status arrives, then a labelled button in the row below the title", async () => {
    const { resolve } = renderTrigger(true);
    expect(screen.getByTestId("host")).toBeEmptyDOMElement();
    await resolve(STATUS);
    const button = screen.getByRole("button", { name: "accountDeletion.admin.trigger" });
    expect(button).toHaveTextContent("accountDeletion.admin.trigger");
    expect(button).toHaveClass("border-border");
    expect(button).not.toHaveClass("text-muted-foreground");
    expect(button).not.toHaveAttribute("aria-label");
    expect(button).not.toHaveAttribute("title");
  });

  it("keeps the bare icon and its name outside the row", async () => {
    const { resolve } = renderTrigger(false);
    await resolve(STATUS);
    const button = screen.getByRole("button");
    expect(button).toHaveTextContent("");
    expect(button).toHaveAttribute("aria-label", "accountDeletion.admin.trigger");
    expect(button).toHaveAttribute("title", "accountDeletion.admin.trigger");
    expect(button).toHaveClass("text-muted-foreground", "hover:text-destructive");
  });

  it("draws the pending text in the row when a deletion is scheduled", async () => {
    const { resolve } = renderTrigger(true);
    await resolve({ ...STATUS, scheduledAt: new Date("2027-01-07") });
    expect(screen.getByText("accountDeletion.admin.pending")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("opens the confirmation from the row", async () => {
    const { resolve } = renderTrigger(true);
    await resolve(STATUS);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("alertdialog", { name: "accountDeletion.admin.title" })).toBeInTheDocument();
  });
});
