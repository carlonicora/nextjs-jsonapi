import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { actionBarButtons, TitleProbe } from "../../../../contexts/__tests__/titleProbe";
import HowToDetails from "../../components/details/HowToDetails";
import { HowToProvider } from "../HowToContext";

// The real forms pull in the editor stack.
vi.mock("../../components/forms/HowToDeleter", () => ({ default: () => <button type="button">deleter</button> }));
vi.mock("../../components/forms/HowToEditor", () => ({ default: () => <button type="button">editor</button> }));
vi.mock("../../data/HowToService", () => ({ HowToService: {} }));

// The registry throws for modules nobody registered.
vi.mock("../../../../core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../../core")>()),
  Modules: { HowTo: { name: "howtos", pageUrl: "/howtos" } },
  rehydrate: () => ({ id: "h1", name: "Create a quote", pages: undefined }),
}));

const DEHYDRATED = { jsonApi: { type: "howtos", id: "h1" }, included: [] };

describe("HowToContext", () => {
  it("puts Delete then Edit in the row below the title", () => {
    render(
      <HowToProvider dehydratedHowTo={DEHYDRATED}>
        <TitleProbe />
      </HowToProvider>,
    );

    expect(actionBarButtons()).toEqual(["deleter", "editor"]);
    expect(screen.getByTestId("functions")).toBeEmptyDOMElement();
  });

  it("draws no second copy of the buttons in the details panel", () => {
    render(
      <HowToProvider dehydratedHowTo={DEHYDRATED}>
        <HowToDetails />
      </HowToProvider>,
    );

    expect(screen.getByText("Create a quote")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
