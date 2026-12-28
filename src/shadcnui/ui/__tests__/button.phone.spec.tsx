import { render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { PasswordInput } from "../../../components/forms/PasswordInput";
import { Button } from "../button";
import { InputGroupButton } from "../input-group";

function classesOf(ui: ReactElement): string[] {
  render(ui);
  return screen.getByRole("button").className.split(/\s+/);
}

const has44px = (classes: string[]) => classes.some((name) => name.includes("44px"));

describe("Button on phones", () => {
  describe.each(["default", "outline", "secondary", "ghost", "destructive"] as const)("variant %s", (variant) => {
    it.each(["default", "sm", "lg"] as const)(
      "size %s is at least 44px, even when the caller sets a height",
      (size) => {
        const classes = classesOf(
          <Button variant={variant} size={size} className="h-7">
            Save
          </Button>,
        );
        expect(classes).toEqual(expect.arrayContaining(["h-7", "max-md:min-h-[44px]", "max-md:min-w-[44px]"]));
      },
    );

    it.each(["icon", "icon-sm", "icon-lg"] as const)(
      "size %s is 44px square, even when the caller sets one",
      (size) => {
        const classes = classesOf(
          <Button variant={variant} size={size} className="h-7 w-7">
            X
          </Button>,
        );
        expect(classes).toEqual(expect.arrayContaining(["h-7", "w-7", "max-md:h-[44px]", "max-md:w-[44px]"]));
      },
    );

    it.each(["xs", "icon-xs"] as const)("size %s keeps its size", (size) => {
      const classes = classesOf(
        <Button variant={variant} size={size}>
          X
        </Button>,
      );
      expect(has44px(classes)).toBe(false);
    });
  });

  it.each(["default", "sm", "lg"] as const)("size %s is at least 44px without a className", (size) => {
    const classes = classesOf(<Button size={size}>Save</Button>);
    expect(classes).toEqual(expect.arrayContaining(["max-md:min-h-[44px]", "max-md:min-w-[44px]"]));
    expect(classes).not.toContain("max-md:h-9");
  });

  it.each(["icon", "icon-sm", "icon-lg"] as const)("size %s is 44px square without a className", (size) => {
    const classes = classesOf(<Button size={size}>X</Button>);
    expect(classes).toEqual(expect.arrayContaining(["max-md:h-[44px]", "max-md:w-[44px]"]));
  });

  it("lets a caller replace the width of an icon button", () => {
    const classes = classesOf(
      <Button size="icon" className="max-md:w-full">
        X
      </Button>,
    );
    expect(classes).toEqual(expect.arrayContaining(["max-md:h-[44px]", "max-md:w-full"]));
    expect(classes).not.toContain("max-md:w-[44px]");
  });

  it.each(["default", "xs", "sm", "lg", "icon", "icon-xs", "icon-sm", "icon-lg"] as const)(
    "a link of size %s keeps its size",
    (size) => {
      const classes = classesOf(
        <Button variant="link" size={size}>
          Open
        </Button>,
      );
      expect(has44px(classes)).toBe(false);
      expect(classes.includes("max-md:h-9")).toBe(size === "default");
    },
  );
});

describe("buttons inside an input on phones", () => {
  it.each(["xs", "sm", "icon-xs", "icon-sm"] as const)("InputGroupButton of size %s keeps its size", (size) => {
    const classes = classesOf(<InputGroupButton size={size}>X</InputGroupButton>);
    expect(classes).toEqual(expect.arrayContaining(["max-md:h-9", "max-md:min-h-0", "max-md:min-w-0"]));
    expect(has44px(classes)).toBe(false);
  });

  it("the show-password button stays the height of its field", () => {
    const classes = classesOf(<PasswordInput value="secret" onChange={() => {}} />);
    expect(classes).toEqual(expect.arrayContaining(["h-full", "max-md:min-h-0", "max-md:min-w-0"]));
    expect(has44px(classes)).toBe(false);
  });
});
