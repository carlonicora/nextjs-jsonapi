import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  errorToast: vi.fn(),
  validateCode: vi.fn(),
  acceptInvitation: vi.fn(),
  resetPassword: vi.fn(),
}));

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key, useLocale: () => "en" }));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("../../../data/auth.service", () => ({ AuthService: mocks }));
vi.mock(
  "../../../contexts",
  () =>
    new Proxy(
      { useAuthContext: () => ({ setComponentType: vi.fn(), setParams: vi.fn(), params: { code: "code" } }) },
      { has: () => true },
    ),
);
vi.mock(
  "../../../../../components",
  () =>
    new Proxy(
      {
        errorToast: mocks.errorToast,
        FormPassword: ({ form, id }: any) => <input data-testid={id} {...form.register(id)} />,
      },
      { has: () => true },
    ),
);

import { AcceptInvitation } from "../AcceptInvitation";
import { ResetPassword } from "../ResetPassword";

describe("a rejected password form", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.validateCode.mockResolvedValue(undefined);
  });

  it.each([
    ["AcceptInvitation", AcceptInvitation, mocks.acceptInvitation],
    ["ResetPassword", ResetPassword, mocks.resetPassword],
  ])("%s shows the error the server returned", async (_name, Component, call) => {
    const failure = new Error("Code expired");
    call.mockRejectedValue(failure);
    render(<Component />);

    fireEvent.change(screen.getByTestId("password"), { target: { value: "Secret-123" } });
    fireEvent.change(screen.getByTestId("passwordRetype"), { target: { value: "Secret-123" } });
    fireEvent.click(screen.getByRole("button"));

    await waitFor(() =>
      expect(mocks.errorToast).toHaveBeenCalledWith({ title: "common.errors.error", error: failure }),
    );
  });
});
