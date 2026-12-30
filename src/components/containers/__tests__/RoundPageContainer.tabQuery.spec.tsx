import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { SharedProvider } from "../../../contexts/SharedContext";
import { configureI18n } from "../../../i18n";
import { RoundPageContainer } from "../../containers/RoundPageContainer";

const h = vi.hoisted(() => ({
  params: new URLSearchParams(),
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
  useCurrentUserContextOptional: () => undefined,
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
const pageModule = { name: "things", moduleId: "things", pageUrl: "/things" } as any;

const openAt = (url: string) => {
  window.history.replaceState(null, "", url);
  h.params = new URLSearchParams(window.location.search);
};

const renderPage = async (props: { module?: any; id?: string }) => {
  render(
    <SharedProvider value={{ breadcrumbs: [], title: { type: "Thing", element: "Acme" } }}>
      <RoundPageContainer testId="shell" tabs={tabs} {...props} />
    </SharedProvider>,
  );
  await screen.findByRole("heading", { level: 1 });
};

describe("RoundPageContainer tab change keeps the URL's other parameters", () => {
  beforeEach(() => {
    h.params = new URLSearchParams();
  });

  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("keeps the other parameters on an entity page", async () => {
    openAt("/things/1?section=one&from=2016-07-01&sort%5Bx%5D=name");
    await renderPage({ module: pageModule, id: "1" });

    await userEvent.click(screen.getByRole("tab", { name: "Two" }));

    const params = new URLSearchParams(window.location.search);
    expect(window.location.pathname).toBe("/things/1");
    expect(params.get("section")).toBe("two");
    expect(params.get("from")).toBe("2016-07-01");
    expect(params.get("sort[x]")).toBe("name");
  });

  it("keeps the other parameters on a hub", async () => {
    openAt("/settings?section=one&from=2016-07-01&sort%5Bx%5D=name");
    await renderPage({});

    await userEvent.click(screen.getByRole("tab", { name: "Two" }));

    const params = new URLSearchParams(window.location.search);
    expect(window.location.pathname).toBe("/settings");
    expect(params.get("section")).toBe("two");
    expect(params.get("from")).toBe("2016-07-01");
    expect(params.get("sort[x]")).toBe("name");
  });

  it("keeps the filters of a list when the tab changes and changes back", async () => {
    const id = "11111111-1111-4111-8111-111111111111";
    const query = new URLSearchParams({
      section: "one",
      "filter[orders][account]": id,
      "filterName[orders][account]": "Rossi, Bianchi & C.",
      "filter[orders][status]": "draft,sent",
    });
    openAt(`/things/1?${query}`);
    await renderPage({ module: pageModule, id: "1" });

    for (const [tab, section] of [
      ["Two", "two"],
      ["One", "one"],
    ]) {
      await userEvent.click(screen.getByRole("tab", { name: tab }));

      const params = new URLSearchParams(window.location.search);
      expect(params.get("section")).toBe(section);
      expect(params.get("filter[orders][account]")).toBe(id);
      expect(params.get("filterName[orders][account]")).toBe("Rossi, Bianchi & C.");
      expect(params.get("filter[orders][status]")).toBe("draft,sent");
    }
  });

  it("keeps both values of a repeated key as two parameters", async () => {
    openAt("/things/1?section=one&k=a&k=b");
    await renderPage({ module: pageModule, id: "1" });

    await userEvent.click(screen.getByRole("tab", { name: "Two" }));

    const params = new URLSearchParams(window.location.search);
    expect(params.get("section")).toBe("two");
    expect(params.getAll("k")).toEqual(["a", "b"]);
  });
});
