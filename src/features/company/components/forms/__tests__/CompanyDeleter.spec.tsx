import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ActionBarProvider } from "../../../../../contexts/ActionBarContext";
import { CompanyDeleter } from "../CompanyDeleter";

vi.mock("../../../../../components", () => ({ errorToast: vi.fn() }));

vi.mock("../../../../user/contexts", () => ({
  useCurrentUserContext: () => ({ hasRole: () => true, hasPermissionToModule: () => true }),
}));

vi.mock("../../../../../roles", () => ({
  getRoleId: () => ({ Administrator: "administrator", CompanyAdministrator: "company-administrator" }),
}));

vi.mock("../../../../../hooks", () => ({ usePageUrlGenerator: () => () => "/" }));

// The registry throws for modules nobody registered.
vi.mock("../../../../../core", () => ({ Modules: { Company: { name: "companies", pageUrl: "/companies" } } }));

vi.mock("../../../../auth/data", () => ({ AuthService: { logout: vi.fn() } }));

vi.mock("../../../data/company.service", () => ({ CompanyService: { delete: vi.fn(), selfDelete: vi.fn() } }));

const COMPANY = { id: "company-1", name: "Acme" } as any;

function renderDeleter(inRow: boolean) {
  return render(
    <ActionBarProvider value={inRow}>
      <CompanyDeleter company={COMPANY} />
    </ActionBarProvider>,
  );
}

describe("CompanyDeleter", () => {
  it("labels the trash button in the row below the title", () => {
    renderDeleter(true);
    const button = screen.getByRole("button", { name: "ui.buttons.delete" });
    expect(button).toHaveClass("border-border", "text-muted-foreground", "hover:text-destructive");
    expect(button.querySelector("svg")).not.toBeNull();
  });

  it("keeps the bare trash icon outside the row", () => {
    renderDeleter(false);
    const button = screen.getByRole("button");
    expect(button).toHaveTextContent("");
    expect(button).toHaveAccessibleName("ui.buttons.delete");
    expect(button).toHaveClass("text-muted-foreground", "hover:text-destructive");
    expect(button).not.toHaveClass("border-border");
  });

  it.each([true, false])("opens the confirmation (in the row: %s)", (inRow) => {
    renderDeleter(inRow);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("alertdialog", { name: "common.delete.title" })).toBeInTheDocument();
  });
});
