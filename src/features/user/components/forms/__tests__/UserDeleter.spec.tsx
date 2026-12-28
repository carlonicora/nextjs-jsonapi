import { render, screen } from "@testing-library/react";
import { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { UserDeleter } from "../UserDeleter";

// Only what reaches the confirmation is under test.
vi.mock("../../../../../components", () => ({
  CommonDeleter: ({ description }: { description?: ReactNode }) => (
    <div data-testid="body">{description === undefined ? "default" : description}</div>
  ),
}));

vi.mock("../../../contexts", () => ({
  useCurrentUserContext: () => ({
    currentUser: { roles: [] },
    company: { id: "c1" },
    hasPermissionToModule: () => true,
  }),
}));

vi.mock("../../../../../roles", () => ({
  getRoleId: () => ({ Administrator: "administrator" }),
}));

vi.mock("../../../../../hooks", () => ({
  useI18nRouter: () => ({ push: vi.fn() }),
  usePageUrlGenerator: () => () => "/users",
}));

// The registry throws for modules nobody registered.
vi.mock("../../../../../core", () => ({
  Modules: { User: { name: "users", pageUrl: "/users" } },
}));

vi.mock("../../../data/user.service", () => ({
  UserService: { delete: vi.fn() },
}));

const user = { id: "u1", name: "Ada", isDeleted: false, isActivated: true } as any;

describe("UserDeleter", () => {
  it("hands the host's description to the confirmation", () => {
    render(<UserDeleter user={user} description={<p>Their files go too.</p>} />);
    expect(screen.getByTestId("body")).toHaveTextContent("Their files go too.");
  });

  it("keeps the confirmation's own text when the host gives none", () => {
    render(<UserDeleter user={user} />);
    expect(screen.getByTestId("body")).toHaveTextContent("default");
  });
});
