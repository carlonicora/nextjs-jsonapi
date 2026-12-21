import { describe, expect, it } from "vitest";
import { AssistantMessage } from "../AssistantMessage";
import { formatDateStyle } from "../../../../utils/date-formatter";
import { formatFigureValue, parseFigureDate, parseFigureResults, type FigureFormat } from "../figureResult";

const result = {
  resultId: "r1",
  kind: "figure",
  figureId: "job_profitability",
  moduleIds: ["p"],
  reading: {
    figure: { key: "bi_figures.figures.job_profitability", label: "Job profitability" },
    measures: [],
    filters: [],
    splits: [],
    period: { from: "2026-01-01", to: "2026-12-21" },
    wholePeriodTotal: false,
  },
  measures: [{ key: "k", label: "Margin", name: "margin", format: "money" }],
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
};

describe("parseFigureResults", () => {
  it("returns [] for missing JSON", () => {
    expect(parseFigureResults(undefined)).toEqual([]);
    expect(parseFigureResults("")).toEqual([]);
  });

  it("returns [] for malformed JSON or a non-list", () => {
    expect(parseFigureResults("{not json")).toEqual([]);
    expect(parseFigureResults(JSON.stringify({ resultId: "r1" }))).toEqual([]);
  });

  it("keeps the page and the figure-level value measures the API stores (contract round 1)", () => {
    const page = { key: "bi_figures.pages.quote_to_cash", label: "Quote to cash" };
    const figureValueMeasures = [
      { key: "bi_figures.measures.win_rate_pct", label: "win rate", name: "win_rate_pct", format: "percent" },
    ];
    const [parsed] = parseFigureResults(JSON.stringify([{ ...result, page, figureValueMeasures }]));
    expect(parsed.page).toEqual(page);
    expect(parsed.figureValueMeasures).toEqual(figureValueMeasures);
  });

  it("drops entries that are not results and keeps the rest", () => {
    const parsed = parseFigureResults(JSON.stringify([result, { foo: 1 }, null]));
    expect(parsed).toHaveLength(1);
    expect(parsed[0].figureId).toBe("job_profitability");
    expect(parsed[0].totals).toEqual({ margin: 1240000 });
  });
});

describe("AssistantMessage.figureResults", () => {
  it("defaults to [] when the attribute is absent", () => {
    const msg = new AssistantMessage();
    expect(msg.figureResults).toEqual([]);
    msg.rehydrate({
      jsonApi: { type: "assistant-messages", id: "m1", attributes: { role: "assistant", content: "x", position: 1 } },
      included: [],
    } as any);
    expect(msg.figureResults).toEqual([]);
  });

  it("rehydrates the stored JSON string", () => {
    const msg = new AssistantMessage();
    msg.rehydrate({
      jsonApi: {
        type: "assistant-messages",
        id: "m1",
        attributes: { role: "assistant", content: "x", position: 1, figureResults: JSON.stringify([result]) },
      },
      included: [],
    } as any);
    expect(msg.figureResults).toHaveLength(1);
    expect(msg.figureResults[0].resultId).toBe("r1");
  });
});

describe("formatFigureValue", () => {
  it("formats money from cents in the reader's locale and currency", () => {
    expect(formatFigureValue(123456, "money", "EUR", "it")).toBe(
      new Intl.NumberFormat("it", { style: "currency", currency: "EUR" }).format(1234.56),
    );
  });

  it("formats percentages and days to one decimal, null as a dash", () => {
    expect(formatFigureValue(18.24, "percent", "EUR", "en")).toBe("18.2%");
    expect(formatFigureValue(12.36, "days", "EUR", "it")).toBe("12,4");
    expect(formatFigureValue(null, "money", "EUR", "en")).toBe("—");
  });

  it("formats a date value (epoch milliseconds) as a calendar date", () => {
    expect(formatFigureValue(Date.parse("2026-03-02"), "date", "", "en")).toBe("Mar 2, 2026");
  });

  it("formats a datetime value through the package date formatter in the date locale", () => {
    const at = Date.parse("2026-03-02T14:30:00Z");
    expect(formatFigureValue(at, "datetime", "", "en", "it")).toBe(
      formatDateStyle({ date: new Date(at), style: "dateTimeMedium", locale: "it" }),
    );
  });

  it("formats hours and plain numbers to one decimal and counts to none", () => {
    expect(formatFigureValue(12.36, "hours", "EUR", "en")).toBe("12.4");
    expect(formatFigureValue(1234.56, "number", "EUR", "en")).toBe("1,234.6");
    expect(formatFigureValue(1234.56, "count", "EUR", "en")).toBe("1,235");
  });

  it("refuses a format it does not know instead of folding it into another (audit W-F5)", () => {
    expect(() => formatFigureValue(1, "weird" as FigureFormat, "EUR", "en")).toThrow("Unknown figure format: weird");
  });
});

describe("parseFigureDate", () => {
  it("reads YYYY-MM-DD as a local calendar date (no UTC shift)", () => {
    const parsed = parseFigureDate("2026-01-01");
    expect(parsed?.getFullYear()).toBe(2026);
    expect(parsed?.getMonth()).toBe(0);
    expect(parsed?.getDate()).toBe(1);
  });

  it("gives undefined for a value that is not a date", () => {
    expect(parseFigureDate("")).toBeUndefined();
    expect(parseFigureDate("soon")).toBeUndefined();
  });
});
