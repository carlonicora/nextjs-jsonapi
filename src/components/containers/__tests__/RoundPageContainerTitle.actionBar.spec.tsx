import { fireEvent, render, screen, within } from "@testing-library/react";
import { type ReactNode, useEffect, useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SharedProvider } from "../../../contexts/SharedContext";
import { RoundPageContainerTitle } from "../RoundPageContainerTitle";

const mocks = vi.hoisted(() => ({ mobile: false }));

vi.mock("@/utils", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/utils")>()),
  useIsMobile: () => mocks.mobile,
}));

function renderTitle(title: { actionBar?: ReactNode; functions?: ReactNode }) {
  return render(
    <SharedProvider value={{ breadcrumbs: [], title: { type: "Company", element: "Acme", ...title } }}>
      <RoundPageContainerTitle showDetails={false} setShowDetails={() => {}} />
    </SharedProvider>,
  );
}

const row = () => screen.getByTestId("round-page-action-bar");

/** A button that draws nothing until its data has arrived. */
function Late() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const onLoad = () => setReady(true);
    window.addEventListener("late-load", onLoad);
    return () => window.removeEventListener("late-load", onLoad);
  }, []);
  return ready ? <button>Late</button> : null;
}

describe.each([
  ["desktop", false],
  ["phone", true],
])("RoundPageContainerTitle action bar on %s", (_layout, mobile) => {
  beforeEach(() => {
    mocks.mobile = mobile;
  });

  it("hides the row while nothing is drawn in it, and shows it when a button appears", () => {
    renderTitle({
      actionBar: [<Late key="late" />],
      functions: <button onClick={() => window.dispatchEvent(new Event("late-load"))}>load</button>,
    });
    // jsdom has no Tailwind: an empty element with `empty:hidden` is a hidden one.
    expect(row()).toBeEmptyDOMElement();
    expect(row()).toHaveClass("empty:hidden");
    fireEvent.click(screen.getByText("load"));
    expect(within(row()).getByRole("button", { name: "Late" })).toBeInTheDocument();
  });

  it("counts text alone as drawn", () => {
    renderTitle({ actionBar: ["Deletion pending"] });
    expect(row()).not.toBeEmptyDOMElement();
    expect(row()).toHaveTextContent("Deletion pending");
  });

  it("wraps at every width", () => {
    renderTitle({ actionBar: <button>Edit</button> });
    expect(row()).toHaveClass("flex-wrap", "gap-y-2");
    expect(row()).not.toHaveClass("max-md:flex-wrap");
  });

  it("still draws title.functions in the header, outside the row", () => {
    renderTitle({ actionBar: <button>Edit</button>, functions: <button>Header button</button> });
    expect(row()).not.toContainElement(screen.getByText("Header button"));
    expect(row()).toContainElement(screen.getByText("Edit"));
  });
});
