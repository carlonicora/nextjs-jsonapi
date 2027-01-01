import { describe, it, expect } from "vitest";
import { makeFrontendData } from "./fixtures";
import { generateSelectorTemplate } from "../templates/components/selector.template";

describe("selector template — UserSelector-style UI", () => {
  it("uses the library PickerField + custom search Input (mirrors UserSelector)", () => {
    const out = generateSelectorTemplate(makeFrontendData());
    expect(out).toContain("<PickerField");
    expect(out).toContain("onClear={() => set");
    expect(out).toContain("SearchIcon");
    expect(out).toContain("RefreshCwIcon");
    expect(out).toContain("w-(--anchor-width)");
    expect(out).toContain("ui.search.placeholder");
    // custom <Input> search, not the cmdk CommandInput
    expect(out).toContain("<Input");
    expect(out).toContain("CommandList");
    expect(out).toContain("CommandItem");
  });

  it("leaves the look of the field to the library", () => {
    const out = generateSelectorTemplate(makeFrontendData());
    expect(out).not.toContain("bg-input/20");
    expect(out).not.toContain("CircleX");
    expect(out).not.toContain("PopoverTrigger");
  });

  it("loads with its own sort key, gives every option its own value and marks the form as changed", () => {
    const out = generateSelectorTemplate(makeFrontendData());
    expect(out).toMatch(/sortKey: "[a-z0-9-]+-selector"/);
    expect(out).toMatch(/<CommandItem[^>]*\bvalue=\{\w+\.id\}/);
    expect(out.match(/\{ shouldDirty: true \}/g)).toHaveLength(2);
  });

  it("uses start and end classes, so the picker mirrors in a right-to-left language", () => {
    const out = generateSelectorTemplate(makeFrontendData());
    expect(out).not.toMatch(/\b(?:left|right|pl|pr|ml|mr)-\d/);
  });

  it("drops the legacy Button-combobox styling", () => {
    const out = generateSelectorTemplate(makeFrontendData());
    expect(out).not.toContain('role="combobox"');
    expect(out).not.toContain("ChevronsUpDown");
    expect(out).not.toContain("CommandInput");
    expect(out).not.toContain("CommandEmpty");
    expect(out).not.toContain("CommandGroup");
    expect(out).not.toContain("w-(--radix-popover-trigger-width)");
  });
});
