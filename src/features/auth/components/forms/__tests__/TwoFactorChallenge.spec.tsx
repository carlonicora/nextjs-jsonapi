import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TwoFactorChallenge } from "../TwoFactorChallenge";

vi.mock(
  "../../../../user/contexts",
  () => new Proxy({ useCurrentUserContext: () => ({ setUser: vi.fn() }) }, { has: () => true }),
);

vi.mock(
  "../../../contexts",
  () =>
    new Proxy(
      {
        useAuthContext: () => ({
          pendingTwoFactor: { pendingToken: "t", availableMethods: ["totp", "backup"] },
          setPendingTwoFactor: vi.fn(),
        }),
      },
      { has: () => true },
    ),
);

vi.mock(
  "../../../../../hooks",
  () =>
    new Proxy(
      {
        usePageUrlGenerator:
          () =>
          ({ page }: { page: string }) =>
            page,
        useI18nRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
      },
      { has: () => true },
    ),
);

// The real barrel registers its tables through the hooks mocked above, at import time.
vi.mock("../../../../../components", () => new Proxy({ errorToast: vi.fn() }, { has: () => true }));
vi.mock("../../two-factor/TotpInput", () => ({ TotpInput: () => null }));
vi.mock("../../two-factor/PasskeyButton", () => ({ PasskeyButton: () => null }));

describe("TwoFactorChallenge", () => {
  it("TwoFactorChallenge's method choice stays a grey box", () => {
    render(<TwoFactorChallenge />);

    expect(screen.getByRole("tablist")).toHaveAttribute("data-variant", "segmented");
  });
});
