import { describe, expect, it } from "vitest";
import { AbstractApiData } from "../core/abstracts/AbstractApiData";
import { checkPermissions, checkPermissionsFromServer, getValueFromPath } from "./check";
import { Action, ModuleWithPermissions, PermissionModule, PermissionUser } from "./types";

class Delivery extends AbstractApiData {}

/**
 * A scoped RBAC permission ("workOrder.assignedTo") is resolved against a record on the web in
 * `check.ts`: first by the JSON:API relationship names of the record's raw data, then, as a fallback,
 * through the record's own properties and getters (`getValueFromPath`), one dotted segment at a time.
 * The API gate allows a scoped value at the section level and never traverses it.
 *
 * A model exposes its relationships as getters named by the JSON:API relationship keys, which are the
 * descriptor's forward relationship keys. A `reverse:` name is declared only for the chatbot's graph
 * catalogue: the serialiser never emits it, so no model has a property under that name.
 */
const USER_ID = "user-1";

class UserModel {
  constructor(readonly id: string) {}
}

class WorkOrderModel {
  constructor(
    readonly id: string,
    private readonly _assignedTo?: UserModel,
  ) {}
  get assignedTo(): UserModel | undefined {
    return this._assignedTo;
  }
}

/** An account as rehydrated from JSON:API: it has its own forward relationships only. */
class AccountModel {
  constructor(
    readonly id: string,
    private readonly _owner?: UserModel,
  ) {}
  get owner(): UserModel | undefined {
    return this._owner;
  }
}

/** A delivery with a forward `workOrder` and a forward `account`. */
class DeliveryModel {
  constructor(
    readonly id: string,
    private readonly _workOrder?: WorkOrderModel,
    private readonly _account?: AccountModel,
  ) {}
  get workOrder(): WorkOrderModel | undefined {
    return this._workOrder;
  }
  get account(): AccountModel | undefined {
    return this._account;
  }
}

describe("getValueFromPath (scoped RBAC permission resolution)", () => {
  const assigned = new WorkOrderModel("wo-1", new UserModel(USER_ID));
  const delivery = new DeliveryModel("d-1", assigned, new AccountModel("a-1", new UserModel("someone-else")));

  it("resolves a forward relationship key through the model's getters", () => {
    expect(getValueFromPath(delivery, "workOrder.assignedTo", USER_ID)).toBe(true);
    expect(getValueFromPath(delivery, "account.owner", USER_ID)).toBe(false);
  });

  it("resolves through a to-many relationship (any item matching)", () => {
    const record = { workOrders: [new WorkOrderModel("wo-2"), assigned] };
    expect(getValueFromPath(record, "workOrders.assignedTo", USER_ID)).toBe(true);
  });

  it("never resolves a reverse-link segment: the account has no `work-orders` property, even when its work order is assigned to the user", () => {
    // The work order of this account IS assigned to the user, but a rehydrated Account never carries it.
    expect(getValueFromPath(delivery, "account.work-orders.assignedTo", USER_ID)).toBe(false);
    expect(getValueFromPath(delivery.account, "orders.createdBy", USER_ID)).toBe(false);
  });

  it("would resolve a hyphenated key if the record had one: the hyphen itself is not what breaks", () => {
    const record = { "work-orders": [assigned] };
    expect(getValueFromPath(record, "work-orders.assignedTo", USER_ID)).toBe(true);
  });

  it("a scoped grant through a reverse link denies the record in checkPermissions", () => {
    const user: PermissionUser = {
      id: USER_ID,
      modules: [
        {
          id: "mod-delivery",
          permissions: { create: false, read: true, update: "account.work-orders.assignedTo", delete: false },
        },
      ],
    };
    const module: ModuleWithPermissions = { name: "deliveries", model: Delivery, moduleId: "mod-delivery" };
    expect(checkPermissions({ module, action: Action.Update, user, data: delivery })).toBe(false);
    // The same grant through the forward route allows it.
    user.modules[0].permissions.update = "workOrder.assignedTo";
    expect(checkPermissions({ module, action: Action.Update, user, data: delivery })).toBe(true);
  });
});

/** Today's `checkPermissions` (before the JSON:API walk), kept verbatim to prove the new check never denies more. */
function legacyCheckPermissions<T extends PermissionUser>(params: {
  module: ModuleWithPermissions;
  action: Action;
  user: T;
  data?: any;
}): boolean {
  const selectedModule = params.user.modules.find((module: PermissionModule) => module.id === params.module.moduleId);

  if (!selectedModule) return false;
  const permissionConfig = selectedModule.permissions[params.action];

  if (!permissionConfig) return false;
  if (typeof permissionConfig === "boolean") return permissionConfig as boolean;

  if (!params.data) return true;

  try {
    const singlePermissionConfig = permissionConfig.split("|").map((p) => p.trim());

    for (const path of singlePermissionConfig) {
      if (legacyGetValueFromPath(params.data, path, params.user.id)) return true;
    }
    return false;
  } catch {
    if (typeof permissionConfig === "string") {
      return legacyGetValueFromPath(params.data, permissionConfig, params.user.id);
    }
  }

  return false;
}

/** Today's `getValueFromPath`, kept verbatim (its recursion calls this copy). */
function legacyGetValueFromPath(obj: any, path: string, userId: string): any {
  const parts = path.split(".");
  let current = obj;

  for (const part of parts) {
    if (!current) return false;

    if (Array.isArray(current)) {
      let found = false;
      for (const item of current) {
        const result = legacyGetValueFromPath(item, parts.slice(parts.indexOf(part)).join("."), userId);
        if (result === userId || result === true) {
          found = true;
          break;
        }
      }
      return found;
    } else if (current[part] !== undefined) {
      current = current[part];
    } else {
      return false;
    }
  }

  if (Array.isArray(current)) {
    // If final value is an array, check if any element has id matching userId
    return current.some((item: any) => {
      if (typeof item === "object" && item.id !== undefined) {
        return item.id.toString() === userId;
      }
      return item.toString() === userId;
    });
  }

  // Direct comparison for primitive values or objects with id
  if (typeof current === "object" && current.id !== undefined) {
    return current.id.toString() === userId;
  }

  return current.toString() === userId;
}

/** A delivery as the API sends it: relationships by name, the work order in `included`, the account links-only. */
const jsonApiDelivery = {
  jsonApi: {
    type: "deliveries",
    id: "d-1",
    relationships: {
      workOrder: { data: { type: "work-orders", id: "wo-1" } },
      users: {
        data: [
          { type: "users", id: "u-9" },
          { type: "users", id: USER_ID },
        ],
      },
      account: { links: { related: "/accounts/a-1" } },
    },
  },
  included: [
    {
      type: "work-orders",
      id: "wo-1",
      attributes: {},
      relationships: { assignedTo: { data: { type: "users", id: USER_ID } } },
    },
  ],
};

describe("scoped paths (JSON:API walk, getter fallback)", () => {
  const module: ModuleWithPermissions = { name: "deliveries", model: Delivery, moduleId: "mod-delivery" };
  const user = (update: string | boolean): PermissionUser => ({
    id: USER_ID,
    modules: [{ id: "mod-delivery", permissions: { create: false, read: true, update, delete: false } }],
  });

  it("resolves a path by JSON:API relationship names", () => {
    expect(
      checkPermissions({ module, action: Action.Update, user: user("workOrder.assignedTo"), data: jsonApiDelivery }),
    ).toBe(true);
  });

  it("resolves a to-many final segment by any linkage id", () => {
    expect(checkPermissions({ module, action: Action.Update, user: user("users"), data: jsonApiDelivery })).toBe(true);
  });

  it("falls back to the normalised relationship name", () => {
    expect(
      checkPermissions({ module, action: Action.Update, user: user("work-orders.assignedTo"), data: jsonApiDelivery }),
    ).toBe(false); // no relationship normalises to "workorders"
    expect(
      checkPermissions({ module, action: Action.Update, user: user("work_order.assigned-to"), data: jsonApiDelivery }),
    ).toBe(true);
  });

  it("follows three segments and a to-many middle segment through the top-level included", () => {
    const doc = {
      jsonApi: {
        type: "memos",
        id: "m-1",
        relationships: {
          proceedings: {
            data: [
              { type: "proceedings", id: "p-0" },
              { type: "proceedings", id: "p-1" },
            ],
          },
        },
      },
      included: [
        { type: "proceedings", id: "p-0", relationships: { account: { data: { type: "accounts", id: "a-0" } } } },
        { type: "proceedings", id: "p-1", relationships: { account: { data: { type: "accounts", id: "a-1" } } } },
        { type: "accounts", id: "a-0", relationships: { owner: { data: { type: "users", id: "someone" } } } },
        { type: "accounts", id: "a-1", relationships: { owner: { data: { type: "users", id: USER_ID } } } },
      ],
    };
    expect(
      checkPermissions({ module, action: Action.Update, user: user("proceedings.account.owner"), data: doc }),
    ).toBe(true);
  });

  it("treats links-only linkage and a hop missing from included as false", () => {
    expect(
      checkPermissions({ module, action: Action.Update, user: user("account.owner"), data: jsonApiDelivery }),
    ).toBe(false);
    const missing = { ...jsonApiDelivery, included: [] };
    expect(checkPermissions({ module, action: Action.Update, user: user("workOrder.assignedTo"), data: missing })).toBe(
      false,
    );
  });

  it("walks a raw resource object", () => {
    expect(
      checkPermissions({
        module,
        action: Action.Update,
        user: user("workOrder"),
        data: { type: "deliveries", id: "d-1", relationships: { workOrder: { data: { type: "users", id: USER_ID } } } },
      }),
    ).toBe(true);
  });

  it("keeps trying alternatives after one throws", () => {
    const record = {
      get broken(): unknown {
        throw new Error("boom");
      },
      owner: { id: USER_ID },
    };
    expect(checkPermissions({ module, action: Action.Update, user: user("broken.x|owner"), data: record })).toBe(true);
  });

  it("answers false, not a crash, on a malformed value that is not a string", () => {
    expect(
      checkPermissions({ module, action: Action.Update, user: user(42 as unknown as string), data: jsonApiDelivery }),
    ).toBe(false);
  });
  it("getValueFromPath answers false, not a crash, on a getter that throws", () => {
    const record = {
      get broken(): unknown {
        throw new Error("boom");
      },
    };
    expect(getValueFromPath(record, "broken.x", USER_ID)).toBe(false);
  });
  it("answers false, not a crash, on a null final value", () => {
    expect(getValueFromPath({ owner: null }, "owner", USER_ID)).toBe(false);
    expect(() =>
      checkPermissions({ module, action: Action.Update, user: user("owner"), data: { owner: null } }),
    ).not.toThrow();
  });

  it("walks a repeated segment name with the right index", () => {
    expect(getValueFromPath({ parent: [{ parent: { owner: { id: USER_ID } } }] }, "parent.parent.owner", USER_ID)).toBe(
      true,
    ); // today: false (indexOf slices from 0)
  });

  it("trims alternatives and drops empty ones", () => {
    expect(checkPermissions({ module, action: Action.Update, user: user(" users | "), data: jsonApiDelivery })).toBe(
      true,
    );
    expect(checkPermissions({ module, action: Action.Update, user: user("|"), data: jsonApiDelivery })).toBe(false);
  });

  it("keeps the no-record answers", () => {
    expect(checkPermissions({ module, action: Action.Update, user: user("anything"), data: undefined })).toBe(true);
    expect(checkPermissions({ module, action: Action.Update, user: user(""), data: undefined })).toBe(false);
  });

  it("resolves the path id on both walks", () => {
    expect(
      checkPermissions({
        module,
        action: Action.Update,
        user: user("id"),
        data: { jsonApi: { type: "users", id: USER_ID }, included: [] },
      }),
    ).toBe(true);
    expect(checkPermissions({ module, action: Action.Update, user: user("id"), data: { id: USER_ID } })).toBe(true);
  });

  it("checkPermissionsFromServer follows the same rules", () => {
    expect(
      checkPermissionsFromServer({
        module,
        action: Action.Update,
        userId: USER_ID,
        selectedModule: {
          id: "mod-delivery",
          permissions: { create: false, read: true, update: "broken.x|workOrder.assignedTo", delete: false },
        },
        data: jsonApiDelivery,
      }),
    ).toBe(true);
  });

  it("never denies what the old check allowed", () => {
    const fixtures: any[] = [
      new DeliveryModel("d-1", new WorkOrderModel("wo-1", new UserModel(USER_ID))),
      jsonApiDelivery,
      { owner: { id: USER_ID } },
      { owners: [{ id: "x" }, { id: USER_ID }] },
      { id: USER_ID },
      // An AbstractApiData never rehydrated: its `type` and `id` getters throw.
      new (class Unhydrated extends AbstractApiData {
        owner = { id: USER_ID };
      })(),
    ];
    const paths = ["id", "owner", "owners", "workOrder.assignedTo", "account.owner", "owner|users", "users|owner"];
    let allowedByLegacy = 0;
    for (const data of fixtures)
      for (const path of paths) {
        let legacy = false;
        try {
          legacy = legacyCheckPermissions({ module, action: Action.Update, user: user(path), data });
        } catch {
          legacy = false;
        }
        if (legacy) {
          allowedByLegacy++;
          expect(checkPermissions({ module, action: Action.Update, user: user(path), data }), `${path}`).toBe(true);
        }
      }
    expect(allowedByLegacy).toBeGreaterThan(0);
  });
});
