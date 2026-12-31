import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { actionBarButtons, TitleProbe } from "../../../../contexts/__tests__/titleProbe";
import { CompanyProvider } from "../CompanyContext";

const access = vi.hoisted(() => ({ isAdministrator: true }));

vi.mock("../../../user/contexts", () => ({
  useCurrentUserContext: () => ({
    hasRole: () => access.isAdministrator,
    hasPermissionToModule: () => access.isAdministrator,
  }),
}));

vi.mock("../../../../roles", () => ({
  getRoleId: () => ({ Administrator: "administrator", CompanyAdministrator: "company-administrator" }),
}));

// The real forms pull in the editor stack.
vi.mock("../../components", () => ({
  CompanyDeleter: () => <button type="button">deleter</button>,
  CompanyEditor: () => <button type="button">editor</button>,
}));

// The registry throws for modules nobody registered.
vi.mock("../../../../core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../../core")>()),
  Modules: { Company: { name: "companies", pageUrl: "/companies" } },
  rehydrate: () => ({ id: "c1", name: "Acme" }),
}));

const renderCompany = () =>
  render(
    <CompanyProvider
      dehydratedCompany={{ jsonApi: { type: "companies", id: "c1" }, included: [] }}
      configurationEditorSlot={<button type="button">configuration</button>}
    >
      <TitleProbe />
    </CompanyProvider>,
  );

describe("CompanyContext", () => {
  beforeEach(() => {
    access.isAdministrator = true;
  });

  it("puts Delete, the configuration and Edit in the row below the title", () => {
    renderCompany();
    expect(actionBarButtons()).toEqual(["deleter", "configuration", "editor"]);
    expect(screen.getByTestId("functions")).toBeEmptyDOMElement();
  });

  it("leaves the row empty for a user who can only read", () => {
    access.isAdministrator = false;
    renderCompany();
    expect(screen.getByTestId("action-bar")).toBeEmptyDOMElement();
  });
});
