import { describe, expect, it } from "vitest";
import { createLabels } from "../createLabels";

const translator = (messages: Record<string, string>) => {
  const t = (key: string, values?: { type?: string }) => messages[key] ?? `${key}:${values?.type}`;
  return Object.assign(t, { has: (key: string) => key in messages }) as any;
};

const TITLE = "common.edit.create.types.orders.title";
const DESCRIPTION = "common.edit.create.types.orders.description";

describe("createLabels", () => {
  it("uses the app's own texts for the type", () => {
    const t = translator({ [TITLE]: "Nuovo ordine", [DESCRIPTION]: "Crea ordine" });
    expect(createLabels(t, { type: "Ordine", module: { name: "orders" } })).toEqual({
      title: "Nuovo ordine",
      description: "Crea ordine",
    });
  });

  it("falls back to the generic text for each part the app did not write", () => {
    const t = translator({ [TITLE]: "Nuovo ordine" });
    expect(createLabels(t, { type: "Ordine", module: { name: "orders" } })).toEqual({
      title: "Nuovo ordine",
      description: "common.edit.create.description:Ordine",
    });
  });

  it("uses the generic texts without a module", () => {
    expect(createLabels(translator({}), { type: "Ordine" })).toEqual({
      title: "common.edit.create.title:Ordine",
      description: "common.edit.create.description:Ordine",
    });
  });
});
