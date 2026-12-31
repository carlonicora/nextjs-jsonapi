import { render, screen } from "@testing-library/react";
import { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSharedContext } from "../../../../contexts/SharedContext";
import { TitleProbe, actionBarButtons } from "../../../../contexts/__tests__/titleProbe";
import { UserProvider } from "../UserContext";

const access = vi.hoisted(() => ({
  isAdministrator: false,
  canUpdateUsers: false,
  isDeletionEnabled: false,
}));

vi.mock("../CurrentUserContext", () => ({
  useCurrentUserContext: () => ({
    hasRole: (roleId: string) => access.isAdministrator && roleId === "administrator",
    hasPermissionToModule: () => access.canUpdateUsers,
  }),
}));

vi.mock("../../../../roles", () => ({
  getRoleId: () => ({ Administrator: "administrator" }),
}));

// Only which buttons are drawn, and in what order, is under test; the real forms pull in the editor stack.
vi.mock("../../components/forms", () => ({
  UserDeleter: ({ description }: { description?: ReactNode }) => (
    <div data-testid="deleter">
      <button type="button">deleter</button>
      {description}
    </div>
  ),
  UserEditor: () => <button type="button">editor</button>,
  UserReactivator: () => <button type="button">reactivator</button>,
  UserResentInvitationEmail: () => <button type="button">resend</button>,
}));

vi.mock("../../../account-deletion/components/AccountDeletionAdminTrigger", () => ({
  AccountDeletionAdminTrigger: () => <button type="button">deletion trigger</button>,
  isAccountDeletionEnabled: () => access.isDeletionEnabled,
}));

// The registry throws for modules nobody registered. The dehydrated user is
// handed back as-is so the spec does not depend on the User model.
vi.mock("../../../../core", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../../../core")>();
  return {
    ...actual,
    Modules: { User: { name: "users", pageUrl: "/users" } },
    rehydrate: (_module: unknown, data: unknown) => data,
  };
});

// next-intl is globally mocked in vitest.setup.ts with `t = (key) => key`, so a
// translated label renders as its own key.
function BreadcrumbProbe() {
  const { breadcrumbs } = useSharedContext();
  return <span data-testid="breadcrumbs">{JSON.stringify(breadcrumbs)}</span>;
}

const user = { id: "u1", name: "Ada", isDeleted: false, isActivated: true } as any;

const renderBreadcrumbs = (dehydratedUser?: any) => {
  render(
    <UserProvider dehydratedUser={dehydratedUser}>
      <BreadcrumbProbe />
    </UserProvider>,
  );
  return JSON.parse(screen.getByTestId("breadcrumbs").textContent ?? "[]");
};

describe("UserContext breadcrumb", () => {
  beforeEach(() => {
    access.isAdministrator = false;
    access.canUpdateUsers = false;
  });

  it("shows an administrator the users list as an unlinked root, even without the module permission", () => {
    access.isAdministrator = true;

    expect(renderBreadcrumbs()).toEqual([{ name: "entities.users" }]);
  });

  it("links an administrator's user detail back to the administration users list", () => {
    access.isAdministrator = true;

    expect(renderBreadcrumbs(user)).toEqual([
      { name: "entities.users", href: "/administration/users" },
      { name: "Ada", href: "/users/u1" },
    ]);
  });

  it("shows a user manager the company users list as an unlinked root", () => {
    access.canUpdateUsers = true;

    expect(renderBreadcrumbs()).toEqual([{ name: "entities.users" }]);
  });

  it("links a user manager's user detail back to the company users list", () => {
    access.canUpdateUsers = true;

    expect(renderBreadcrumbs(user)).toEqual([
      { name: "entities.users", href: "/users" },
      { name: "Ada", href: "/users/u1" },
    ]);
  });

  it("shows only the user to a viewer who can neither manage users nor administer", () => {
    expect(renderBreadcrumbs(user)).toEqual([{ name: "Ada", href: "/users/u1" }]);
  });
});

describe("UserContext action bar", () => {
  beforeEach(() => {
    access.isAdministrator = false;
    access.canUpdateUsers = false;
    access.isDeletionEnabled = false;
  });

  it("passes userDeleterDescription to the delete button", () => {
    render(
      <UserProvider dehydratedUser={user} userDeleterDescription={<p>Their files go too.</p>}>
        <TitleProbe />
      </UserProvider>,
    );
    expect(screen.getByTestId("deleter")).toHaveTextContent("Their files go too.");
  });

  const expectButtons = (dehydratedUser: any, buttons: string[]) => {
    render(
      <UserProvider dehydratedUser={dehydratedUser}>
        <TitleProbe />
      </UserProvider>,
    );
    expect(actionBarButtons()).toEqual(buttons);
    expect(screen.getByTestId("functions")).toBeEmptyDOMElement();
  };

  it("offers reactivate and edit on a deleted user", () => {
    expectButtons({ ...user, isDeleted: true }, ["reactivator", "editor"]);
  });

  it("offers an administrator every button on a user who is not activated", () => {
    access.isAdministrator = true;
    access.isDeletionEnabled = true;

    expectButtons({ ...user, isActivated: false }, ["resend", "deletion trigger", "deleter", "editor"]);
  });

  it("offers only delete and edit on an activated user to a viewer who is not an administrator", () => {
    access.isDeletionEnabled = true;

    expectButtons(user, ["deleter", "editor"]);
  });
});
