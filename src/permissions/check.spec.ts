import { describe, expect, it } from "vitest";
import { checkPermissions, getValueFromPath } from "./check";
import { Action, ModuleWithPermissions, PermissionUser } from "./types";

/**
 * `getValueFromPath` is the only place a scoped RBAC permission ("workOrder.assignedTo") is resolved
 * against a record: it walks the record's own properties, one dotted segment at a time. The API gate
 * allows a scoped value at the section level and never traverses it.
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
    const module: ModuleWithPermissions = { name: "deliveries", model: Object, moduleId: "mod-delivery" };
    expect(checkPermissions({ module, action: Action.Update, user, data: delivery })).toBe(false);
    // The same grant through the forward route allows it.
    user.modules[0].permissions.update = "workOrder.assignedTo";
    expect(checkPermissions({ module, action: Action.Update, user, data: delivery })).toBe(true);
  });
});
