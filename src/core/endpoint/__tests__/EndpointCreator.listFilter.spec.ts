import { describe, expect, it } from "vitest";
import { EndpointCreator } from "../EndpointCreator";

describe("EndpointCreator.addListFilter", () => {
  it("adds one filter parameter per entry", () => {
    const endpoint = new EndpointCreator({ endpoint: "orders" }).addListFilter({
      status: "draft,sent",
      period: "2026-01-01,2026-01-31",
    });

    expect(endpoint.generate()).toBe("orders?filter[status]=draft,sent&filter[period]=2026-01-01,2026-01-31");
  });

  it.each([
    ["undefined", undefined],
    ["an empty filter", {}],
  ])("adds nothing for %s", (_case, filter) => {
    expect(new EndpointCreator({ endpoint: "orders" }).addListFilter(filter).generate()).toBe("orders");
  });
});
