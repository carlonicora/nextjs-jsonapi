import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TitleProbe, actionBarButtons } from "../../../../contexts/__tests__/titleProbe";
import { TokenUsageReportService } from "../../data/TokenUsageReportService";
import { TokenUsageReportProvider } from "../TokenUsageReportContext";

vi.mock("../../data/TokenUsageReportService", () => ({
  TokenUsageReportService: {
    getSummary: vi.fn(async () => []),
    getTimeline: vi.fn(async () => []),
    getBreakdown: vi.fn(async () => []),
  },
}));

// The real filter bar brings the date pickers; only where it is drawn matters here.
vi.mock("../../components/TokenUsageReportFilterBar", () => ({
  TokenUsageReportFilterBar: () => <button type="button">filters</button>,
}));

describe("TokenUsageReportContext", () => {
  it("puts the filter bar in the row below the title", async () => {
    render(
      <TokenUsageReportProvider>
        <TitleProbe />
      </TokenUsageReportProvider>,
    );

    await waitFor(() => expect(TokenUsageReportService.getSummary).toHaveBeenCalled());
    expect(actionBarButtons()).toEqual(["filters"]);
    expect(screen.getByTestId("functions")).toBeEmptyDOMElement();
  });
});
