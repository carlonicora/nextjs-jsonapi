import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InvoicesContainer } from "../InvoicesContainer";

vi.mock("../../../data/stripe-invoice.service", () => ({
  StripeInvoiceService: { listInvoices: vi.fn().mockResolvedValue([]) },
}));

describe("InvoicesContainer", () => {
  it("InvoicesContainer's status filter stays a grey box", async () => {
    render(<InvoicesContainer />);
    await screen.findByText("billing.ui.invoices.empty_title");

    expect(screen.getByRole("tablist")).toHaveAttribute("data-variant", "segmented");
  });
});
