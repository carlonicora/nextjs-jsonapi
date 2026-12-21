"use client";

import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle } from "lucide-react";
import { useDateFormatter } from "../../../../contexts/DateLocaleContext";
import { parseFigureDate, type FigureLabel, type FigureResult } from "../../data/figureResult";

type LabelLike = FigureLabel | { key?: string; label: string; params?: Record<string, string> };

/**
 * Turns a stored label into UI copy: the translation key the figure
 * definition named, filled with the label's `params`, or the English label
 * stored with the result when the key is missing (a figure renamed or removed
 * by a later release, spec C15).
 */
export function useFigureLabel(): (label: LabelLike) => string {
  const t = useTranslations();

  return useCallback(
    (label) => {
      const key = label.key;
      if (!key) return label.label;
      // `t.has` is the only non-throwing probe (see useEntityLabel).
      if (typeof t.has === "function" && !t.has(key as never)) return label.label;
      try {
        return (t as unknown as (k: string, values?: Record<string, string>) => string)(key, label.params);
      } catch {
        return label.label;
      }
    },
    [t],
  );
}

/**
 * The one-line "I read this as" text of a stored result (spec C15, §4.3):
 * figure, measures, level, filters, splits, period and the bound record.
 * Shared by the readings above the answer and the Figures tab.
 */
export function useFigureReadingLine(): (result: FigureResult) => string {
  const t = useTranslations();
  const label = useFigureLabel();
  const dates = useDateFormatter();

  return useCallback(
    (result) => {
      const { reading } = result;
      const parts: string[] = [label(reading.figure)];
      if (reading.measures.length > 0) parts.push(reading.measures.map((m) => label(m)).join(", "));
      if (reading.level) parts.push(label(reading.level));
      for (const filter of reading.filters) {
        parts.push(
          filter.valueKey ? label({ key: filter.valueKey, label: filter.value }) : `${label(filter)} ${filter.value}`,
        );
      }
      for (const split of reading.splits) parts.push(label(split));
      // A count has no period: its reading stores empty dates.
      if (reading.period.from && reading.period.to) {
        const day = (value: string) => {
          const parsed = parseFigureDate(value);
          return parsed ? dates.format(parsed, "dateMedium") : value;
        };
        parts.push(`${day(reading.period.from)} – ${day(reading.period.to)}`);
      }
      if (reading.bound) {
        // "limited to project Villa Rossi" (spec C19): the record's type, then its name.
        const { name, typeLabel } = reading.bound;
        parts.push(
          t("features.assistant.message.figures.limited_to", {
            name: typeLabel ? `${label(typeLabel)} ${name}` : name,
          }),
        );
      }
      return parts.join(" · ");
    },
    [t, label, dates],
  );
}

interface Props {
  results: FigureResult[];
}

/**
 * "I read this as" line and warnings of each figure or count result, shown
 * above the answer text (spec C15). Everything comes from the stored result;
 * nothing here is computed from the answer.
 */
export function FigureReadings({ results }: Props) {
  // The list reads the date locale, which may suspend on the session: a
  // message with no results never mounts it.
  if (results.length === 0) return null;
  return <FigureReadingList results={results} />;
}

function FigureReadingList({ results }: Props) {
  const t = useTranslations();
  const label = useFigureLabel();
  const readingLine = useFigureReadingLine();

  return (
    <div className="flex flex-col gap-1.5 ps-1">
      {results.map((result) => (
        <div
          key={result.resultId}
          data-testid="figure-reading"
          data-figure-id={result.figureId}
          className="flex flex-col gap-1"
        >
          <p className="text-muted-foreground text-xs/relaxed">
            <span className="text-foreground font-medium">{t("features.assistant.message.figures.reading")}:</span>{" "}
            {readingLine(result)}
          </p>
          {result.warnings.map((warning) => (
            <p
              key={warning.key}
              data-testid="figure-warning"
              className="text-warning flex items-start gap-1.5 text-xs/relaxed"
            >
              <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
              <span>
                {label(warning)}: <span className="tabular-nums">{warning.count}</span>
              </span>
            </p>
          ))}
        </div>
      ))}
    </div>
  );
}
