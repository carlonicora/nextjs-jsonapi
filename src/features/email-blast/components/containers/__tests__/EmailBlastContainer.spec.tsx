import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { actionBarButtons } from "../../../../../contexts/__tests__/titleProbe";
import { EmailBlastContainer } from "../EmailBlastContainer";

const { findOne } = vi.hoisted(() => ({ findOne: vi.fn() }));

vi.mock("../../../data/EmailBlastService", () => ({ EmailBlastService: { findOne } }));
vi.mock("../../forms/EmailBlastEditor", () => ({
  EmailBlastEditor: () => <button type="button">editor</button>,
}));
vi.mock("../../forms/EmailBlastSendDialog", () => ({
  EmailBlastSendDialog: () => <button type="button">send</button>,
}));

// The registry throws for modules nobody registered.
vi.mock("../../../../../core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../../../core")>()),
  Modules: { EmailBlast: { name: "email-blasts", pageUrl: "/administration/email-blasts" } },
}));

// The real page chrome needs the whole app shell; the stand-in renders each part of the title on its own.
vi.mock("../../../../../components", async () => {
  const { TitleProbe } = await import("../../../../../contexts/__tests__/titleProbe");
  return {
    CommonDeleter: () => <button type="button">deleter</button>,
    RoundPageContainer: TitleProbe,
  };
});

describe("EmailBlastContainer", () => {
  it("puts a draft's buttons in the row below the title", async () => {
    findOne.mockResolvedValue({ id: "b1", subject: "News", status: "draft" });
    render(<EmailBlastContainer blastId="b1" />);

    await screen.findByTestId("action-bar");
    expect(actionBarButtons()).toEqual(["editor", "emailBlasts.test.button", "send", "deleter"]);
    expect(screen.getByTestId("functions")).toBeEmptyDOMElement();
  });

  it.each(["sending", "sent"])("shows no button when the blast is %s", async (status) => {
    findOne.mockResolvedValue({ id: "b1", subject: "News", status });
    render(<EmailBlastContainer blastId="b1" />);

    expect(await screen.findByTestId("action-bar")).toBeEmptyDOMElement();
    expect(screen.getByTestId("functions")).toBeEmptyDOMElement();
  });
});
