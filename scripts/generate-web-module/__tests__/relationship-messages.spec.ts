import { describe, it, expect } from "vitest";
import { makeFrontendData, makeRelationship } from "./fixtures";
import { mapFields } from "../transformers/field-mapper";
import { generateI18nKeys } from "../transformers/i18n-generator";
import { generateContentTemplate } from "../templates/components/content.template";
import { generateDeleterTemplate } from "../templates/components/deleter.template";
import { generateEditorTemplate } from "../templates/components/editor.template";
import { generateFieldsTemplate } from "../templates/data/fields.template";
import { generateInterfaceTemplate } from "../templates/data/interface.template";
import { generateModelTemplate } from "../templates/data/model.template";
import { generateTableHookTemplate } from "../templates/table-hook.template";

/** Every `features.widget.relationships.<key>` the generated code reads. */
function keysRead(code: string): string[] {
  return [...new Set([...code.matchAll(/features\.widget\.relationships\.(\w+)\./g)].map((m) => m[1]))];
}

describe("relationship message keys", () => {
  const relationships = [
    makeRelationship({ name: "User", alias: "ShotBy", showInTable: true }),
    makeRelationship({ name: "Account", showInTable: true }),
    makeRelationship({ name: "Tag", single: false, showInTable: true }),
    makeRelationship({ name: "Person", alias: "Guest", single: false, showInTable: true }),
  ];
  const data = makeFrontendData({ relationships, tableFieldNames: ["name"] });
  const written = Object.keys(generateI18nKeys(data.names, data.fields, relationships).relationships);

  it("writes the alias, else the entity name, in the singular", () => {
    expect(written).toEqual(["shotby", "account", "tag", "guest"]);
  });

  it.each([
    ["editor", generateEditorTemplate(data)],
    ["content", generateContentTemplate(data)],
    ["table", generateTableHookTemplate(data)],
  ])("the %s reads only keys that are written", (_name, code) => {
    const read = keysRead(code);
    expect(read).toContain("shotby");
    expect(read.filter((key) => !written.includes(key))).toEqual([]);
  });
});

describe("editor router", () => {
  it("imports useRouter from the file that exports it", () => {
    expect(generateEditorTemplate(makeFrontendData())).toContain('import { useRouter } from "@/i18n/navigation";');
  });
});

describe("editor fields", () => {
  const field = (name: string, type: string) => ({
    name,
    type,
    tsType: "any",
    zodSchema: "z.any()",
    formComponent: "FormInput" as const,
    nullable: true,
    isContentField: false,
  });

  it("uses the component that yields the type the schema expects", () => {
    const code = generateEditorTemplate(
      makeFrontendData({
        fields: [
          field("day", "date"),
          field("startsAt", "datetime"),
          field("published", "boolean"),
          field("price", "number"),
        ],
      }),
    );
    expect(code).toMatch(/<FormDate\s[^>]*id="day"/);
    expect(code).toMatch(/<FormDateTime\s[^>]*id="startsAt"/);
    expect(code).toMatch(/<FormCheckbox\s[^>]*id="published"/);
    expect(code).toMatch(/id="price"[\s\S]*?type="number"/);
  });

  it("imports exactly the Form components it renders", () => {
    for (const data of [
      makeFrontendData({ fields: [], extendsContent: true }),
      makeFrontendData({ fields: [field("day", "date"), field("published", "boolean")] }),
      makeFrontendData({
        fields: [],
        relationships: [makeRelationship({ fields: [field("position", "number")] as any })],
      }),
    ]) {
      const code = generateEditorTemplate(data);
      const rendered = [...new Set([...code.matchAll(/<(Form\w+)/g)].map((m) => m[1]))].sort();
      const block = code.match(/import \{([^}]*EditorSheet[^}]*)\}/)![1];
      expect(block.match(/Form\w+/g) ?? []).toEqual(rendered);
    }
  });
});

describe("model relationships", () => {
  it("quotes a wire key that is not a valid identifier", () => {
    const code = generateModelTemplate(
      makeFrontendData({ relationships: [makeRelationship({ alias: "ReviewedBy" }), makeRelationship()] }),
    );
    expect(code).toContain('response.data.relationships["reviewed-by"] = {');
    expect(code).toContain("response.data.relationships.account = {");
  });
});

describe("modules that extend Content", () => {
  it("take the base class and its types from the library", () => {
    const data = makeFrontendData({ fields: [], extendsContent: true });
    const code = generateModelTemplate(data) + generateInterfaceTemplate(data);
    expect(code).not.toContain("@/features/content/");
    expect(code).toMatch(/import \{[^}]*\bContent\b[^}]*\} from "@carlonicora\/nextjs-jsonapi\/core"/);
    expect(code).toMatch(/import \{ ContentInput, ContentInterface \} from "@carlonicora\/nextjs-jsonapi\/core"/);
  });

  it("list the inherited fields their table shows", () => {
    const data = makeFrontendData({ fields: [], extendsContent: true });
    const fields = generateFieldsTemplate(data);
    for (const [, name] of generateTableHookTemplate(data).matchAll(/\[WidgetFields\.(\w+)\]/g)) {
      expect(fields).toContain(`${name} = "${name}"`);
    }
  });

  it("read `content` only when the module declares it", () => {
    expect(generateContentTemplate(makeFrontendData({ fields: [], extendsContent: true }))).not.toContain(".content}");
  });
});

it("the delete dialog reads the entity name under the key the other files use", () => {
  const base = makeFrontendData();
  const data = makeFrontendData({
    names: { ...base.names, pluralKebab: "photo-sessions", pluralCamel: "photoSessions" },
  });
  expect(generateDeleterTemplate(data)).toContain("type={`photosessions`}");
  expect(generateEditorTemplate(data)).toContain("t(`entities.photosessions`");
});

describe("dates", () => {
  const fields = mapFields(
    [
      { name: "startsAt", type: "datetime", nullable: false },
      { name: "openedOn", type: "date", nullable: true },
    ],
    "widget",
  );
  const model = generateModelTemplate(makeFrontendData({ fields }));

  it("a datetime is a Date from the response to the form, so saving it back works", () => {
    expect(model).toMatch(/this\._startsAt = [^;]*new Date\(/);
    expect(generateEditorTemplate(makeFrontendData({ fields }))).toContain("startsAt: z.date()");
  });

  it("an empty optional date stays empty instead of becoming today", () => {
    expect(model).toContain("get openedOn(): Date | undefined");
    expect(model).toContain("return this._openedOn ?? undefined;");
    expect(generateInterfaceTemplate(makeFrontendData({ fields }))).toContain("get openedOn(): Date | undefined;");
  });
});
