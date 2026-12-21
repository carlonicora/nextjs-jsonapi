import { beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { configureI18n } from "../../../../../i18n";
import { formatDateStyle } from "../../../../../utils/date-formatter";
import type { FigureResult } from "../../../data/figureResult";
import { FigureReadings } from "../FigureReadings";

// Italian reader: the library's own messages plus the app labels a definition
// names. `bi_figures.figures.client_profitability` is left out on purpose, to
// prove the stored English label is the fallback (spec C15).
vi.mock("next-intl", async () => {
  const lib = (await import("../../../../../../messages/it.json")).default as Record<string, unknown>;
  const app: Record<string, string> = {
    "bi_figures.figures.job_profitability": "Redditività commesse",
    "bi_figures.measures.margin": "Margine",
    "bi_figures.filters.client": "Cliente",
    "bi_figures.values.rental": "solo noleggi",
    "bi_figures.levels.orders": "ordini",
    "bi_figures.warnings.costs_incomplete": "Costi non ancora registrati",
    "bi_figures.count_records.sum": "Somma di {field}",
    "bi_figures.bound_types.projects": "progetto",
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

// Dates go through the package date formatter, in the app locale (no session provider here).
beforeAll(() => {
  configureI18n({
    useRouter: () => ({}) as any,
    useTranslations: () => (key: string) => key,
    useLocale: () => "it",
    usePathname: () => "/",
    Link: (() => null) as any,
    getLocale: async () => "it",
  });
});

function makeResult(overrides: Partial<FigureResult> = {}): FigureResult {
  return {
    resultId: "r1",
    kind: "figure",
    figureId: "job_profitability",
    moduleIds: ["profitability"],
    reading: {
      figure: { key: "bi_figures.figures.job_profitability", label: "Job profitability" },
      measures: [{ key: "bi_figures.measures.margin", label: "margin" }],
      level: { key: "bi_figures.levels.orders", label: "orders" },
      filters: [
        { key: "bi_figures.filters.client", label: "client", value: "PRF Cliente Alfa" },
        {
          key: "bi_figures.filters.rental",
          label: "rental or sale",
          value: "rental only",
          valueKey: "bi_figures.values.rental",
        },
      ],
      splits: [],
      period: { from: "2026-01-01", to: "2026-12-21" },
      wholePeriodTotal: false,
    },
    measures: [{ key: "bi_figures.measures.margin", label: "margin", name: "margin", format: "money" }],
    totals: { margin: 1240000 },
    figureValues: {},
    groups: [],
    other: null,
    groupCount: 0,
    rows: [],
    rowCount: 0,
    warnings: [],
    notes: [],
    currency: "EUR",
    pageLink: null,
    asOf: "2026-12-21T10:00:00.000Z",
    ...overrides,
  };
}

describe("FigureReadings", () => {
  it("renders nothing without results", () => {
    const { container } = render(<FigureReadings results={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders one reading per result with its figure id", () => {
    render(
      <FigureReadings
        results={[
          makeResult(),
          makeResult({
            resultId: "r2",
            figureId: "client_profitability",
            reading: {
              ...makeResult().reading,
              figure: { key: "bi_figures.figures.client_profitability", label: "Client profitability" },
            },
          }),
        ]}
      />,
    );
    const readings = screen.getAllByTestId("figure-reading");
    expect(readings).toHaveLength(2);
    expect(readings[0]).toHaveAttribute("data-figure-id", "job_profitability");
    expect(readings[1]).toHaveAttribute("data-figure-id", "client_profitability");
  });

  it("labels from translation keys, the stored English label when a key is missing", () => {
    render(
      <FigureReadings
        results={[
          makeResult(),
          makeResult({
            resultId: "r2",
            figureId: "client_profitability",
            reading: {
              ...makeResult().reading,
              figure: { key: "bi_figures.figures.client_profitability", label: "Client profitability" },
            },
          }),
        ]}
      />,
    );
    const [first, second] = screen.getAllByTestId("figure-reading");
    expect(first).toHaveTextContent("Ho letto la domanda così");
    expect(first).toHaveTextContent("Redditività commesse");
    expect(first).toHaveTextContent("Margine");
    expect(first).toHaveTextContent("ordini");
    expect(second).toHaveTextContent("Client profitability");
  });

  it("shows id filters by name and enum filters by their value's label key", () => {
    render(<FigureReadings results={[makeResult()]} />);
    const reading = screen.getByTestId("figure-reading");
    expect(reading).toHaveTextContent("Cliente PRF Cliente Alfa");
    expect(reading).toHaveTextContent("solo noleggi");
    expect(reading).not.toHaveTextContent("rental only");
  });

  it("shows no period for a count, whose reading has none", () => {
    render(
      <FigureReadings
        results={[makeResult({ kind: "count", reading: { ...makeResult().reading, period: { from: "", to: "" } } })]}
      />,
    );
    expect(screen.getByTestId("figure-reading")).not.toHaveTextContent("–");
  });

  it("names the bound record", () => {
    render(
      <FigureReadings
        results={[
          makeResult({
            reading: { ...makeResult().reading, bound: { type: "projects", id: "p1", name: "Villa Rossi" } },
          }),
        ]}
      />,
    );
    expect(screen.getByTestId("figure-reading")).toHaveTextContent("limitato a Villa Rossi");
  });

  it("names the bound record's type before its name, in English when the key is missing (spec C19)", () => {
    const bound = (type: string, key: string, label: string) =>
      makeResult({
        reading: {
          ...makeResult().reading,
          bound: { type, id: "b1", name: "Villa Rossi", typeLabel: { key, label } },
        },
      });
    const { unmount } = render(
      <FigureReadings results={[bound("projects", "bi_figures.bound_types.projects", "project")]} />,
    );
    expect(screen.getByTestId("figure-reading")).toHaveTextContent("limitato a progetto Villa Rossi");
    unmount();
    render(<FigureReadings results={[bound("work-orders", "bi_figures.bound_types.work-orders", "work order")]} />);
    expect(screen.getByTestId("figure-reading")).toHaveTextContent("limitato a work order Villa Rossi");
  });

  it("shows each warning with its count", () => {
    render(
      <FigureReadings
        results={[
          makeResult({
            warnings: [
              { key: "bi_figures.warnings.costs_incomplete", label: "costs not recorded yet", count: 2 },
              { key: "bi_figures.warnings.unknown", label: "rate missing", count: 1 },
            ],
          }),
        ]}
      />,
    );
    const warnings = within(screen.getByTestId("figure-reading")).getAllByTestId("figure-warning");
    expect(warnings).toHaveLength(2);
    expect(warnings[0]).toHaveTextContent("Costi non ancora registrati");
    expect(warnings[0]).toHaveTextContent("2");
    expect(warnings[1]).toHaveTextContent("rate missing");
  });

  it("shows no warning when the result has none", () => {
    render(<FigureReadings results={[makeResult()]} />);
    expect(screen.queryByTestId("figure-warning")).not.toBeInTheDocument();
  });

  it("shows the period through the package date formatter, each end as a local calendar date (audit W-F2)", () => {
    render(<FigureReadings results={[makeResult()]} />);
    const from = formatDateStyle({ date: new Date(2026, 0, 1), style: "dateMedium", locale: "it" });
    const to = formatDateStyle({ date: new Date(2026, 11, 21), style: "dateMedium", locale: "it" });
    expect(screen.getByTestId("figure-reading")).toHaveTextContent(`${from} – ${to}`);
  });

  it("fills a label's params into its translation, and keeps the stored English label when the key is missing", () => {
    render(
      <FigureReadings
        results={[
          makeResult({
            kind: "count",
            figureId: "count_records",
            reading: {
              ...makeResult().reading,
              figure: {
                key: "bi_figures.figures.count_records",
                label: "Count of invoices",
                params: { type: "invoices" },
              },
              measures: [{ key: "bi_figures.count_records.sum", label: "Sum of total", params: { field: "total" } }],
              period: { from: "", to: "" },
            },
          }),
        ]}
      />,
    );
    const reading = screen.getByTestId("figure-reading");
    expect(reading).toHaveTextContent("Somma di total");
    expect(reading).toHaveTextContent("Count of invoices");
  });
});
