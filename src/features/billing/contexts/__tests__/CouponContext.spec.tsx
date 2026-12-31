import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TitleProbe, actionBarButtons } from "../../../../contexts/__tests__/titleProbe";
import { CouponProvider } from "../CouponContext";

vi.mock("../../../user/contexts", () => ({
  useCurrentUserContext: () => ({ hasRole: () => true, hasPermissionToModule: () => false }),
}));

vi.mock("../../../../roles", () => ({
  getRoleId: () => ({ Administrator: "administrator" }),
}));

// The real forms pull in the editor stack.
vi.mock("../../stripe-coupon/components/forms/CouponRefresher", () => ({
  CouponRefresher: () => <button type="button">refresher</button>,
}));
vi.mock("../../stripe-coupon/components/forms/CouponEditor", () => ({
  default: () => <button type="button">editor</button>,
}));

// The registry throws for modules nobody registered. The dehydrated coupon is
// handed back as-is so the spec does not depend on the StripeCoupon model.
vi.mock("../../../../core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../../core")>()),
  Modules: {
    StripeCoupon: { name: "stripe-coupons", pageUrl: "/administration/coupons" },
    StripeProduct: { name: "stripe-products", pageUrl: "/administration/products" },
  },
  rehydrate: (_module: unknown, data: unknown) => data,
}));

describe("CouponContext", () => {
  it("puts an administrator's refresh and edit buttons in the row below the title", () => {
    render(
      <CouponProvider dehydratedCoupon={{ jsonApi: { type: "stripe-coupons", id: "x1" }, included: [] }}>
        <TitleProbe />
      </CouponProvider>,
    );

    expect(actionBarButtons()).toEqual(["refresher", "editor"]);
    expect(screen.getByTestId("functions")).toBeEmptyDOMElement();
  });
});
