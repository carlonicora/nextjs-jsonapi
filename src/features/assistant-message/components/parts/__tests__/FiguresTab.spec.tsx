import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { ModuleRegistry } from "../../../../../core/registry/ModuleRegistry";
import { configureI18n } from "../../../../../i18n";
import { formatDateStyle } from "../../../../../utils/date-formatter";
import type { FigureResult } from "../../../data/figureResult";
import { FiguresTab } from "../tabs/FiguresTab";

vi.mock("next-intl", async () => {
  const lib = (await import("../../../../../../messages/it.json")).default as Record<string, unknown>;
  const app: Record<string, string> = {
    "bi_figures.figures.job_profitability": "Redditività commesse",
    "bi_figures.measures.margin": "Margine",
    "bi_figures.measures.invoiced": "Fatturato",
    "bi_figures.measures.margin_pct": "Margine %",
    "bi_figures.notes.whole_period_total": "Il totale è per l'intero periodo",
    "bi_figures.pages.profitability": "Redditività",
    "bi_figures.measures.win_rate_pct": "Tasso di vittoria",
    "bi_figures.count_records.count": "record",
    "bi_figures.count_records.sum": "Somma di {field}",
    "bi_figures.splits.technician": "Tecnico",
    "bi_figures.splits.month": "Mese",
  };
  const lookup = (key: string): string | undefined => {
    if (app[key] !== undefined) return app[key];
    const found = key.split(".").reduce<unknown>((node, part) => (node as any)?.[part], lib);
    return typeof found === "string" ? found : undefined;
  };
  const t = (key: string, values?: Record<string, unknown>) =>
    (lookup(key) ?? key).replace(/\{(\w+)\}/g, (_m, name) => String(values?.[name] ?? `{${name}}`));
  (t as any).has = (key: string) => lookup(key) !== undefined;
  return { useTranslations: () => t, useLocale: () => "it" };
});

const permissions = vi.hoisted(() => ({ readable: new Set<string>() }));
vi.mock("../../../../user/contexts/CurrentUserContext", () => ({
  useCurrentUserContext: () => ({
    hasPermissionToModule: ({ module }: { module: { name: string } }) => permissions.readable.has(module.name),
  }),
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
    useLocale: () => "it",
    usePathname: () => "/",
    Link: ({
      href,
      children,
      prefetch: _prefetch,
      ...rest
    }: {
      href: string;
      children: React.ReactNode;
      [key: string]: any;
    }) => (
      <a href={href} {...rest}>
        {children}
      </a>
    ),
  } as any);
  ModuleRegistry.register("FigureTestOrder" as any, { name: "figure-test-orders", pageUrl: "/orders" } as any);
  ModuleRegistry.register("FigureTestProject" as any, { name: "figure-test-projects", pageUrl: "/projects" } as any);
});

beforeEach(() => {
  permissions.readable = new Set(["figure-test-orders"]);
});

// toHaveTextContent collapses the element's whitespace (Intl puts a no-break
// space before the euro sign), so the expected text is collapsed the same way.
const money = (cents: number) =>
  new Intl.NumberFormat("it", { style: "currency", currency: "EUR" }).format(cents / 100).replace(/\s+/g, " ");

function makeResult(overrides: Partial<FigureResult> = {}): FigureResult {
  return {
    resultId: "r1",
    kind: "figure",
    figureId: "job_profitability",
    moduleIds: ["profitability"],
    reading: {
      figure: { key: "bi_figures.figures.job_profitability", label: "Job profitability" },
      measures: [],
      filters: [],
      splits: [],
      period: { from: "2026-01-01", to: "2026-12-21" },
      wholePeriodTotal: false,
    },
    measures: [
      { key: "bi_figures.measures.margin", label: "margin", name: "margin", format: "money" },
      { key: "bi_figures.measures.margin_pct", label: "margin %", name: "margin_pct", format: "percent" },
    ],
    totals: { margin: 1240000, margin_pct: 18.24 },
    figureValues: {},
    groups: [],
    other: null,
    groupCount: 0,
    rows: [
      { id: "o1", type: "figure-test-orders", name: "ORD-001", dims: {}, values: { margin: 1000000, margin_pct: 20 } },
      {
        id: "p1",
        type: "figure-test-projects",
        name: "Villa Rossi",
        dims: {},
        values: { margin: 240000, margin_pct: 10 },
      },
      { id: "t1", type: "", name: "Mario Rossi", dims: {}, values: { margin: 0, margin_pct: null } },
    ],
    rowCount: 3,
    warnings: [],
    notes: [],
    currency: "EUR",
    pageLink: null,
    asOf: "2026-12-21T10:00:00.000Z",
    ...overrides,
  };
}

describe("FiguresTab", () => {
  it("shows the totals formatted from raw values in the reader's locale", () => {
    render(<FiguresTab results={[makeResult()]} />);
    const totals = screen.getByTestId("figure-totals-table");
    expect(totals).toHaveTextContent("Totale");
    expect(totals).toHaveTextContent(money(1240000));
    expect(totals).toHaveTextContent(
      new Intl.NumberFormat("it", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(
        0.1824,
      ),
    );
    expect(totals).toHaveTextContent("Margine");
  });

  it("lists the groups and the Other group", () => {
    render(
      <FiguresTab
        results={[
          makeResult({
            groups: [
              {
                dims: { client: "a1" },
                labels: { client: "PRF Cliente Alfa" },
                values: { margin: 900000, margin_pct: 20 },
              },
            ],
            other: { dims: {}, labels: {}, values: { margin: 340000, margin_pct: null } },
            groupCount: 2,
          }),
        ]}
      />,
    );
    const totals = screen.getByTestId("figure-totals-table");
    expect(totals).toHaveTextContent("PRF Cliente Alfa");
    expect(totals).toHaveTextContent(money(900000));
    expect(totals).toHaveTextContent("Altro");
    expect(totals).toHaveTextContent(money(340000));
  });

  it("shows figure-level values", () => {
    render(
      <FiguresTab
        results={[
          makeResult({
            measures: [
              { key: "bi_figures.measures.margin_pct", label: "margin %", name: "margin_pct", format: "percent" },
            ],
            totals: null,
            figureValues: { margin_pct: 50 },
          }),
        ]}
      />,
    );
    expect(screen.getByTestId("figure-values")).toHaveTextContent("Margine %");
  });

  it("links a row only when the reader holds read on its module", () => {
    render(<FiguresTab results={[makeResult()]} />);
    const table = screen.getByTestId("figure-rows-table");
    const links = within(table).getAllByTestId("figure-row-link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", "/orders/o1");
    expect(links[0]).toHaveTextContent("ORD-001");
    expect(within(table).getByText("Villa Rossi").closest("a")).toBeNull();
    expect(within(table).getByText("Mario Rossi").closest("a")).toBeNull();
  });

  it("shows each split's value on every row, so repeated jobs can be told apart (spec §4.3)", () => {
    const job = (technician: string | null, month: string, margin: number) => ({
      id: "o1",
      type: "figure-test-orders",
      name: "ORD-001",
      dims: { technician, client: "a1", month },
      values: { margin, margin_pct: null },
    });
    render(
      <FiguresTab
        results={[
          makeResult({
            reading: {
              ...makeResult().reading,
              splits: [
                { key: "bi_figures.splits.technician", label: "Technician" },
                { key: "bi_figures.splits.month", label: "Month" },
              ],
            },
            groups: [
              {
                dims: { technician: "u1", month: "2026-01" },
                labels: { technician: "Mario Rossi", month: "Jan 2026" },
                values: { margin: 100, margin_pct: null },
              },
              {
                dims: { technician: "u2", month: "2026-02" },
                labels: { technician: "Luca Bianchi", month: "Feb 2026" },
                values: { margin: 200, margin_pct: null },
              },
            ],
            groupCount: 2,
            rows: [job("u1", "2026-01", 100), job("u2", "2026-02", 200), job("u9", "2026-02", 300)],
            rowCount: 3,
          }),
        ]}
      />,
    );
    const table = screen.getByTestId("figure-rows-table");
    const headers = within(table)
      .getAllByRole("columnheader")
      .map((cell) => cell.textContent);
    expect(headers.slice(0, 3)).toEqual(["Fonte", "Tecnico", "Mese"]);
    const rows = within(table).getAllByRole("row").slice(1);
    const cells = (index: number) =>
      within(rows[index])
        .getAllByRole("cell")
        .slice(0, 3)
        .map((cell) => cell.textContent);
    const month = (m: number) => formatDateStyle({ date: new Date(2026, m, 1), style: "monthYear", locale: "it" });
    expect(cells(0)).toEqual(["ORD-001", "Mario Rossi", month(0)]);
    expect(cells(1)).toEqual(["ORD-001", "Luca Bianchi", month(1)]);
    // A dim value outside the stored groups shows its raw key.
    expect(cells(2)).toEqual(["ORD-001", "u9", month(1)]);
  });

  it("adds no split column when the result has no split", () => {
    render(<FiguresTab results={[makeResult()]} />);
    const headers = within(screen.getByTestId("figure-rows-table")).getAllByRole("columnheader");
    expect(headers).toHaveLength(3);
  });

  it("shows the as-of date and 'first N of M' when the rows are capped", () => {
    render(<FiguresTab results={[makeResult({ rowCount: 640 })]} />);
    expect(screen.getByTestId("figure-as-of")).toHaveTextContent(
      `aggiornato al ${formatDateStyle({ date: "2026-12-21T10:00:00.000Z", style: "dateTimeMedium", locale: "it" })}`.replace(
        /\s+/g,
        " ",
      ),
    );
    expect(screen.getByText("primi 3 di 640")).toBeInTheDocument();
  });

  it("does not show the cap when every row is stored", () => {
    render(<FiguresTab results={[makeResult()]} />);
    expect(screen.queryByText(/primi/)).not.toBeInTheDocument();
  });

  it("shows the page link only when the result has one", () => {
    const { unmount } = render(<FiguresTab results={[makeResult()]} />);
    expect(screen.queryByTestId("figure-page-link")).not.toBeInTheDocument();
    unmount();
    render(<FiguresTab results={[makeResult({ pageLink: "/profitability?section=orders&from=2026-01-01" })]} />);
    const link = screen.getByTestId("figure-page-link");
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/profitability?section=orders&from=2026-01-01");
    expect(link).toHaveTextContent("Apri in Redditività commesse");
  });

  it("names the page link after the page the result opens, in English when its key is missing (spec §6, C17)", () => {
    const { unmount } = render(
      <FiguresTab
        results={[
          makeResult({
            pageLink: "/profitability?section=orders",
            page: { key: "bi_figures.pages.profitability", label: "Profitability" },
          }),
        ]}
      />,
    );
    expect(screen.getByTestId("figure-page-link")).toHaveTextContent("Apri in Redditività");
    expect(screen.getByTestId("figure-page-link")).not.toHaveTextContent("commesse");
    unmount();
    render(
      <FiguresTab
        results={[
          makeResult({
            pageLink: "/quote-to-cash",
            page: { key: "bi_figures.pages.missing", label: "Quote to cash" },
          }),
        ]}
      />,
    );
    expect(screen.getByTestId("figure-page-link")).toHaveTextContent("Apri in Quote to cash");
  });

  it("says 'first N of M' under the groups when they are capped and there is no Other group (spec C6)", () => {
    const group = (n: number) => ({
      dims: { record: `i${n}` },
      labels: { record: `Item ${n}` },
      values: { margin: n * 100, margin_pct: null },
    });
    const { unmount } = render(
      <FiguresTab results={[makeResult({ totals: null, groups: [group(1), group(2)], groupCount: 73 })]} />,
    );
    expect(screen.getByTestId("figure-groups-capped")).toHaveTextContent("primi 2 di 73");
    unmount();
    render(
      <FiguresTab
        results={[
          makeResult({
            groups: [group(1)],
            other: { dims: {}, labels: {}, values: { margin: 100, margin_pct: null } },
            groupCount: 9,
          }),
        ]}
      />,
    );
    expect(screen.queryByTestId("figure-groups-capped")).not.toBeInTheDocument();
  });

  it("labels and formats figure-level values from figureValueMeasures", () => {
    render(
      <FiguresTab
        results={[
          makeResult({
            figureId: "quote_to_cash",
            totals: null,
            figureValues: { win_rate_pct: 42.5 },
            figureValueMeasures: [
              { key: "bi_figures.measures.win_rate_pct", label: "win rate", name: "win_rate_pct", format: "percent" },
            ],
          }),
        ]}
      />,
    );
    const values = screen.getByTestId("figure-values");
    expect(values).toHaveTextContent("Tasso di vittoria");
    expect(values).toHaveTextContent(
      new Intl.NumberFormat("it", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(
        0.425,
      ),
    );
  });

  it("shows notes by their label", () => {
    render(
      <FiguresTab
        results={[
          makeResult({
            notes: [{ key: "bi_figures.notes.whole_period_total", label: "total is for the whole period" }],
          }),
        ]}
      />,
    );
    expect(screen.getByText("Il totale è per l'intero periodo")).toBeInTheDocument();
  });

  it("a count result shows its totals without a rows table", () => {
    render(
      <FiguresTab
        results={[
          makeResult({
            kind: "count",
            figureId: "count_records",
            measures: [{ key: "count", label: "count", name: "count", format: "count" }],
            totals: { count: 12 },
            rows: [],
            rowCount: 0,
          }),
        ]}
      />,
    );
    expect(screen.getByTestId("figure-totals-table")).toHaveTextContent("12");
    expect(screen.queryByTestId("figure-rows-table")).not.toBeInTheDocument();
  });

  it("a count result shows its reading, totals and groups, with the same reading text as above the answer (spec §4.3)", () => {
    render(
      <FiguresTab
        results={[
          makeResult({
            kind: "count",
            figureId: "count_records",
            reading: {
              figure: {
                key: "bi_figures.figures.count_records",
                label: "Count of invoices",
                params: { type: "invoices" },
              },
              measures: [{ key: "bi_figures.count_records.sum", label: "Sum of total", params: { field: "total" } }],
              filters: [],
              splits: [],
              period: { from: "", to: "" },
              wholePeriodTotal: false,
            },
            measures: [
              {
                key: "bi_figures.count_records.sum",
                label: "Sum of total",
                params: { field: "total" },
                name: "sum",
                format: "money",
              },
            ],
            totals: { sum: 500000 },
            groups: [{ dims: { link: "a1" }, labels: { link: "Cliente Alfa" }, values: { sum: 300000 } }],
            groupCount: 1,
            rows: [],
            rowCount: 0,
          }),
        ]}
      />,
    );
    const reading = screen.getByTestId("figure-tab-reading");
    expect(reading).toHaveTextContent("Ho letto la domanda così: Count of invoices · Somma di total");
    const table = screen.getByTestId("figure-totals-table");
    expect(table).toHaveTextContent("Somma di total");
    expect(table).toHaveTextContent("Cliente Alfa");
    expect(table).toHaveTextContent(money(300000));
    expect(table).toHaveTextContent(money(500000));
  });

  it("does not repeat a figure result's reading in the tab", () => {
    render(<FiguresTab results={[makeResult()]} />);
    expect(screen.queryByTestId("figure-tab-reading")).not.toBeInTheDocument();
  });
});
