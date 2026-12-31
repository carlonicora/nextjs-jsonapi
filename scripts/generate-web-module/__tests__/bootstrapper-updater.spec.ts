import { describe, it, expect } from "vitest";
import { insertModuleEntry } from "../utils/bootstrapper-updater";

const ENTRY = "  Widget: WidgetModule(moduleFactory),";
const PERSON = "  Person: PersonModule(factory, { inclusions: { lists: { fields: [] } } }),";
const CLOSING = "} satisfies Record<string, ModuleWithPermissions>;";

const file = (...entries: string[]): string =>
  ["const before = { a: 1 };", "const allModules = {", ...entries, CLOSING, "", "const after = { b: 2 };", ""].join("\n");

describe("insertModuleEntry", () => {
  it("adds the entry after the last module and leaves nested objects unchanged", () => {
    const roll = "  Roll: RollModule(factory),";
    expect(insertModuleEntry(file(PERSON, roll), ENTRY)).toBe(file(PERSON, roll, ENTRY));
  });

  it("handles a last entry that spans lines and holds nested braces", () => {
    const person = ["  Person: PersonModule(factory, {", "    inclusions: {", "      lists: {},", "    },", "  }),"];
    expect(insertModuleEntry(file(...person), ENTRY)).toBe(file(...person, ENTRY));
  });

  it("puts a second insert after the first", () => {
    const second = "  Gadget: GadgetModule(moduleFactory),";
    expect(insertModuleEntry(insertModuleEntry(file(PERSON), ENTRY), second)).toBe(file(PERSON, ENTRY, second));
  });

  it.each([
    ["a double-quoted string", '  A: AModule(factory, { pageUrl: "/}\\"}" }),'],
    ["a single-quoted string", "  A: AModule(factory, { pageUrl: '/}' }),"],
    ["a template literal", "  A: AModule(factory, { pageUrl: `/}${`{${x}`}}` }),"],
    ["a line comment", "  // the CRM's } brace\n  A: AModule(factory),"],
    ["a block comment", "  /* } it's\n   } */\n  A: AModule(factory),"],
  ])("does not count a brace inside %s", (_name, entry) => {
    expect(insertModuleEntry(file(entry), ENTRY)).toBe(file(entry, ENTRY));
  });

  it("adds a comma to a previous entry that has none", () => {
    expect(insertModuleEntry(file("  A: AModule(factory)"), ENTRY)).toBe(file("  A: AModule(factory),", ENTRY));
  });

  it("adds the missing comma before a trailing comment", () => {
    expect(insertModuleEntry(file("  A: AModule(factory) // last"), ENTRY)).toBe(
      file("  A: AModule(factory), // last", ENTRY),
    );
  });

  it("adds no comma to an empty object", () => {
    expect(insertModuleEntry(file(), ENTRY)).toBe(file(ENTRY));
    expect(insertModuleEntry("const allModules = {};", ENTRY)).toBe(`const allModules = {\n${ENTRY}\n};`);
  });

  it("throws when allModules is missing", () => {
    expect(() => insertModuleEntry("const other = {};", ENTRY)).toThrow("allModules object not found");
  });

  it("throws when the matching brace is missing", () => {
    expect(() => insertModuleEntry("const allModules = {\n  A: AModule(factory, {}),\n", ENTRY)).toThrow(
      "allModules object not found",
    );
  });
});
