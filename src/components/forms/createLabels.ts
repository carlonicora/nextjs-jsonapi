import type { useTranslations } from "next-intl";

/**
 * The title and the description of a form that creates a record.
 *
 * The generic texts only know the name of the type. That is not enough in a language where
 * "new" agrees with the gender of the noun ("Nuovo ordine", "Nuova fattura"), so an app can
 * write the texts of one type under `common.edit.create.types.<module name>`, as `title` and
 * `description`. Each one is optional: without it, the generic text is used.
 */
export function createLabels(
  t: ReturnType<typeof useTranslations>,
  { type, module }: { type: string; module?: { name: string } },
): { title: string; description: string } {
  const label = (part: "title" | "description"): string => {
    const key = `common.edit.create.types.${module?.name}.${part}`;
    if (module && typeof t.has === "function" && t.has(key as never)) return t(key as never);
    return part === "title" ? t("common.edit.create.title", { type }) : t("common.edit.create.description", { type });
  };

  return { title: label("title"), description: label("description") };
}
