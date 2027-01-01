import { render, screen } from "@testing-library/react";
import type { ComponentProps, ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { TabsDesignProvider } from "../../../contexts/TabsDesignContext";
import { lineTabsDesign, type TabsDesign } from "../../../utils/tabs-design";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../tabs";

const list = () => screen.getByRole("tablist");
const tab = (name = "A") => screen.getByRole("tab", { name });

type Setup = {
  root?: Partial<ComponentProps<typeof Tabs>>;
  list?: ComponentProps<typeof TabsList>;
  trigger?: Partial<ComponentProps<typeof TabsTrigger>>;
};

const tabs = (setup: Setup = {}) => (
  <Tabs defaultValue="a" {...setup.root}>
    <TabsList {...setup.list}>
      <TabsTrigger value="a" {...setup.trigger}>
        A
      </TabsTrigger>
      <TabsTrigger value="b">B</TabsTrigger>
    </TabsList>
    <TabsContent value="a">a body</TabsContent>
  </Tabs>
);

const classes = (el: Element) => el.className.split(/\s+/);
const listLook = lineTabsDesign.list.split(" ");
const triggerLook = lineTabsDesign.trigger.split(" ");

const greyList = ["bg-muted", "rounded-lg", "p-[3px]", "w-fit"];
const greyTab = ["rounded-md", "border", "px-1.5", "text-xs", "data-active:bg-background", "focus-visible:ring-[3px]"];

const expectNone = (el: Element, marks: string[]) =>
  expect(classes(el).filter((name) => marks.includes(name))).toEqual([]);

const renderWithDesign = (ui: ReactElement, design: TabsDesign = lineTabsDesign) =>
  render(<TabsDesignProvider design={design}>{ui}</TabsDesignProvider>);

/** The classes of the list and its first tab, rendered with no provider. */
const lookWithoutDesign = (setup?: Setup) => {
  const { unmount } = render(tabs(setup));
  const look = { list: list().className, tab: tab().className };
  unmount();
  return look;
};

describe("without a design", () => {
  it("the default list", () => {
    render(tabs());
    expect(list().className).toMatchInlineSnapshot(
      `"rounded-lg p-[3px] group-data-horizontal/tabs:h-8 data-[variant=line]:rounded-none group/tabs-list text-muted-foreground inline-flex w-fit items-center justify-center group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col bg-muted"`,
    );
    expect(tab().className).toMatchInlineSnapshot(
      `"gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-xs font-medium group-data-vertical/tabs:py-[calc(--spacing(1.25))] [&_svg:not([class*='size-'])]:size-3.5 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring text-foreground/60 hover:text-foreground dark:text-muted-foreground dark:hover:text-foreground relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center whitespace-nowrap transition-all group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start focus-visible:ring-[3px] focus-visible:outline-1 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent data-active:bg-background dark:data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 data-active:text-foreground after:bg-foreground after:absolute after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-end-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100"`,
    );
  });

  it("the line variant", () => {
    render(tabs({ list: { variant: "line" } }));
    expect(list().className).toMatchInlineSnapshot(
      `"rounded-lg p-[3px] group-data-horizontal/tabs:h-8 data-[variant=line]:rounded-none group/tabs-list text-muted-foreground inline-flex w-fit items-center justify-center group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col gap-1 bg-transparent"`,
    );
    expect(tab().className).toMatchInlineSnapshot(
      `"gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-xs font-medium group-data-vertical/tabs:py-[calc(--spacing(1.25))] [&_svg:not([class*='size-'])]:size-3.5 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring text-foreground/60 hover:text-foreground dark:text-muted-foreground dark:hover:text-foreground relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center whitespace-nowrap transition-all group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start focus-visible:ring-[3px] focus-visible:outline-1 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent data-active:bg-background dark:data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 data-active:text-foreground after:bg-foreground after:absolute after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-end-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100"`,
    );
  });

  it("a vertical list", () => {
    render(tabs({ root: { orientation: "vertical" } }));
    expect(list().className).toMatchInlineSnapshot(
      `"rounded-lg p-[3px] group-data-horizontal/tabs:h-8 data-[variant=line]:rounded-none group/tabs-list text-muted-foreground inline-flex w-fit items-center justify-center group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col bg-muted"`,
    );
    expect(tab().className).toMatchInlineSnapshot(
      `"gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-xs font-medium group-data-vertical/tabs:py-[calc(--spacing(1.25))] [&_svg:not([class*='size-'])]:size-3.5 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring text-foreground/60 hover:text-foreground dark:text-muted-foreground dark:hover:text-foreground relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center whitespace-nowrap transition-all group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start focus-visible:ring-[3px] focus-visible:outline-1 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent data-active:bg-background dark:data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 data-active:text-foreground after:bg-foreground after:absolute after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-end-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100"`,
    );
  });

  it("a caller's classes", () => {
    render(tabs({ list: { className: "mb-4" }, trigger: { className: "px-4" } }));
    expect(list().className).toMatchInlineSnapshot(
      `"rounded-lg p-[3px] group-data-horizontal/tabs:h-8 data-[variant=line]:rounded-none group/tabs-list text-muted-foreground inline-flex w-fit items-center justify-center group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col bg-muted mb-4"`,
    );
    expect(tab().className).toMatchInlineSnapshot(
      `"gap-1.5 rounded-md border border-transparent py-0.5 text-xs font-medium group-data-vertical/tabs:py-[calc(--spacing(1.25))] [&_svg:not([class*='size-'])]:size-3.5 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring text-foreground/60 hover:text-foreground dark:text-muted-foreground dark:hover:text-foreground relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center whitespace-nowrap transition-all group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start focus-visible:ring-[3px] focus-visible:outline-1 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent data-active:bg-background dark:data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 data-active:text-foreground after:bg-foreground after:absolute after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-end-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100 px-4"`,
    );
  });
});

describe("with a design", () => {
  it("the default list and its tabs take the design and none of the grey box", () => {
    renderWithDesign(tabs());
    expect(classes(list())).toEqual(expect.arrayContaining(listLook));
    expectNone(list(), greyList);
    // A line drawn on the row's box, not on its content, is hidden by a scrollbar that takes up space.
    expect(classes(list())).toContain("bg-local");
    // Base UI measures a tab's place from the list, to scroll the focused one into view.
    expect(classes(list())).toContain("relative");
    expect(classes(tab())).toEqual(
      expect.arrayContaining([
        ...triggerLook,
        "data-disabled:opacity-50",
        "data-disabled:pointer-events-none",
        "[&_svg]:shrink-0",
        "gap-1.5",
      ]),
    );
    expectNone(tab(), greyTab);
  });

  it("a segmented list stays a grey box", () => {
    const grey = lookWithoutDesign();
    renderWithDesign(tabs({ list: { variant: "segmented" } }));
    expect(list().className).toBe(grey.list);
    expect(tab().className).toBe(grey.tab);
    expect(list().getAttribute("data-variant")).toBe("segmented");
  });

  it("the line variant does not change", () => {
    const setup: Setup = { list: { variant: "line" } };
    const before = lookWithoutDesign(setup);
    renderWithDesign(tabs(setup));
    expect(list().className).toBe(before.list);
    expect(tab().className).toBe(before.tab);
  });

  it("a vertical list ignores the design", () => {
    const setup: Setup = { root: { orientation: "vertical" } };
    const before = lookWithoutDesign(setup);
    renderWithDesign(tabs(setup));
    expect(list().className).toBe(before.list);
    expect(tab().className).toBe(before.tab);
  });

  it.each([
    { outer: "default", inner: "segmented" },
    { outer: "segmented", inner: "default" },
  ] as const)("tabs inside other tabs follow their own list: $inner in $outer", ({ outer, inner }) => {
    renderWithDesign(
      <Tabs defaultValue="outer">
        <TabsList variant={outer}>
          <TabsTrigger value="outer">Outer</TabsTrigger>
        </TabsList>
        <TabsContent value="outer">
          <Tabs defaultValue="inner">
            <TabsList variant={inner}>
              <TabsTrigger value="inner">Inner</TabsTrigger>
            </TabsList>
          </Tabs>
        </TabsContent>
      </Tabs>,
    );
    const designed = tab(outer === "default" ? "Outer" : "Inner");
    const grey = tab(outer === "default" ? "Inner" : "Outer");
    expect(classes(designed)).toEqual(expect.arrayContaining(triggerLook));
    expectNone(designed, greyTab);
    expect(classes(grey)).toEqual(expect.arrayContaining(greyTab));
  });

  it("a caller's spacing survives, its tab padding and phone wrapping do not", () => {
    renderWithDesign(
      tabs({
        list: { className: "mb-4 max-md:h-auto max-md:max-w-full max-md:flex-wrap" },
        trigger: { className: "px-4" },
      }),
    );
    expect(classes(list())).toEqual(expect.arrayContaining(["mb-4", "max-md:flex-nowrap"]));
    expect(classes(list())).not.toContain("max-md:flex-wrap");
    expect(classes(tab())).toContain("px-0");
    expect(classes(tab())).not.toContain("px-4");
  });

  it("an app can pass its own design", () => {
    renderWithDesign(tabs(), { ...lineTabsDesign, trigger: "px-9" });
    expect(classes(tab())).toContain("px-9");
    expect(classes(tab())).not.toContain("text-sm");
  });
});
