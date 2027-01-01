import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key, useLocale: () => "en" }));
vi.mock("../../../../contexts/DateLocaleContext", () => ({
  useDateFormatter: () => ({ relative: () => "today" }),
  useMountedNow: () => undefined,
}));

import { OAuthClientCard } from "../OAuthClientCard";

const client = (isActive: boolean) => ({ clientId: "client-1", name: "Client", isActive, isConfidential: true }) as any;

describe("OAuthClientCard", () => {
  it("shows the state in a soft colour, never in the colour of clickable things", () => {
    const { rerender } = render(<OAuthClientCard client={client(true)} />);
    expect(screen.getByText("oauth.ui.card.active")).toHaveClass("text-green-700");
    rerender(<OAuthClientCard client={client(false)} />);
    expect(screen.getByText("oauth.ui.card.inactive")).toHaveClass("text-gray-700");
  });

  it("opens the menu from a single button, without opening the card", async () => {
    const onClick = vi.fn();
    render(<OAuthClientCard client={client(true)} onClick={onClick} onEdit={vi.fn()} />);

    const menu = screen.getByTestId("oauth-client-card-menu");
    expect(screen.getAllByRole("button")).toEqual([menu]);
    expect(menu.querySelector("[data-slot='button']")).toBeNull();
    fireEvent.click(menu);
    expect(await screen.findByTestId("oauth-client-card-edit")).toBeInTheDocument();
    expect(onClick).not.toHaveBeenCalled();
  });
});
