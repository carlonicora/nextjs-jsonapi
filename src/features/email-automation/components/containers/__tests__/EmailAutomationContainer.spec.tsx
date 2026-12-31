import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { actionBarButtons } from "../../../../../contexts/__tests__/titleProbe";
import { EmailAutomationContainer } from "../EmailAutomationContainer";

vi.mock("../../../contexts/EmailAutomationContext", () => ({
  EmailAutomationProvider: ({ children }: { children: ReactNode }) => <>{children}</>,
  useEmailAutomation: () => ({ automation: { id: "a1", name: "Welcome" }, reload: vi.fn() }),
}));

vi.mock("../../canvas/EmailAutomationActiveSwitch", () => ({
  EmailAutomationActiveSwitch: () => <button type="button">switch</button>,
}));
vi.mock("../../canvas/EmailAutomationCanvasTab", () => ({ EmailAutomationCanvasTab: () => null }));
vi.mock("../../forms/EmailAutomationEditor", () => ({
  EmailAutomationEditor: () => <button type="button">editor</button>,
}));
vi.mock("../../lists/EmailAutomationRecipientsList", () => ({ EmailAutomationRecipientsList: () => null }));

// The registry throws for modules nobody registered.
vi.mock("../../../../../core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../../../core")>()),
  Modules: { EmailAutomation: { name: "email-automations", pageUrl: "/administration/email-automations" } },
}));

// The real page chrome needs the whole app shell; the stand-in renders each part of the title on its own.
vi.mock("../../../../../components", async () => {
  const { TitleProbe } = await import("../../../../../contexts/__tests__/titleProbe");
  return {
    RoundPageContainer: TitleProbe,
  };
});

describe("EmailAutomationContainer", () => {
  it("puts the active switch and the edit button in the row below the title", () => {
    render(<EmailAutomationContainer automationId="a1" />);

    expect(actionBarButtons()).toEqual(["switch", "editor"]);
    expect(screen.getByTestId("functions")).toBeEmptyDOMElement();
  });
});
