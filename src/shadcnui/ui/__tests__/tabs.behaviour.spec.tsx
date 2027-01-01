import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TabsDesignProvider } from "../../../contexts/TabsDesignContext";
import { lineTabsDesign } from "../../../utils/tabs-design";
import { Tabs, TabsList, TabsTrigger } from "../tabs";

const tab = (name: string) => screen.getByRole("tab", { name });

const tabs = (orientation?: "horizontal" | "vertical") => (
  <Tabs defaultValue="a" orientation={orientation}>
    <TabsList>
      <TabsTrigger value="a">A</TabsTrigger>
      <TabsTrigger value="b">B</TabsTrigger>
      <TabsTrigger value="c" disabled>
        C
      </TabsTrigger>
    </TabsList>
  </Tabs>
);

const press = (key: string) => {
  act(() => tab("A").focus());
  fireEvent.keyDown(tab("A"), { key });
};

describe("the keys of a list of tabs", () => {
  it("a vertical list moves with Down, not with Right", async () => {
    render(tabs("vertical"));
    expect(screen.getByRole("tablist")).toHaveAttribute("aria-orientation", "vertical");
    expect(document.querySelector("[data-slot=tabs]")).toHaveAttribute("data-orientation", "vertical");

    press("ArrowRight");
    expect(tab("A")).toHaveFocus();
    press("ArrowDown");
    await waitFor(() => expect(tab("B")).toHaveFocus());
  });

  it("a horizontal list, the default, moves with Right, not with Down", async () => {
    render(tabs());
    expect(screen.getByRole("tablist")).not.toHaveAttribute("aria-orientation");
    expect(document.querySelector("[data-slot=tabs]")).toHaveAttribute("data-orientation", "horizontal");

    press("ArrowDown");
    expect(tab("A")).toHaveFocus();
    press("ArrowRight");
    await waitFor(() => expect(tab("B")).toHaveFocus());
  });
});

describe("a disabled tab", () => {
  it.each([
    ["without a design", tabs()],
    ["with a design", <TabsDesignProvider design={lineTabsDesign}>{tabs()}</TabsDesignProvider>],
  ])("is dimmed and does not react to the pointer, %s", (_name, ui) => {
    render(ui);
    expect(tab("C")).toHaveAttribute("data-disabled");
    expect(tab("C")).toHaveClass("data-disabled:opacity-50", "data-disabled:pointer-events-none");
  });
});
