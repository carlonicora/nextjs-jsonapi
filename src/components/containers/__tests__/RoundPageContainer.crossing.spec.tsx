import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Activity, type ReactNode, useRef, useState } from "react";
import { createPortal } from "react-dom";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { SharedProvider } from "../../../contexts/SharedContext";
import { configureI18n } from "../../../i18n";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../shadcnui";
import { RoundPageContainer } from "../../containers/RoundPageContainer";

const mocks = vi.hoisted(() => ({ isMobile: false }));

vi.mock("../../../utils/use-mobile", async () => ({
  ...(await vi.importActual<object>("../../../utils/use-mobile")),
  useIsMobile: () => mocks.isMobile,
}));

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
    getLocale: async () => "en",
    usePathname: () => "/",
    Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode; [key: string]: any }) => (
      <a href={href} {...rest}>
        {children}
      </a>
    ),
  });
});

const COOKIE = "round_page_details_state";

beforeEach(() => {
  document.cookie = `${COOKIE}=; path=/; max-age=0`;
});

const directions = [
  ["phone to wide", true],
  ["wide to phone", false],
] as const;

/** A form that owns its open state and draws itself in a portal, as every dialog form does. */
function Probe() {
  const [open, setOpen] = useState(false);
  const openerRef = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={openerRef} onClick={() => setOpen(true)}>
        Open form
      </button>
      {open &&
        createPortal(
          <div role="dialog" aria-label="Form">
            <input aria-label="Note" />
            <button
              onClick={() => {
                setOpen(false);
                openerRef.current?.focus();
              }}
            >
              Close form
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}

/** A menu drawn in a portal: choosing its item closes it and gives the focus back to its button. */
function MenuProbe() {
  const [open, setOpen] = useState(false);
  const openerRef = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={openerRef} onClick={() => setOpen(true)}>
        Open menu
      </button>
      {open &&
        createPortal(
          <div role="menu">
            <button
              role="menuitem"
              onClick={() => {
                setOpen(false);
                openerRef.current?.focus();
              }}
            >
              Choose
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}

type PageProps = {
  functions?: ReactNode;
  actionBar?: ReactNode;
  titleActions?: ReactNode;
  details?: ReactNode;
  detailsTitle?: string;
  defaultDetailsOpen?: boolean;
};

function page({ functions, actionBar, titleActions, ...props }: PageProps) {
  return (
    <SharedProvider
      value={{ breadcrumbs: [], title: { type: "Company", element: "Acme", functions, actionBar, titleActions } }}
    >
      <RoundPageContainer {...props}>content</RoundPageContainer>
    </SharedProvider>
  );
}

/** Draws the page at one width; `cross` redraws it at the other. */
function draw(startsOnPhone: boolean, props: PageProps) {
  mocks.isMobile = startsOnPhone;
  const { rerender } = render(page(props));
  return {
    cross: () => {
      mocks.isMobile = !mocks.isMobile;
      rerender(page(props));
    },
  };
}

function find(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`${selector} not found`);
  return element;
}
const panel = () => find("[data-slot=details-panel]");
const toggle = () => find("[data-help='page.details']");
const closeButton = () => screen.getByLabelText("ui.labels.close");

function typeNote(): HTMLInputElement {
  const input = screen.getByLabelText<HTMLInputElement>("Note");
  input.focus();
  fireEvent.change(input, { target: { value: "half written" } });
  return input;
}

function expectNoteKept(input: HTMLInputElement) {
  expect(screen.getByLabelText("Note")).toBe(input);
  expect(input).toHaveValue("half written");
}

describe.each(directions)("RoundPageContainer crossing 768 px, %s", (_name, startsOnPhone) => {
  it("keeps a form opened from title.functions, with its text", () => {
    // An array, as the feature contexts pass it. A lone element would survive a split tree by luck.
    const { cross } = draw(startsOnPhone, { functions: [<Probe key="edit" />] });
    fireEvent.click(screen.getByText("Open form"));
    const input = typeNote();
    cross();
    expectNoteKept(input);
  });

  it("keeps a form opened from title.actionBar, with its text", () => {
    const { cross } = draw(startsOnPhone, { actionBar: [<Probe key="edit" />] });
    fireEvent.click(screen.getByText("Open form"));
    const input = typeNote();
    cross();
    expectNoteKept(input);
  });

  it("keeps a form opened from title.titleActions, with its text", () => {
    const { cross } = draw(startsOnPhone, { titleActions: <Probe /> });
    fireEvent.click(screen.getByText("Open form"));
    const input = typeNote();
    cross();
    expectNoteKept(input);
  });

  it("keeps a form opened from the details panel, with its text", () => {
    const { cross } = draw(startsOnPhone, { details: <Probe /> });
    fireEvent.click(toggle());
    fireEvent.click(screen.getByText("Open form"));
    const input = typeNote();
    cross();
    expectNoteKept(input);
    // An open form keeps the focus.
    expect(document.activeElement).toBe(input);
  });

  it("keeps text typed straight into the panel", () => {
    const { cross } = draw(startsOnPhone, { details: <input aria-label="Note" /> });
    fireEvent.click(toggle());
    const input = typeNote();
    cross();
    expectNoteKept(input);
  });

  it("keeps the details toggle", () => {
    const { cross } = draw(startsOnPhone, { details: "aside" });
    const before = toggle();
    cross();
    expect(toggle()).toBe(before);
  });
});

describe("RoundPageContainer details panel on phones", () => {
  it("starts closed on phones and closes again after a crossing", () => {
    const { cross } = draw(true, { details: "aside", defaultDetailsOpen: true });
    expect(panel()).toHaveAttribute("inert");
    fireEvent.click(toggle());
    expect(panel()).not.toHaveAttribute("inert");
    cross();
    cross();
    expect(panel()).toHaveAttribute("inert");
  });

  it("is a named dialog on phones only", () => {
    const { cross } = draw(true, { details: "aside", defaultDetailsOpen: true });
    fireEvent.click(toggle());
    expect(screen.getByRole("dialog", { name: "ui.labels.details" })).toBe(panel());
    expect(panel()).toHaveAttribute("aria-modal", "true");
    cross();
    expect(panel()).not.toHaveAttribute("role");
    expect(panel()).not.toHaveAttribute("aria-modal");
  });

  it("is named by detailsTitle when there is one", () => {
    draw(true, { details: "aside", detailsTitle: "Chat" });
    fireEvent.click(toggle());
    expect(screen.getByRole("dialog", { name: "Chat" })).toBe(panel());
    expect(screen.getByRole("heading", { level: 2, name: "Chat" })).toBeInTheDocument();
  });

  it("makes the page behind it unreachable while open on phones", () => {
    draw(true, { details: "aside" });
    const content = screen.getByText("content");
    expect(content.closest("[inert]")).toBeNull();
    fireEvent.click(toggle());
    expect(content.closest("[inert]")).not.toBeNull();
    expect(content.closest("[inert]")?.contains(panel())).toBe(false);
    expect(panel().closest("[inert]")).toBeNull();
    fireEvent.click(closeButton());
    expect(content.closest("[inert]")).toBeNull();
  });

  it("makes the page reachable again when the open panel's content goes away", () => {
    mocks.isMobile = true;
    const { rerender } = render(page({ details: "aside" }));
    fireEvent.click(toggle());
    rerender(page({}));
    expect(screen.getByText("content").closest("[inert]")).toBeNull();
  });

  it("moves focus into the panel and back", () => {
    draw(true, { details: "aside" });
    fireEvent.click(toggle());
    expect(document.activeElement).toBe(panel());
    closeButton().focus();
    fireEvent.click(closeButton());
    expect(document.activeElement).toBe(toggle());
  });

  it("Escape closes the panel on phones and not on wide", () => {
    const { cross } = draw(true, { details: "aside", defaultDetailsOpen: true });
    fireEvent.click(toggle());
    fireEvent.keyDown(panel(), { key: "Escape" });
    expect(panel()).toHaveAttribute("inert");
    cross();
    expect(panel()).not.toHaveAttribute("inert");
    fireEvent.keyDown(panel(), { key: "Escape" });
    expect(panel()).not.toHaveAttribute("inert");
  });

  it("Escape in an open picker inside the panel leaves the panel open", () => {
    draw(true, { details: <input role="combobox" aria-expanded="true" aria-controls="none" /> });
    fireEvent.click(toggle());
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });
    expect(panel()).not.toHaveAttribute("inert");
  });

  it("Escape in a form opened from the panel leaves the panel open", () => {
    draw(true, { details: <Probe /> });
    fireEvent.click(toggle());
    fireEvent.click(screen.getByText("Open form"));
    fireEvent.keyDown(screen.getByLabelText("Note"), { key: "Escape" });
    expect(panel()).not.toHaveAttribute("inert");
  });

  it("Escape on an open collapsible in the panel closes the panel", () => {
    draw(true, { details: <button aria-expanded="true">Section</button> });
    fireEvent.click(toggle());
    fireEvent.keyDown(screen.getByText("Section"), { key: "Escape" });
    expect(panel()).toHaveAttribute("inert");
  });

  it("stores the wide state only", () => {
    const { cross } = draw(true, { details: "aside" });
    const before = document.cookie;
    fireEvent.click(toggle());
    fireEvent.click(closeButton());
    expect(document.cookie).toBe(before);
    cross();
    fireEvent.click(toggle());
    expect(document.cookie).toContain(`${COOKIE}=true`);
  });
});

describe("RoundPageContainer details panel focus", () => {
  it("focus goes to the toggle when a crossing hides the panel holding it", () => {
    const { cross } = draw(false, { details: <input aria-label="Note" />, defaultDetailsOpen: true });
    screen.getByLabelText("Note").focus();
    cross();
    expect(document.activeElement).toBe(toggle());
  });

  it("focus goes to the toggle when it was on the close button", () => {
    const { cross } = draw(true, { details: "aside", defaultDetailsOpen: true });
    fireEvent.click(toggle());
    closeButton().focus();
    cross();
    expect(panel()).not.toHaveAttribute("inert");
    expect(document.activeElement).toBe(toggle());
  });

  // A real browser hides the element by CSS and moves the focus to the body before React hears of the
  // crossing. jsdom has no layout: an element without boxes stands for a hidden one.
  const blurAs = (element: HTMLElement, state: "hidden" | "visible") => {
    vi.spyOn(element, "getClientRects").mockReturnValue((state === "hidden" ? [] : [{}]) as unknown as DOMRectList);
    element.blur();
    expect(document.activeElement).toBe(document.body);
  };

  it("focus goes to the toggle when the browser had already dropped it from the hidden panel", () => {
    const { cross } = draw(false, { details: <input aria-label="Note" />, defaultDetailsOpen: true });
    screen.getByLabelText("Note").focus();
    blurAs(screen.getByLabelText("Note"), "hidden");
    cross();
    expect(document.activeElement).toBe(toggle());
  });

  it("focus goes to the toggle when the browser had already dropped it from the close button", () => {
    const { cross } = draw(true, { details: "aside", defaultDetailsOpen: true });
    fireEvent.click(toggle());
    closeButton().focus();
    blurAs(closeButton(), "hidden");
    cross();
    expect(document.activeElement).toBe(toggle());
  });

  it("a crossing takes no focus when the user had left the panel's field before it", () => {
    const { cross } = draw(false, { details: <input aria-label="Note" />, defaultDetailsOpen: true });
    screen.getByLabelText("Note").focus();
    blurAs(screen.getByLabelText("Note"), "visible");
    cross();
    expect(document.activeElement).toBe(document.body);
  });

  it("keeps focus in a panel field when the wide panel is open", () => {
    const { cross } = draw(true, { details: <input aria-label="Note" />, defaultDetailsOpen: true });
    fireEvent.click(toggle());
    const input = screen.getByLabelText("Note");
    input.focus();
    cross();
    expect(document.activeElement).toBe(input);
  });

  it("focus goes to the toggle when a form from a hidden panel closes", async () => {
    const { cross } = draw(false, { details: <Probe />, defaultDetailsOpen: true });
    fireEvent.click(screen.getByText("Open form"));
    typeNote();
    cross();
    fireEvent.click(screen.getByText("Close form"));
    await waitFor(() => expect(document.activeElement).toBe(toggle()));
  });

  it("focus goes to the toggle when a menu from a hidden panel closes", async () => {
    const { cross } = draw(false, { details: <MenuProbe />, defaultDetailsOpen: true });
    fireEvent.click(screen.getByText("Open menu"));
    screen.getByRole("menuitem").focus();
    cross();
    fireEvent.click(screen.getByRole("menuitem"));
    await waitFor(() => expect(document.activeElement).toBe(toggle()));
  });

  it("stops watching for the focus once the form has closed", async () => {
    const { cross } = draw(false, {
      functions: <button>Elsewhere</button>,
      details: <Probe />,
      defaultDetailsOpen: true,
    });
    fireEvent.click(screen.getByText("Open form"));
    typeNote();
    cross();
    // The form hands the focus to a control that is still there.
    const elsewhere = screen.getByText("Elsewhere");
    fireEvent.click(screen.getByText("Close form"));
    elsewhere.focus();
    await act(async () => {});
    expect(document.activeElement).toBe(elsewhere);

    // Later something unrelated comes and goes under <body> while nothing has the focus.
    elsewhere.blur();
    const toast = document.createElement("div");
    document.body.append(toast);
    await act(async () => {});
    toast.remove();
    expect(document.activeElement).toBe(document.body);
  });

  it("stays closed when the open panel's content goes away and comes back", () => {
    mocks.isMobile = true;
    const { rerender } = render(page({ details: "aside" }));
    fireEvent.click(toggle());
    rerender(page({}));
    rerender(page({ details: "aside" }));
    expect(panel()).toHaveAttribute("inert");
  });

  it("Escape closes the phone panel when nothing has the focus, unless a form is open above it", () => {
    draw(true, { details: <Probe /> });
    fireEvent.click(toggle());
    fireEvent.click(screen.getByText("Open form"));
    (document.activeElement as HTMLElement).blur();
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(panel()).not.toHaveAttribute("inert");

    fireEvent.click(screen.getByText("Close form"));
    (document.activeElement as HTMLElement).blur();
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(panel()).toHaveAttribute("inert");
  });

  it("is closed when Back shows the page again", () => {
    mocks.isMobile = true;
    const at = (mode: "visible" | "hidden") => <Activity mode={mode}>{page({ details: "aside" })}</Activity>;
    const { rerender } = render(at("visible"));
    fireEvent.click(toggle());
    expect(panel()).not.toHaveAttribute("inert");
    rerender(at("hidden"));
    rerender(at("visible"));
    expect(panel()).toHaveAttribute("inert");
  });

  it("stops the page behind it from scrolling while open", () => {
    const { cross } = draw(true, { details: "aside" });
    const root = document.documentElement;
    fireEvent.click(toggle());
    expect(root.style.overflow).toBe("hidden");
    fireEvent.click(closeButton());
    expect(root.style.overflow).toBe("");
    fireEvent.click(toggle());
    cross();
    expect(root.style.overflow).toBe("");
  });

  it("a crossing after a form closed and its opener went does not wait to take the focus", async () => {
    function Gone() {
      const [step, setStep] = useState<"button" | "form" | "done">("button");
      if (step === "button") return <button onClick={() => setStep("form")}>Open form</button>;
      if (step === "done") return null;
      return createPortal(
        <div role="dialog">
          <button onClick={() => setStep("done")}>Save</button>
        </div>,
        document.body,
      );
    }
    const { cross } = draw(false, { details: <Gone />, defaultDetailsOpen: true });
    fireEvent.click(screen.getByText("Open form"));
    act(() => screen.getByText("Save").focus());
    fireEvent.click(screen.getByText("Save"));
    expect(document.body).toHaveFocus();
    cross();

    // Anything drawn later, as a message is.
    const message = document.body.appendChild(document.createElement("div"));
    await act(async () => {});
    message.remove();
    expect(document.body).toHaveFocus();
  });

  describe("with a picker of the page that was used and closed", () => {
    const usePicker = async () => {
      const user = userEvent.setup();
      await user.click(screen.getByRole("combobox"));
      await user.click(await screen.findByRole("option", { name: "One" }));
      await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
      // It is still there, only hidden: without it this test would prove nothing.
      expect(document.querySelector("[role=listbox]")).not.toBeNull();
    };
    const picker = (
      <Select>
        <SelectTrigger aria-label="Pick">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="1">One</SelectItem>
        </SelectContent>
      </Select>
    );

    it("a picker of the panel that closes after the crossing gives the focus to the toggle", async () => {
      const user = userEvent.setup();
      const { cross } = draw(false, { details: picker, defaultDetailsOpen: true });
      await user.click(screen.getByRole("combobox"));
      await screen.findByRole("option", { name: "One" });
      // jsdom focuses inside `inert`; a browser does not.
      const trigger = document.querySelector<HTMLElement>("[data-slot=select-trigger]")!;
      // The picker takes the focus one frame after it opens.
      await waitFor(() => expect(document.activeElement?.closest("[data-base-ui-portal]")).not.toBeNull());
      cross();
      trigger.focus = () => {};
      await user.keyboard("{Escape}");
      await waitFor(() => expect(toggle()).toHaveFocus());
    });

    it("Escape without focus closes the phone panel", async () => {
      draw(true, { functions: picker, details: "aside" });
      await usePicker();
      fireEvent.click(toggle());
      (document.activeElement as HTMLElement).blur();
      fireEvent.keyDown(document.body, { key: "Escape" });
      expect(panel()).toHaveAttribute("inert");
    });
  });

  it("leaves the container of a closed picker usable", () => {
    const portal = document.body.appendChild(document.createElement("div"));
    portal.setAttribute("data-base-ui-portal", "");
    draw(true, { details: "aside" });
    fireEvent.click(toggle());
    expect(portal).not.toHaveAttribute("inert");
    portal.remove();
  });

  it("leaves Next's page announcer speaking", () => {
    const announcer = document.body.appendChild(document.createElement("next-route-announcer"));
    draw(true, { details: "aside" });
    fireEvent.click(toggle());
    expect(announcer).not.toHaveAttribute("inert");
    announcer.remove();
  });

  it("a closed panel is inert on wide", () => {
    draw(false, { details: "aside" });
    expect(panel()).toHaveAttribute("inert");
    fireEvent.click(toggle());
    expect(panel()).not.toHaveAttribute("inert");
  });

  it("takes no focus on load when the stored choice closes the panel", () => {
    document.cookie = `${COOKIE}=false; path=/`;
    draw(false, { details: "aside", defaultDetailsOpen: true });
    expect(panel()).toHaveAttribute("inert");
    expect(document.activeElement).toBe(document.body);
  });
});
