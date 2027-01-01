import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key, useLocale: () => "en" }));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("../../../../../i18n", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../../../i18n")>()),
  getI18nLink:
    () =>
    ({ prefetch: _prefetch, ...props }: any) => <a {...props} />,
}));
vi.mock("../../../../../client/config", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../../../client/config")>()),
  getPublicApiUrl: () => "https://api.test/",
}));
const login = vi.hoisted(() => ({
  getRegistrationMode: () => "open",
  isCompanyNameRequired: () => false,
  isDiscordAuthEnabled: () => true,
  isGoogleAuthEnabled: () => true,
  isInternalAuthEnabled: () => false,
}));
vi.mock("../../../../../login", () => new Proxy(login, { has: () => true }));
vi.mock("../../../../../login/config", () => new Proxy(login, { has: () => true }));
vi.mock("../../../data/auth.service", () => ({ AuthService: {} }));
vi.mock("../../../../waitlist/data/WaitlistService", () => ({ WaitlistService: {} }));
vi.mock("../../../hooks/useCompleteLogin", () => ({ useCompleteLogin: () => vi.fn() }));
vi.mock("../../buttons/GoogleSignInButton", () => ({ GoogleSignInButton: () => null }));
vi.mock("../../GdprConsentSection", () => ({ GdprConsentSection: () => null }));
vi.mock(
  "../../../contexts",
  () => new Proxy({ useAuthContext: () => ({ setComponentType: vi.fn() }) }, { has: () => true }),
);
vi.mock(
  "../../../../../components",
  () => new Proxy({ errorToast: vi.fn(), FormInput: () => null, FormPassword: () => null }, { has: () => true }),
);

import { Login } from "../Login";
import Register from "../Register";

function expectPlainLink(name: string, href: string) {
  const link = screen.getByRole("link", { name });
  expect(link).toHaveAttribute("href", href);
  expect(link.querySelector("button")).toBeNull();
  expect(link.closest("button")).toBeNull();
}

describe("the Google and Discord links", () => {
  it("Login's Discord control is a link with no button inside", () => {
    render(<Login />);
    expectPlainLink("auth.buttons.login_with_discord", "https://api.test/auth/discord");
    expect(screen.getByTestId("page-login-button-initial-login").tagName).toBe("A");
  });

  it("Register's controls are links with no button inside", () => {
    render(<Register />);
    expectPlainLink("waitlist.buttons.register_with_google", "https://api.test/auth/google");
    expectPlainLink("waitlist.buttons.register_with_discord", "https://api.test/auth/discord");
  });
});
