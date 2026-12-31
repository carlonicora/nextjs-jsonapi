import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { SharedProvider } from "../../../contexts/SharedContext";
import { TabsDesignProvider } from "../../../contexts/TabsDesignContext";
import { configureI18n } from "../../../i18n";
import { Tabs, TabsList, TabsTrigger } from "../../../shadcnui/ui/tabs";
import { lineTabsDesign } from "../../../utils/tabs-design";
import { RoundPageContainer } from "../../containers/RoundPageContainer";
import { TabsContainer } from "../../containers/TabsContainer";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
  redirect: vi.fn(),
  notFound: vi.fn(),
}));

vi.mock("../../../contexts", async (orig) => ({
  ...(await orig<typeof import("../../../contexts")>()),
  useCurrentUserContextOptional: () => undefined,
  useCurrentUserContext: () => ({ hasPermissionToModules: () => true }),
}));

beforeAll(() => {
  configureI18n({
    useRouter: () => ({
      push: vi.fn(),
      replace: vi.fn(),
      back: vi.fn(),
      forward: vi.fn(),
      refresh: vi.fn(),
      prefetch: vi.fn(),
    }),
    useTranslations: () => (key: string) => key,
    usePathname: () => "/",
    Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode; [key: string]: any }) => (
      <a href={href} {...rest}>
        {children}
      </a>
    ),
  });
});

const tabs = [
  { label: "One", sectionKey: "one", content: <div>one body</div> },
  { label: "Two", sectionKey: "two", content: <div>two body</div> },
];

const wrapper = ({ children }: { children: ReactNode }) => (
  <SharedProvider value={{ breadcrumbs: [], title: { type: "Thing", element: "Acme" } }}>{children}</SharedProvider>
);

const designWrapper = ({ children }: { children: ReactNode }) => (
  <TabsDesignProvider design={lineTabsDesign}>{wrapper({ children })}</TabsDesignProvider>
);

const classes = (el: Element) => el.className.split(/\s+/);

const row = () => screen.getByRole("tablist");
const rail = () => within(screen.getByTestId("round-page-rail"));

describe("without a design", () => {
  it("a page's row of tabs", async () => {
    render(<RoundPageContainer testId="shell" tabs={tabs} />, { wrapper });
    await screen.findByRole("heading", { level: 1 });
    expect(row().className).toMatchInlineSnapshot(
      `"rounded-lg p-[3px] group-data-horizontal/tabs:h-8 data-[variant=line]:rounded-none group/tabs-list text-muted-foreground inline-flex w-fit items-center justify-center group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col bg-muted"`,
    );
    expect(screen.getByRole("tab", { name: "One" }).className).toMatchInlineSnapshot(
      `"gap-1.5 rounded-md border border-transparent py-0.5 text-xs font-medium group-data-vertical/tabs:py-[calc(--spacing(1.25))] [&_svg:not([class*='size-'])]:size-3.5 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring text-foreground/60 hover:text-foreground dark:text-muted-foreground dark:hover:text-foreground relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center whitespace-nowrap transition-all group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent data-active:bg-background dark:data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 data-active:text-foreground after:bg-foreground after:absolute after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-end-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100 px-4"`,
    );
  });

  it("the vertical menu", async () => {
    render(<RoundPageContainer testId="shell" layout="rail" tabs={tabs} />, { wrapper });
    await screen.findByRole("heading", { level: 1 });
    expect(rail().getByRole("tablist").className).toMatchInlineSnapshot(
      `"rounded-lg group-data-horizontal/tabs:h-8 data-[variant=line]:rounded-none group/tabs-list text-muted-foreground justify-center group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col flex h-auto w-full flex-col items-stretch gap-0.5 bg-transparent p-0"`,
    );
    expect(rail().getByRole("tab", { name: "One" }).className).toMatchInlineSnapshot(
      `"gap-1.5 font-medium group-data-vertical/tabs:py-[calc(--spacing(1.25))] [&_svg:not([class*='size-'])]:size-3.5 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring relative flex-1 group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent after:bg-foreground after:absolute after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-end-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100 flex h-auto w-full items-center justify-start px-3 py-1 text-start text-xs leading-tight whitespace-normal rounded-none border-0 border-s-2 border-transparent bg-transparent text-muted-foreground dark:text-muted-foreground transition-colors hover:bg-transparent hover:text-primary dark:hover:text-primary data-active:bg-transparent dark:data-active:bg-transparent data-active:border-primary dark:data-active:border-primary data-active:text-primary dark:data-active:text-primary data-active:font-medium data-active:shadow-none"`,
    );
  });

  it("a TabsContainer", () => {
    render(<TabsContainer tabs={tabs} />, { wrapper });
    expect(row().className).toMatchInlineSnapshot(
      `"rounded-lg p-[3px] group-data-horizontal/tabs:h-8 data-[variant=line]:rounded-none group/tabs-list text-muted-foreground inline-flex w-fit items-center justify-center group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col bg-muted"`,
    );
    expect(screen.getByRole("tab", { name: "One" }).className).toMatchInlineSnapshot(
      `"gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 font-medium group-data-vertical/tabs:py-[calc(--spacing(1.25))] [&_svg:not([class*='size-'])]:size-3.5 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring hover:text-foreground dark:text-muted-foreground dark:hover:text-foreground relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center whitespace-nowrap transition-all group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent data-active:bg-background dark:data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 data-active:text-foreground after:bg-foreground after:absolute after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-end-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100 text-primary text-xs"`,
    );
  });

  it("a TabsContainer with the navigation style", () => {
    render(<TabsContainer tabs={tabs} style="navigation" />, { wrapper });
    expect(row().className).toMatchInlineSnapshot(
      `"p-[3px] group-data-horizontal/tabs:h-8 data-[variant=line]:rounded-none group/tabs-list text-muted-foreground items-center group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col my-4 flex w-full justify-start rounded-none border-b bg-transparent pb-0"`,
    );
    expect(screen.getByRole("tab", { name: "One" }).className).toMatchInlineSnapshot(
      `"gap-1.5 border px-1.5 py-0.5 group-data-vertical/tabs:py-[calc(--spacing(1.25))] [&_svg:not([class*='size-'])]:size-3.5 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring dark:text-muted-foreground dark:hover:text-foreground relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center whitespace-nowrap transition-all group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent data-active:bg-background dark:data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 data-active:text-foreground after:bg-foreground after:absolute after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-end-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100 text-muted-foreground border-accent data-[state=active]:text-foreground hover:text-foreground cursor-pointer rounded-none bg-transparent pb-2 text-sm font-light hover:border-0 data-[state=active]:border-b data-[state=active]:font-medium data-[state=active]:shadow-none"`,
    );
  });
});

describe("with a design", () => {
  it("a page's row of tabs takes the design", async () => {
    render(<RoundPageContainer testId="shell" tabs={tabs} />, { wrapper: designWrapper });
    await screen.findByRole("heading", { level: 1 });
    expect(classes(row())).toEqual(expect.arrayContaining(lineTabsDesign.list.split(" ")));
    const tab = classes(screen.getByRole("tab", { name: "One" }));
    expect(tab).toContain("px-0");
    expect(tab).not.toContain("px-4");
  });

  it("a page can be narrower than its row of tabs only with a design", async () => {
    // The two boxes around the row that a wide row would stretch: the content, and the column beside the details panel.
    const boxes = () => {
      const content = row().closest(".grow")!;
      return [content, content.parentElement!.closest(".flex-col.w-full")!];
    };
    const { unmount } = render(<RoundPageContainer testId="shell" scroll="document" tabs={tabs} />, { wrapper });
    await screen.findByRole("heading", { level: 1 });
    for (const box of boxes()) expect(classes(box)).not.toContain("min-w-0");
    unmount();

    render(<RoundPageContainer testId="shell" scroll="document" tabs={tabs} />, { wrapper: designWrapper });
    await screen.findByRole("heading", { level: 1 });
    for (const box of boxes()) expect(classes(box)).toContain("min-w-0");
  });

  it("the vertical menu's entries take railTrigger and no grey box class", async () => {
    // One entry above the groups and one inside a group: the menu renders them separately.
    const railTabs = [tabs[0], { ...tabs[1], group: "Group" }];

    const { unmount } = render(<RoundPageContainer testId="shell" layout="rail" tabs={railTabs} />, { wrapper });
    await screen.findByRole("heading", { level: 1 });
    const listBefore = rail().getByRole("tablist").className;
    unmount();

    render(<RoundPageContainer testId="shell" layout="rail" tabs={railTabs} />, { wrapper: designWrapper });
    await screen.findByRole("heading", { level: 1 });
    expect(rail().getByRole("tablist").className).toBe(listBefore);

    const entries = rail().getAllByRole("tab");
    expect(entries).toHaveLength(2);
    for (const entry of entries) {
      expect(classes(entry)).toEqual(
        expect.arrayContaining([
          ...lineTabsDesign.railTrigger.split(" "),
          "focus-visible:ring-[3px]",
          "focus-visible:border-ring",
        ]),
      );
      for (const mark of [
        "rounded-md",
        "text-xs",
        "data-active:bg-background",
        "hover:text-foreground",
        "text-foreground/60",
        "px-1.5",
      ]) {
        expect(classes(entry)).not.toContain(mark);
      }
    }
  });

  it("a row inside the vertical menu's panel is a row", async () => {
    const content = (
      <Tabs defaultValue="x">
        <TabsList>
          <TabsTrigger value="x">Inner</TabsTrigger>
        </TabsList>
      </Tabs>
    );
    render(<RoundPageContainer testId="shell" layout="rail" tabs={[{ ...tabs[0], content }, tabs[1]]} />, {
      wrapper: designWrapper,
    });
    await screen.findByRole("heading", { level: 1 });
    const inner = classes(screen.getByRole("tab", { name: "Inner" }));
    expect(inner).toEqual(expect.arrayContaining(lineTabsDesign.trigger.split(" ")));
    expect(inner).not.toContain("border-s-2");
  });

  it("TabsContainer leaves its navigation classes out", () => {
    render(<TabsContainer tabs={tabs} style="navigation" />, { wrapper: designWrapper });
    for (const name of ["my-4", "rounded-none", "border-b"]) {
      expect(classes(row())).not.toContain(name);
    }
    const tab = classes(screen.getByRole("tab", { name: "One" }));
    for (const name of ["font-light", "border-accent", "pb-2"]) {
      expect(tab).not.toContain(name);
    }
  });
});
