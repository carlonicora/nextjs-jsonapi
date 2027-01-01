import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "../input-group";

const HEIGHT = /^(max-md:)?h-/;

const heightsOf = (element: HTMLElement) => [...element.classList].filter((name) => HEIGHT.test(name)).sort();

describe("InputGroup on phones", () => {
  it("is as tall as the input inside it, on a desktop and on a phone", () => {
    render(
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>€</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Amount" />
      </InputGroup>,
    );
    const input = screen.getByRole("textbox");
    const group = input.closest<HTMLElement>("[data-slot=input-group]")!;
    expect(heightsOf(group)).toEqual(["h-7", "max-md:h-10"]);
    expect(heightsOf(group)).toEqual(heightsOf(input));
  });
});
