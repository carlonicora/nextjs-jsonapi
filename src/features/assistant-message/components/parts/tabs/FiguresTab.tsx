"use client";

import { Fragment, useCallback, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ModuleRegistry } from "../../../../../core/registry/ModuleRegistry";
import { usePageUrlGenerator } from "../../../../../hooks";
import { Action } from "../../../../../permissions";
import { MicroLabel } from "../../../../../components/typography/MicroLabel";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../../shadcnui/ui/table";
import { Link } from "../../../../../shadcnui/custom/link";
import { useDateFormatter } from "../../../../../contexts/DateLocaleContext";
import { useCurrentUserContext } from "../../../../user/contexts/CurrentUserContext";
import {
  formatFigureValue,
  parseFigureDate,
  type FigureFormat,
  type FigureLabel,
  type FigureResult,
  type FigureResultMeasure,
} from "../../../data/figureResult";
import { useFigureLabel, useFigureReadingLine } from "../FigureReadings";

interface Props {
  results: FigureResult[];
}

const NUMERIC = "text-xs tabular-nums text-end";

/**
 * Figures tab of the sources panel (spec §4.3): per result its totals,
 * figure-level values, groups (with "first N of M" when capped), the rows
 * behind a figure, "as of", the row cap and the page link; a count result also
 * shows its reading. Numbers are formatted here from the stored raw values in
 * the reader's language (spec C11).
 */
export function FiguresTab({ results }: Props) {
  const t = useTranslations();
  const locale = useLocale();
  const label = useFigureLabel();
  const readingLine = useFigureReadingLine();
  const dates = useDateFormatter();
  const generate = usePageUrlGenerator();
  const { hasPermissionToModule } = useCurrentUserContext();

  // A row links to its record's page only when the reader holds read on that
  // record's module (spec C16). The module is resolved from the row's JSON:API
  // type as ReferencesTab resolves a reference's module; no type, no module or
  // no page means plain text.
  const recordHref = useCallback(
    (type: string | undefined, id: string | undefined): string | null => {
      if (!type || !id) return null;
      let module;
      try {
        module = ModuleRegistry.findByName(type);
      } catch {
        return null;
      }
      if (!module.pageUrl) return null;
      if (!hasPermissionToModule({ module, action: Action.Read })) return null;
      return generate({ page: module, id });
    },
    [generate, hasPermissionToModule],
  );

  if (results.length === 0) return null;

  return (
    <div className="flex flex-col divide-y">
      {results.map((result) => {
        const figureName = label(result.reading.figure);
        const format = (value: number | null | undefined, measureFormat: FigureFormat, currency = result.currency) =>
          formatFigureValue(value, measureFormat, currency, locale, dates.locale);
        const measureCells = (values: Record<string, number | null>, currency?: string) =>
          result.measures.map((measure) => (
            <TableCell key={measure.name} className={NUMERIC}>
              {format(values[measure.name], measure.format, currency)}
            </TableCell>
          ));
        const nameCell = (text: string, href: string | null): ReactNode =>
          href ? (
            <Link href={href} target="_blank" rel="noopener noreferrer" data-testid="figure-row-link">
              {text}
            </Link>
          ) : (
            text
          );

        const figureValueEntries = Object.entries(result.figureValues);
        const totalsRows: Array<{
          key: string;
          label: string;
          values: Record<string, number | null>;
          currency?: string;
        }> =
          result.currencies && Object.keys(result.currencies).length > 0
            ? Object.entries(result.currencies).map(([currency, values]) => ({
                key: currency,
                label: `${t("features.assistant.message.figures.total")} · ${currency}`,
                values,
                currency,
              }))
            : result.totals
              ? [{ key: "total", label: t("features.assistant.message.figures.total"), values: result.totals }]
              : [];
        const splitColumns = rowSplitColumns(result);
        const splitCell = (name: string, key: string | null | undefined): string => {
          if (name === MONTH_SPLIT && key) {
            const month = parseFigureDate(`${key}-01`);
            if (month) return dates.format(month, "monthYear");
          }
          const group = result.groups.find((candidate) => candidate.dims[name] === (key ?? NONE_KEY));
          return group?.labels[name] ?? key ?? "—";
        };
        const hasTotalsTable = result.groups.length > 0 || !!result.other || totalsRows.length > 0;

        return (
          <section key={result.resultId} data-testid="figure-result" className="flex flex-col gap-2 py-3 first:pt-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <MicroLabel>{figureName}</MicroLabel>
              <span data-testid="figure-as-of" className="text-muted-foreground text-xs">
                {t("features.assistant.message.figures.as_of", {
                  date: dates.format(result.asOf, "dateTimeMedium") || result.asOf,
                })}
              </span>
            </div>

            {result.kind === "count" && (
              <p data-testid="figure-tab-reading" className="text-muted-foreground text-xs/relaxed">
                <span className="text-foreground font-medium">{t("features.assistant.message.figures.reading")}:</span>{" "}
                {readingLine(result)}
              </p>
            )}

            {result.notes.map((note) => (
              <p key={note.key} className="text-muted-foreground text-xs/relaxed">
                {label(note)}
              </p>
            ))}

            {figureValueEntries.length > 0 && (
              <dl data-testid="figure-values" className="flex flex-wrap gap-x-6 gap-y-1">
                {figureValueEntries.map(([name, value]) => {
                  const measure =
                    result.figureValueMeasures?.find((m) => m.name === name) ??
                    result.measures.find((m) => m.name === name);
                  return (
                    <div key={name} className="flex flex-col">
                      <dt className="text-muted-foreground text-xs">{measure ? label(measure) : name}</dt>
                      <dd className="text-sm tabular-nums">{format(value, figureValueFormat(name, measure))}</dd>
                    </div>
                  );
                })}
              </dl>
            )}

            {hasTotalsTable && (
              <Table data-testid="figure-totals-table">
                <TableHeader>
                  <TableRow>
                    <TableHead>{result.reading.splits.map((s) => label(s)).join(" · ")}</TableHead>
                    {result.measures.map((measure) => (
                      <TableHead key={measure.name} className="text-end">
                        {label(measure)}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.groups.map((group, index) => (
                    <TableRow key={`${Object.values(group.dims).join("|")}-${index}`}>
                      <TableCell>
                        {nameCell(
                          Object.values(group.labels).join(" · "),
                          recordHref(group.recordType, group.recordId),
                        )}
                      </TableCell>
                      {measureCells(group.values)}
                    </TableRow>
                  ))}
                  {result.other && (
                    <TableRow>
                      <TableCell className="text-muted-foreground">
                        {t("features.assistant.message.figures.other")}
                      </TableCell>
                      {measureCells(result.other.values)}
                    </TableRow>
                  )}
                </TableBody>
                {totalsRows.length > 0 && (
                  <TableFooter>
                    {totalsRows.map((row) => (
                      <TableRow key={row.key}>
                        <TableCell>{row.label}</TableCell>
                        {measureCells(row.values, row.currency)}
                      </TableRow>
                    ))}
                  </TableFooter>
                )}
              </Table>
            )}
            {!result.other && result.groupCount > result.groups.length && (
              <p data-testid="figure-groups-capped" className="text-muted-foreground text-xs">
                {t("features.assistant.message.figures.capped", {
                  shown: result.groups.length,
                  total: result.groupCount,
                })}
              </p>
            )}

            {result.kind === "figure" && result.rows.length > 0 && (
              <Fragment>
                <Table data-testid="figure-rows-table">
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("features.assistant.message.sources.source")}</TableHead>
                      {splitColumns.map((column) => (
                        <TableHead key={column.name}>{column.label ? label(column.label) : column.name}</TableHead>
                      ))}
                      {result.measures.map((measure) => (
                        <TableHead key={measure.name} className="text-end">
                          {label(measure)}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.rows.map((row, index) => (
                      <TableRow key={`${row.type}/${row.id}/${index}`}>
                        <TableCell>{nameCell(row.name, recordHref(row.type, row.id))}</TableCell>
                        {splitColumns.map((column) => (
                          <TableCell key={column.name}>{splitCell(column.name, row.dims[column.name])}</TableCell>
                        ))}
                        {measureCells(row.values)}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {result.rowCount > result.rows.length && (
                  <p className="text-muted-foreground text-xs">
                    {t("features.assistant.message.figures.capped", {
                      shown: result.rows.length,
                      total: result.rowCount,
                    })}
                  </p>
                )}
              </Fragment>
            )}

            {result.pageLink && (
              <Link href={result.pageLink} data-testid="figure-page-link" className="self-start text-xs">
                {t("features.assistant.message.figures.open_in", {
                  page: result.page ? label(result.page) : figureName,
                })}
              </Link>
            )}
          </section>
        );
      })}
    </div>
  );
}

/** The engine's month split name and the group key of rows with no value for a split. */
const MONTH_SPLIT = "month";
const NONE_KEY = "none";

/**
 * The splits a result's rows can be told apart by (spec §4.3): every split
 * the stored groups are keyed by that the rows also carry in their `dims`
 * (the record split and a built-in split key groups by the row itself, so
 * they add no column). A stored reading split carries only its label, so a
 * column's header is the reading split whose key names that split
 * (`….<split>`), else the only reading split, else the raw split name.
 */
function rowSplitColumns(result: FigureResult): Array<{ name: string; label?: FigureLabel }> {
  const names: string[] = [];
  for (const group of result.groups) {
    for (const name of Object.keys(group.dims)) {
      if (names.includes(name)) continue;
      if (result.rows.some((row) => name in row.dims)) names.push(name);
    }
  }
  const splits = result.reading.splits;
  return names.map((name) => ({
    name,
    label: splits.find((split) => split.key.endsWith(`.${name}`)) ?? (splits.length === 1 ? splits[0] : undefined),
  }));
}

/**
 * A figure-level value takes its format from `figureValueMeasures` (or a
 * measure of the same name); an older result with neither reads its unit from
 * the name.
 */
function figureValueFormat(name: string, measure: FigureResultMeasure | undefined): FigureFormat {
  if (measure) return measure.format;
  return name.endsWith("_pct") ? "percent" : "number";
}
