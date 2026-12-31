import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ReactElement, useCallback, useMemo, useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { ModuleRegistry } from "../../../../core/registry/ModuleRegistry";
import { SidebarProvider } from "../../../../shadcnui";
import { HowTo } from "../../data/HowTo";
import HowToCommand from "./HowToCommand";

const guides = [
  {
    id: "a",
    name: "Guida pratiche",
    pages: JSON.stringify(["/proceedings"]),
    contextualKeys: ["proceeding.list"],
    draft: false,
  },
  {
    id: "b",
    name: "Guida contatti",
    pages: JSON.stringify(["/persons"]),
    contextualKeys: ["person.list"],
    draft: false,
  },
];

const { useDataListRetriever, defaultRetriever } = vi.hoisted(() => {
  const defaultRetriever = () => ({ data: guides, search: () => {}, refresh: () => {} });
  return { useDataListRetriever: vi.fn(defaultRetriever), defaultRetriever };
});

vi.mock("../../../../hooks", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../../hooks")>()),
  useDataListRetriever,
  useDebounce: (fn: any) => fn,
}));
vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));

const { viewerSpy } = vi.hoisted(() => ({ viewerSpy: vi.fn() }));
vi.mock("./HowToCommandViewer", () => ({
  default: ({ howTo }: { howTo: { id: string } }) => {
    viewerSpy(howTo);
    return <div data-testid="howto-viewer" />;
  },
}));

beforeAll(() => {
  ModuleRegistry.register("HowTo" as any, { name: "howtos", model: HowTo } as any);
});

function renderCommand(ui: ReactElement) {
  return render(<SidebarProvider>{ui}</SidebarProvider>);
}

async function open() {
  await userEvent.click(screen.getByRole("button", { name: /howto.command.trigger/ }));
}

describe("HowToCommand relevance", () => {
  it("loads the whole catalogue, not one page, so relevance sees every guide", () => {
    renderCommand(<HowToCommand pathname="/anything" contextKeys={["person.list"]} />);
    expect(useDataListRetriever).toHaveBeenCalledWith(expect.objectContaining({ retrieverParams: { fetchAll: true } }));
  });

  it("uses contextKeys when given", async () => {
    renderCommand(<HowToCommand pathname="/anything" contextKeys={["person.list"]} />);
    await open();
    const relevant = screen.getByText("howto.command.relevant").parentElement!;
    expect(relevant).toHaveTextContent("Guida contatti");
    expect(relevant).not.toHaveTextContent("Guida pratiche");
  });

  it("falls back to pages matching when contextKeys is absent", async () => {
    renderCommand(<HowToCommand pathname="/proceedings" />);
    await open();
    const relevant = screen.getByText("howto.command.relevant").parentElement!;
    expect(relevant).toHaveTextContent("Guida pratiche");
    expect(relevant).not.toHaveTextContent("Guida contatti");
  });
});

// Two guides with the SAME title: cmdk derives an item's value from its text when no
// `value` is given, so without a unique value both rows highlight together.
describe("HowToCommand same-titled guides", () => {
  const sameTitled = [
    { id: "s1", name: "Come creare una pratica", pages: "[]", contextualKeys: [], draft: false },
    { id: "s2", name: "Come creare una pratica", pages: "[]", contextualKeys: [], draft: false },
    { id: "s3", name: "Gestire i contatti", pages: "[]", contextualKeys: [], draft: false },
  ];
  const searchSpy = vi.fn();

  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    useDataListRetriever.mockImplementation(defaultRetriever);
    searchSpy.mockReset();
  });

  function useFakeRetriever() {
    const [data, setData] = useState<any[]>(sameTitled);
    const search = useCallback(async (term: string) => {
      searchSpy(term);
      setData(sameTitled.filter((g) => g.name.toLowerCase().includes(term.toLowerCase())));
    }, []);
    return useMemo(() => ({ data, search, refresh: () => {} }), [data, search]);
  }

  it("highlights only one of two same-titled guides and opens the one clicked", async () => {
    useDataListRetriever.mockImplementation(useFakeRetriever as any);
    renderCommand(<HowToCommand pathname="/anything" />);
    await open();
    const list = await screen.findByRole("listbox");
    await waitFor(() => expect(within(list).getAllByRole("option")).toHaveLength(3));

    const highlighted = within(list)
      .getAllByRole("option")
      .filter((o) => o.getAttribute("aria-selected") === "true");
    expect(highlighted).toHaveLength(1);

    const rows = within(list).getAllByRole("option", { name: "Come creare una pratica" });
    expect(rows).toHaveLength(2);
    await userEvent.click(rows[1]);
    // The viewer opens on the clicked guide: the dialog title becomes its name, and
    // HowToCommandViewer receives guide s2.
    expect(await screen.findByRole("heading", { name: "Come creare una pratica" })).toBeInTheDocument();
    expect(viewerSpy).toHaveBeenLastCalledWith(expect.objectContaining({ id: "s2" }));
  });

  it("still filters the list when the user types", async () => {
    useDataListRetriever.mockImplementation(useFakeRetriever as any);
    renderCommand(<HowToCommand pathname="/anything" />);
    await open();
    const list = await screen.findByRole("listbox");
    await waitFor(() => expect(within(list).getAllByRole("option")).toHaveLength(3));

    await userEvent.type(screen.getByRole("combobox"), "contatti");

    await waitFor(() => expect(searchSpy).toHaveBeenCalledWith("contatti"));
    await waitFor(() => expect(within(list).getAllByRole("option")).toHaveLength(1));
    expect(within(list).getByRole("option", { name: "Gestire i contatti" })).toBeInTheDocument();
  });
});

/** Fires a keydown on the document. `cancelled` tells whether the browser's own action was prevented. */
function press(init: KeyboardEventInit): { cancelled: boolean } {
  return { cancelled: !fireEvent.keyDown(document, init) };
}

const isDialogOpen = () => screen.queryByRole("dialog") !== null;

describe("HowToCommand keyboard shortcut", () => {
  it.each([
    ["Ctrl+K", { key: "k", ctrlKey: true }],
    ["⌘K", { key: "k", metaKey: true }],
  ])("%s toggles the menu by default", async (_name, keys) => {
    renderCommand(<HowToCommand pathname="/anything" />);

    expect(press(keys).cancelled).toBe(true);
    expect(isDialogOpen()).toBe(true);

    expect(press(keys).cancelled).toBe(true);
    await waitFor(() => expect(isDialogOpen()).toBe(false));
  });

  it("ignores Ctrl+J by default", () => {
    renderCommand(<HowToCommand pathname="/anything" />);

    expect(press({ key: "j", ctrlKey: true }).cancelled).toBe(false);
    expect(isDialogOpen()).toBe(false);
  });

  it.each([
    ["Ctrl+J", { key: "j", ctrlKey: true }],
    ["⌘J", { key: "j", metaKey: true }],
  ])('%s toggles the menu and is cancelled with shortcutKey="j"', async (_name, keys) => {
    renderCommand(<HowToCommand pathname="/anything" shortcutKey="j" />);

    expect(press(keys).cancelled).toBe(true);
    expect(isDialogOpen()).toBe(true);

    expect(press(keys).cancelled).toBe(true);
    await waitFor(() => expect(isDialogOpen()).toBe(false));
  });

  it.each([
    ["Ctrl+K", { key: "k", ctrlKey: true }],
    ["Ctrl+Shift+J", { key: "J", ctrlKey: true, shiftKey: true }],
  ])('leaves %s alone with shortcutKey="j"', (_name, keys) => {
    renderCommand(<HowToCommand pathname="/anything" shortcutKey="j" />);

    expect(press(keys).cancelled).toBe(false);
    expect(isDialogOpen()).toBe(false);
  });

  it("still toggles on a repeated keydown when uncontrolled", async () => {
    renderCommand(<HowToCommand pathname="/anything" />);

    press({ key: "k", ctrlKey: true });
    expect(isDialogOpen()).toBe(true);

    expect(press({ key: "k", ctrlKey: true, repeat: true }).cancelled).toBe(true);
    await waitFor(() => expect(isDialogOpen()).toBe(false));
  });
});

describe("HowToCommand controlled", () => {
  const ui = (isOpen: boolean, onOpenChange: (open: boolean) => void) => (
    <SidebarProvider>
      <HowToCommand pathname="/anything" open={isOpen} onOpenChange={onOpenChange} />
    </SidebarProvider>
  );

  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  it("asks to open from the key and stays closed until told", () => {
    const onOpenChange = vi.fn();
    render(ui(false, onOpenChange));

    expect(press({ key: "k", ctrlKey: true }).cancelled).toBe(true);

    expect(onOpenChange.mock.calls).toEqual([[true]]);
    expect(isDialogOpen()).toBe(false);
  });

  it("asks to open with caps lock on, but not with Shift", () => {
    const onOpenChange = vi.fn();
    render(ui(false, onOpenChange));

    expect(press({ key: "K", ctrlKey: true, shiftKey: true }).cancelled).toBe(false);
    expect(onOpenChange).not.toHaveBeenCalled();

    expect(press({ key: "K", ctrlKey: true }).cancelled).toBe(true);
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it("asks to open from the sidebar button and stays closed until told", async () => {
    const onOpenChange = vi.fn();
    render(ui(false, onOpenChange));

    await open();

    expect(onOpenChange.mock.calls).toEqual([[true]]);
    expect(isDialogOpen()).toBe(false);
  });

  it("asks to close from the key", () => {
    const onOpenChange = vi.fn();
    render(ui(true, onOpenChange));
    expect(isDialogOpen()).toBe(true);

    press({ key: "k", ctrlKey: true });

    expect(onOpenChange.mock.calls).toEqual([[false]]);
    expect(isDialogOpen()).toBe(true);
  });

  it("asks to close from Escape", async () => {
    const onOpenChange = vi.fn();
    render(ui(true, onOpenChange));
    await userEvent.click(screen.getByRole("combobox"));

    await userEvent.keyboard("{Escape}");

    expect(onOpenChange.mock.calls).toEqual([[false]]);
  });

  it.each([false, true])("cancels and ignores a repeated keydown (open: %s)", (isOpen) => {
    const onOpenChange = vi.fn();
    render(ui(isOpen, onOpenChange));

    expect(press({ key: "k", ctrlKey: true, repeat: true }).cancelled).toBe(true);

    expect(onOpenChange).not.toHaveBeenCalled();
    expect(isDialogOpen()).toBe(isOpen);
  });

  it("clears the search text when `open` goes from true to false", async () => {
    const { rerender } = render(ui(true, vi.fn()));
    await userEvent.type(screen.getByRole("combobox"), "contatti");
    expect(screen.getByRole("combobox")).toHaveValue("contatti");

    rerender(ui(false, vi.fn()));
    await waitFor(() => expect(isDialogOpen()).toBe(false));
    rerender(ui(true, vi.fn()));

    expect(await screen.findByRole("combobox")).toHaveValue("");
  });
});
