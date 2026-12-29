import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { CurrencyInput } from "../CurrencyInput";

describe("CurrencyInput aria-label", () => {
  it("passes aria-label to its input with a currency symbol", () => {
    render(<CurrencyInput aria-label="Prezzo" valueCents={45000} onChange={vi.fn()} />);
    expect(screen.getByRole("textbox", { name: "Prezzo" })).toHaveValue("450.00");
  });

  it("passes aria-label to its input without a currency symbol", () => {
    render(<CurrencyInput aria-label="Prezzo" currencySymbol="" valueCents={45000} onChange={vi.fn()} />);
    expect(screen.getByRole("textbox", { name: "Prezzo" })).toHaveValue("450.00");
  });
});
