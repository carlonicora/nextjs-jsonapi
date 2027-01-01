import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { UserReactivator } from "../UserReactivator";

vi.mock("../../../../../components", () => ({ errorToast: vi.fn() }));

vi.mock("../../../contexts", () => ({
  useCurrentUserContext: () => ({ hasPermissionToModule: () => true }),
}));

// The registry throws for modules nobody registered.
vi.mock("../../../../../core", () => ({ Modules: { User: { name: "users", pageUrl: "/users" } } }));

vi.mock("../../../data/user.service", () => ({ UserService: { reactivate: vi.fn() } }));

const USER = { id: "u1", name: "Ada" } as any;

describe("UserReactivator", () => {
  it("is one button, with its icon and label", () => {
    render(<UserReactivator user={USER} propagateChanges={vi.fn()} />);
    const button = screen.getByRole("button", { name: "user.buttons.reactivate" });
    expect(screen.getAllByRole("button")).toEqual([button]);
    expect(button.querySelector("svg")).not.toBeNull();
  });

  it("opens the confirmation", () => {
    render(<UserReactivator user={USER} propagateChanges={vi.fn()} />);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("dialog", { name: "user.reactivate.title" })).toBeInTheDocument();
  });
});
