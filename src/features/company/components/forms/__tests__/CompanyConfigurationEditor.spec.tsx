import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import z from "zod";
import { ActionBarProvider } from "../../../../../contexts/ActionBarContext";
import { CompanyConfigurationEditor } from "../CompanyConfigurationEditor";

vi.mock("../../../../user/contexts", () => ({
  useCurrentUserContext: () => ({ hasRole: () => false, setUser: vi.fn() }),
}));

vi.mock("../../../../../roles", () => ({
  getRoleId: () => ({ Administrator: "administrator-role" }),
}));

vi.mock("../../../../user/data/user.service", () => ({
  UserService: { findFullUser: vi.fn() },
}));

vi.mock("../../../data/company.service", () => ({
  CompanyService: { updateConfigurations: vi.fn() },
}));

vi.mock("../../../../../core", async () => {
  const actual = await vi.importActual<typeof import("../../../../../core")>("../../../../../core");
  return { ...actual, Modules: { Company: { name: "companies", pageUrl: "/companies" } } };
});

vi.mock("../../../../../hooks/usePageUrlGenerator", () => ({
  usePageUrlGenerator: () => () => "/companies",
}));

const COMPANY = { id: "company-1", name: "Acme" } as any;

function renderEditor(triggerTestId?: string, inRow = false) {
  return render(
    <ActionBarProvider value={inRow}>
      <CompanyConfigurationEditor
        company={COMPANY}
        formSchema={z.object({ currency: z.string() })}
        defaultValues={{ currency: "EUR" }}
        buildPayload={(values) => values}
        triggerTestId={triggerTestId}
      >
        {() => null}
      </CompanyConfigurationEditor>
    </ActionBarProvider>,
  );
}

describe("CompanyConfigurationEditor", () => {
  it("puts triggerTestId on the trigger button", () => {
    renderEditor("cfg");

    expect(screen.getByTestId("cfg")).toBeInTheDocument();
  });

  it("sets no data-testid on the trigger without triggerTestId", () => {
    const { container } = renderEditor();

    expect(container.querySelector("[data-testid]")).toBeNull();
  });

  it("labels the trigger in the row below the title", () => {
    renderEditor("cfg", true);

    const trigger = screen.getByTestId("cfg");
    expect(trigger).toHaveTextContent(/^entities\.configurations$/);
    expect(trigger).toHaveClass("border-border");
    expect(screen.getByRole("button", { name: "entities.configurations" })).toBe(trigger);
  });

  it("keeps the bare icon outside the row", () => {
    renderEditor("cfg");

    const trigger = screen.getByTestId("cfg");
    expect(trigger).toHaveTextContent("");
    expect(trigger).toHaveAccessibleName("entities.configurations");
    expect(trigger).not.toHaveClass("border-border");
  });
});
