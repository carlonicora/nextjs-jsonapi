import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("../hooks/useReferralStats", () => ({
  useReferralStats: () => ({ stats: { referralCode: "abc", completedReferrals: 0 }, loading: false, error: null }),
}));
vi.mock("../hooks/useReferralInvite", () => ({
  useReferralInvite: () => ({ sendInvite: vi.fn(), sending: false }),
}));

import { ReferralWidget } from "../components/ReferralWidget";
import { configureReferral } from "../config";

describe("ReferralWidget enabled toggle", () => {
  afterEach(() => configureReferral({ enabled: false }));

  it("keeps rendering when referral is switched on after the first render", () => {
    configureReferral({ enabled: false });
    const { container, rerender } = render(<ReferralWidget isDialog />);
    expect(container.innerHTML).toBe("");

    configureReferral({ enabled: true });
    expect(() => rerender(<ReferralWidget isDialog />)).not.toThrow();
    expect(screen.getByPlaceholderText("referral.emailPlaceholder")).toBeTruthy();
  });

  it("keeps rendering when referral is switched off after the first render", () => {
    configureReferral({ enabled: true });
    const { container, rerender } = render(<ReferralWidget isDialog />);

    configureReferral({ enabled: false });
    expect(() => rerender(<ReferralWidget isDialog />)).not.toThrow();
    expect(container.innerHTML).toBe("");
  });
});
