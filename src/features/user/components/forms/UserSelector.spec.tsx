import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

// Two users with the SAME name: cmdk derives an item's value from its text when no
// `value` is given, so without a unique value both rows highlight together.
const { searchSpy, sortKeys, users } = vi.hoisted(() => ({
  searchSpy: vi.fn(),
  sortKeys: [] as (string | undefined)[],
  users: [
    { id: "u1", name: "Mario Rossi", avatar: "a1" },
    { id: "u2", name: "Mario Rossi", avatar: "a2" },
    { id: "u3", name: "Anna Bianchi", avatar: "a3" },
  ],
}));

vi.mock("../../../../hooks", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../../hooks")>()),
  // Stands in for the server-side search: `search(term)` narrows the list by name.
  useDataListRetriever: (params: { sortKey?: string }) => {
    sortKeys.push(params.sortKey);
    const [data, setData] = useState<any[]>(users);
    const search = useCallback(async (term: string) => {
      searchSpy(term);
      setData(users.filter((u) => u.name.toLowerCase().includes(term.toLowerCase())));
    }, []);
    return useMemo(() => ({ data, search }), [data, search]);
  },
  useDebounce: (fn: any) => fn,
}));
vi.mock("../widgets", () => ({
  UserAvatar: ({ user }: { user: { id: string } }) => (
    <div>
      <span data-slot="avatar" data-user={user.id} />
    </div>
  ),
}));

import { ModuleRegistry } from "../../../../core/registry/ModuleRegistry";
import { UserSelector } from "./UserSelector";

beforeAll(() => {
  ModuleRegistry.register("User" as any, { name: "users" } as any);
});

let formRef: any;
function Host({ value }: { value?: { id: string; name: string; avatar?: string } }) {
  const form = useForm<{ user?: { id: string } }>({ defaultValues: { user: value } });
  useEffect(() => {
    formRef = form;
  });
  return <UserSelector id="user" form={form} placeholder="pick" />;
}

async function openList() {
  render(<Host />);
  await userEvent.click(screen.getByText("pick"));
  return screen.findByRole("listbox");
}

describe("UserSelector", () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
    searchSpy.mockReset();
  });

  it("highlights only one of two same-named users and selects the one clicked", async () => {
    const list = await openList();
    await waitFor(() => expect(within(list).getAllByRole("option")).toHaveLength(3));

    const highlighted = within(list)
      .getAllByRole("option")
      .filter((o) => o.getAttribute("aria-selected") === "true");
    expect(highlighted).toHaveLength(1);

    const sameNamed = within(list).getAllByRole("option", { name: "Mario Rossi" });
    expect(sameNamed).toHaveLength(2);
    await userEvent.click(sameNamed[1]);
    expect(formRef.getValues("user")).toEqual({ id: "u2", name: "Mario Rossi", avatar: "a2" });
    // A pick is the user's change: closing the editor must ask before discarding it.
    expect(formRef.getFieldState("user").isDirty).toBe(true);
  });

  it("keeps the value and the placeholder on one line", () => {
    const expectOneLine = (text: string) => {
      const shown = screen.getByText(text);
      expect(shown).toHaveClass("min-w-0", "flex-1", "truncate", "text-start");
      expect(shown.parentElement).toHaveClass("border-input", "h-7", "max-md:h-10");
      expect(shown.closest("[data-slot=popover-trigger]")).toHaveClass("min-w-0");
    };

    const empty = render(<Host />);
    expectOneLine("pick");
    expect(empty.container.querySelectorAll("svg.lucide-circle-x")).toHaveLength(0);
    empty.unmount();

    const chosen = render(<Host value={users[2]} />);
    expectOneLine("Anna Bianchi");
    expect(chosen.container.querySelectorAll("svg.lucide-circle-x")).toHaveLength(1);
  });

  it("shows the avatar before a chosen user, in a wrapper that never shrinks, and none without a user", () => {
    const empty = render(<Host />);
    expect(empty.container.querySelector("[data-slot=avatar]")).toBeNull();
    empty.unmount();

    const { container } = render(<Host value={users[2]} />);
    const avatar = container.querySelector("[data-slot=avatar]");
    expect(avatar).toHaveAttribute("data-user", "u3");
    expect(avatar!.parentElement!.parentElement).toHaveClass("shrink-0");
  });

  it("still filters the list when the user types", async () => {
    const list = await openList();
    await waitFor(() => expect(within(list).getAllByRole("option")).toHaveLength(3));

    await userEvent.type(screen.getByRole("textbox"), "anna");

    await waitFor(() => expect(searchSpy).toHaveBeenCalledWith("anna"));
    await waitFor(() => expect(within(list).getAllByRole("option")).toHaveLength(1));
    expect(within(list).getByRole("option", { name: "Anna Bianchi" })).toBeInTheDocument();
  });

  it("has its own sort key, so it does not take the sort of the list behind it", () => {
    sortKeys.length = 0;
    render(<Host />);
    expect(new Set(sortKeys)).toEqual(new Set(["user-selector"]));
  });
});
