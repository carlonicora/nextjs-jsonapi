import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ModuleRegistry } from "../../../../../core/registry/ModuleRegistry";
import { MessageSourcesPanel } from "../MessageSourcesPanel";

// The tab body needs the user context; these tests are about the tab's count only.
vi.mock("../tabs/FiguresTab", () => ({ FiguresTab: () => null }));

const baseMessage: any = {
  id: "m1",
  role: "assistant",
  content: "x",
  references: [],
  citations: [],
  suggestedQuestions: [],
};

beforeAll(() => {
  // Register a stub Order module so reference filtering by `pageUrl` succeeds in tests.
  ModuleRegistry.register("Order" as any, { name: "orders", pageUrl: "/orders" } as any);
});

afterAll(() => {
  // No public unregister; safe to leave the stub since other suites do not collide on this name.
});

describe("MessageSourcesPanel", () => {
  it("renders nothing when message has no sources", () => {
    const { container } = render(
      <MessageSourcesPanel message={baseMessage} isLatestAssistant={false} onSelectFollowUp={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("renders the toggle when at least one source exists", () => {
    const msg = {
      ...baseMessage,
      references: [{ id: "r1", type: "orders", identifier: "ORD-001" }],
    };
    render(<MessageSourcesPanel message={msg} isLatestAssistant={false} onSelectFollowUp={vi.fn()} />);
    // Mocked next-intl returns the translation key verbatim,
    // so the toggle button name contains "sources.toggle".
    expect(screen.getByRole("button", { name: /sources\.toggle/i })).toBeInTheDocument();
  });

  it("hides references whose module has no pageUrl (middle entities)", () => {
    ModuleRegistry.register("BomItem" as any, { name: "bom-items" } as any);
    const msg = {
      ...baseMessage,
      references: [{ id: "b1", type: "bom-items", identifier: "BI-1" }],
    };
    const { container } = render(
      <MessageSourcesPanel message={msg} isLatestAssistant={false} onSelectFollowUp={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("auto-opens with Suggested questions tab when isLatestAssistant and questions exist", () => {
    const msg = { ...baseMessage, suggestedQuestions: ["Why?"] };
    render(<MessageSourcesPanel message={msg} isLatestAssistant={true} onSelectFollowUp={vi.fn()} />);
    const tab = screen.getByRole("tab", { name: /suggested/i });
    expect(tab).toBeInTheDocument();
    // Base UI uses data-active on the active tab/panel; aria-selected reflects active state too.
    expect(tab.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("Why?")).toBeInTheDocument();
  });

  it("suggested questions call onSelectFollowUp when it is given", () => {
    const onSelectFollowUp = vi.fn();
    const msg = { ...baseMessage, suggestedQuestions: ["Why?"] };
    render(<MessageSourcesPanel message={msg} isLatestAssistant={true} onSelectFollowUp={onSelectFollowUp} />);
    const button = screen.getByRole("button", { name: "Why?" });
    expect(button).toBeEnabled();
    fireEvent.click(button);
    expect(onSelectFollowUp).toHaveBeenCalledWith("Why?");
  });

  it("suggested questions render disabled without onSelectFollowUp (read-only)", () => {
    const msg = { ...baseMessage, suggestedQuestions: ["Why?"] };
    render(<MessageSourcesPanel message={msg} isLatestAssistant={true} />);
    expect(screen.getByRole("button", { name: "Why?" })).toBeDisabled();
  });

  it("does not show Suggested questions tab on non-latest message", () => {
    const msg = { ...baseMessage, suggestedQuestions: ["Why?"] };
    render(<MessageSourcesPanel message={msg} isLatestAssistant={false} onSelectFollowUp={vi.fn()} />);
    expect(screen.queryByRole("tab", { name: /suggested/i })).not.toBeInTheDocument();
  });
  describe("Figures tab count (spec §6)", () => {
    const figure = (rowsLabel?: { key: string; label: string; params?: Record<string, string> }) => ({
      resultId: `r-${Math.random()}`,
      kind: "figure",
      figureId: "job_profitability",
      moduleIds: [],
      reading: {
        figure: { key: "bi_figures.figures.job_profitability", label: "Job profitability" },
        measures: [],
        filters: [],
        splits: [],
        period: { from: "2026-01-01", to: "2026-12-21" },
        wholePeriodTotal: false,
      },
      measures: [],
      totals: {},
      figureValues: {},
      groups: [],
      other: null,
      groupCount: 0,
      rows: [],
      rowCount: 14,
      ...(rowsLabel ? { rowsLabel } : {}),
      warnings: [],
      notes: [],
      currency: "EUR",
      pageLink: null,
      asOf: "2026-12-21T00:00:00Z",
    });
    const open = (figureResults: unknown[]) => {
      render(<MessageSourcesPanel message={{ ...baseMessage, figureResults }} isLatestAssistant={false} />);
      fireEvent.click(screen.getByRole("button", { name: /sources\.toggle/i }));
      return screen.getByTestId("message-sources-tab-figures");
    };

    it("names the records of a single result: Figures (14 orders)", () => {
      const tab = open([
        figure({ key: "bi_figures.record_counts.orders", label: "14 orders", params: { count: "14" } }),
      ]);
      // Mocked next-intl returns the key: the label went through the translation.
      expect(tab).toHaveTextContent("bi_figures.record_counts.orders");
    });

    it("shows how many results when there are several, or one without a records label", () => {
      expect(open([figure({ key: "k", label: "3 orders" }), figure()])).toHaveTextContent(/2$/);
    });

    it("shows 1 for a single result without a records label", () => {
      expect(open([figure()])).toHaveTextContent(/1$/);
    });
  });
});
