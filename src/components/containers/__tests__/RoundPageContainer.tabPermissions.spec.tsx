import { render, screen } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { SharedProvider } from "../../../contexts/SharedContext";
import { configureI18n } from "../../../i18n";
import { RoundPageContainer } from "../../containers/RoundPageContainer";

const h = vi.hoisted(() => ({
  params: new URLSearchParams(),
  ctx: undefined as any,
  allowed: {} as Record<string, string[]>,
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
  useSearchParams: () => h.params,
  useParams: () => ({}),
  redirect: vi.fn(),
  notFound: vi.fn(),
}));

vi.mock("../../../contexts", async (orig) => ({
  ...(await orig<typeof import("../../../contexts")>()),
  useCurrentUserContextOptional: () => h.ctx,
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

const ctx = () => ({
  currentUser: { id: "u1" },
  hasPermissionToModules: ({ modules, action }: any) =>
    modules.every((m: any) => (h.allowed[m.moduleId] ?? []).includes(action)),
});
const M = (moduleId: string) => ({ name: moduleId, moduleId }) as any;
const tab = (label: string, extra = {}) => ({ label, sectionKey: label, content: <div>{label} body</div>, ...extra });

const renderPage = async (tabs: any[]) => {
  const result = render(
    <SharedProvider value={{ breadcrumbs: [], title: { type: "Company", element: "Acme" } }}>
      <RoundPageContainer testId="shell" tabs={tabs} />
    </SharedProvider>,
  );
  await screen.findByRole("heading", { level: 1 });
  return result;
};

describe("RoundPageContainer tab permissions", () => {
  beforeEach(() => {
    h.params = new URLSearchParams();
    h.ctx = ctx();
    h.allowed = {};
  });

  it("drops a tab whose modules and action the user lacks", async () => {
    h.allowed = { m1: ["read"] };
    await renderPage([tab("A"), tab("B", { modules: [M("m1")], action: "update" })]);
    expect(screen.queryByRole("tab", { name: "B" })).toBeNull();
    expect(screen.getByRole("tab", { name: "A" })).toBeInTheDocument();
  });

  it("checks Read for a tab with modules and no action", async () => {
    h.allowed = { m1: ["read"] };
    const { unmount } = await renderPage([tab("A"), tab("B", { modules: [M("m1")] })]);
    expect(screen.getByRole("tab", { name: "B" })).toBeInTheDocument();
    unmount();

    h.allowed = {};
    await renderPage([tab("A"), tab("B", { modules: [M("m1")] })]);
    expect(screen.queryByRole("tab", { name: "B" })).toBeNull();
  });

  it("checks Read on the key module when only key is set", async () => {
    const tabs = [tab("A"), { label: "C", key: M("m2"), content: <div /> }];
    const { unmount } = await renderPage(tabs);
    expect(screen.queryByRole("tab", { name: "C" })).toBeNull();
    unmount();

    h.allowed = { m2: ["read"] };
    await renderPage(tabs);
    expect(screen.getByRole("tab", { name: "C" })).toBeInTheDocument();
  });

  it("keeps a tab whose key names no module", async () => {
    await renderPage([tab("A"), { label: "D", key: { name: "d" } as any, content: <div /> }]);
    expect(screen.getByRole("tab", { name: "D" })).toBeInTheDocument();
  });

  it("opens the first visible tab when ?section= names a dropped tab", async () => {
    h.params = new URLSearchParams("section=B");
    await renderPage([tab("A"), tab("B", { modules: [M("m1")] }), tab("C")]);
    expect(screen.getByRole("tab", { name: "A" })).toHaveAttribute("aria-selected", "true");
  });

  it("opens the first visible tab when the first tab is dropped", async () => {
    await renderPage([tab("B", { modules: [M("m1")] }), tab("A")]);
    expect(screen.getByRole("tab", { name: "A" })).toHaveAttribute("aria-selected", "true");
  });

  it("shows no tab rail when every tab is dropped, but keeps the header", async () => {
    await renderPage([tab("B", { modules: [M("m1")] })]);
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "Acme" })).toBeInTheDocument();
  });

  it("keeps every tab without a current-user provider", async () => {
    h.ctx = undefined;
    await renderPage([tab("A"), tab("B", { modules: [M("m1")], action: "update" })]);
    expect(screen.getByRole("tab", { name: "B" })).toBeInTheDocument();
  });
});
