import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { IntervalToggle } from "../IntervalToggle";

describe("IntervalToggle", () => {
  it("IntervalToggle is a choice, so it stays a grey box", () => {
    render(<IntervalToggle value="month" onChange={vi.fn()} hasMonthly hasYearly />);

    expect(screen.getByRole("tablist")).toHaveAttribute("data-variant", "segmented");
  });
});
