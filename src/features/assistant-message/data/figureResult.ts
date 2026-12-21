import { formatDateStyle } from "../../../utils/date-formatter";

/**
 * Client mirror of the API's stored `FigureResult` (nestjs-neo4jsonapi
 * `agents/figures/interfaces/figure.interface.ts`). The API writes the list as
 * one JSON string in the assistant message's `figureResults` attribute; the
 * web reads it and renders readings, warnings and the Figures tab from it.
 */

/** "date" and "datetime" values are epoch milliseconds (a count's min/max on a date field). */
export type FigureFormat = "money" | "percent" | "days" | "hours" | "count" | "number" | "date" | "datetime";

/** A translation key plus the English label stored with it (used when the key is missing). */
export interface FigureLabel {
  key: string;
  label: string;
  /** Values for the translation's placeholders (e.g. `{ field: "total" }`); `label` is already filled in. */
  params?: Record<string, string>;
}

export interface FigureBound {
  type: string;
  id: string;
  name: string;
  /** Label of the bound record's type (`bi_figures.bound_types.<type>`), e.g. "project" (spec C19). */
  typeLabel?: FigureLabel;
}

export interface FigureReadingFilter extends FigureLabel {
  /** Resolved display name of the filter value (record name, or the enum value's English label). */
  value: string;
  /** Translation key of an enum value's label, when the API stores it. */
  valueKey?: string;
}

export interface FigureReading {
  figure: FigureLabel;
  measures: FigureLabel[];
  level?: FigureLabel;
  filters: FigureReadingFilter[];
  splits: FigureLabel[];
  period: { from: string; to: string };
  bound?: FigureBound;
  wholePeriodTotal: boolean;
}

export interface FigureGroup {
  dims: Record<string, string>;
  labels: Record<string, string>;
  values: Record<string, number | null>;
  recordType?: string;
  recordId?: string;
}

export interface FigureResultMeasure extends FigureLabel {
  name: string;
  format: FigureFormat;
  restrictedTo?: string;
}

export interface FigureWarningCount extends FigureLabel {
  count: number;
  /** Module id: the API drops the warning with the restricted measures (spec C10, C14). */
  restrictedTo?: string;
}

export interface FigureResultRow {
  id: string;
  type: string;
  name: string;
  dims: Record<string, string | null>;
  values: Record<string, number | null>;
}

export interface FigureResult {
  resultId: string;
  kind: "figure" | "count";
  figureId: string;
  moduleIds: string[];
  reading: FigureReading;
  measures: FigureResultMeasure[];
  totals: Record<string, number | null> | null;
  figureValues: Record<string, number | null>;
  groups: FigureGroup[];
  other: FigureGroup | null;
  groupCount: number;
  rows: FigureResultRow[];
  rowCount: number;
  /** "14 orders": the records the figure read, for the Sources tab count (spec §6). */
  rowsLabel?: FigureLabel;
  warnings: FigureWarningCount[];
  notes: FigureLabel[];
  currency: string;
  currencies?: Record<string, Record<string, number | null>>;
  pageLink: string | null;
  /** The BI page `pageLink` opens, for "Open in <page>" (spec C17, §6). */
  page?: FigureLabel;
  /** Label and format of each figure-level value (spec C6), e.g. Quote to cash `win_rate_pct`. */
  figureValueMeasures?: FigureResultMeasure[];
  asOf: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFigureResult(value: unknown): value is FigureResult {
  if (!isRecord(value)) return false;
  return (
    typeof value.resultId === "string" &&
    typeof value.figureId === "string" &&
    isRecord(value.reading) &&
    Array.isArray(value.measures)
  );
}

/**
 * Reads the stored `figureResults` attribute. Missing, malformed or
 * non-list JSON gives an empty list, so an older message (no field) renders
 * as before. Optional lists inside a result default to empty.
 */
export function parseFigureResults(json?: string | null): FigureResult[] {
  if (typeof json !== "string" || json.trim() === "") return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(isFigureResult).map((result) => ({
    ...result,
    reading: {
      ...result.reading,
      measures: result.reading.measures ?? [],
      filters: result.reading.filters ?? [],
      splits: result.reading.splits ?? [],
    },
    figureValues: result.figureValues ?? {},
    groups: result.groups ?? [],
    other: result.other ?? null,
    rows: result.rows ?? [],
    rowCount: result.rowCount ?? result.rows?.length ?? 0,
    warnings: result.warnings ?? [],
    notes: result.notes ?? [],
    moduleIds: result.moduleIds ?? [],
    pageLink: result.pageLink ?? null,
  }));
}

/**
 * Formats a stored raw value in the reader's locale (spec C11). Money is
 * stored in integer cents of `currency`; percentages and days show one
 * decimal; a missing value shows a dash. "date" and "datetime" values (epoch
 * milliseconds) go through the package date formatter in `dateLocale` (the
 * `useDateFormatter()` locale), which defaults to `locale`.
 */
export function formatFigureValue(
  value: number | null | undefined,
  format: FigureFormat,
  currency: string,
  locale: string,
  dateLocale: string = locale,
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  switch (format) {
    case "money":
      return new Intl.NumberFormat(locale, { style: "currency", currency }).format(value / 100);
    case "percent":
      return new Intl.NumberFormat(locale, {
        style: "percent",
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(value / 100);
    case "days":
      return new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value);
    case "count":
      return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value);
    case "hours":
      return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value);
    case "number":
      return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value);
    case "date":
      // A calendar date stored as UTC midnight: format in UTC so it never shifts a day.
      return formatDateStyle({ date: new Date(value), style: "dateMedium", locale: dateLocale, timeZone: "UTC" });
    case "datetime":
      return formatDateStyle({ date: new Date(value), style: "dateTimeMedium", locale: dateLocale });
    default: {
      const unhandled: never = format;
      throw new Error(`Unknown figure format: ${String(unhandled)}`);
    }
  }
}

/** A stored `YYYY-MM-DD` as a local calendar date (no UTC shift); undefined when it does not parse. */
export function parseFigureDate(date: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
  if (!match) return undefined;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}
