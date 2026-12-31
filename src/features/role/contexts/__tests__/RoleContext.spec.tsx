import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { TitleProbe } from "../../../../contexts/__tests__/titleProbe";
import { RoleProvider } from "../RoleContext";

// The registry throws for modules nobody registered.
vi.mock("../../../../core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../../core")>()),
  Modules: { Role: { name: "roles", pageUrl: "/roles" } },
  rehydrate: () => ({ id: "r1", name: "Warehouse" }),
}));

it("RoleContext draws no button in the title", () => {
  render(
    <RoleProvider dehydratedRole={{ jsonApi: { type: "roles", id: "r1" }, included: [] }}>
      <TitleProbe />
    </RoleProvider>,
  );
  expect(screen.getByTestId("action-bar")).toBeEmptyDOMElement();
  expect(screen.getByTestId("functions")).toBeEmptyDOMElement();
});
