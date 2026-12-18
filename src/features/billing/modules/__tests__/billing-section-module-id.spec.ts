import { describe, expect, it } from "vitest";
import type { ModuleFactory, ModuleWithPermissions } from "../../../../permissions";
import { BILLING_SECTION_MODULE_ID, BillingModule } from "../billing.module";
import { StripeCustomerModule } from "../../stripe-customer/stripe-customer.module";
import { StripePaymentMethodModule } from "../../stripe-customer/stripe-payment-method.module";
import { StripeInvoiceModule } from "../../stripe-invoice/stripe-invoice.module";
import { StripePriceModule } from "../../stripe-price/stripe-price.module";
import { StripeProductModule } from "../../stripe-product/stripe-product.module";
import { StripeSubscriptionModule } from "../../stripe-subscription/stripe-subscription.module";
import { StripeUsageModule } from "../../stripe-usage/stripe-usage.module";
import { StripeCouponModule } from "../../stripe-coupon/stripe-coupon.module";
import { StripeCouponCodeModule } from "../../stripe-coupon/stripe-coupon-code.module";
import { StripeCouponOfferModule } from "../../stripe-coupon/stripe-coupon-offer.module";
import { StripePromotionCodeModule } from "../../stripe-promotion-code/stripe-promotion-code.module";

const passThrough: ModuleFactory = (params) => params as ModuleWithPermissions;

describe("billing section module id", () => {
  it("is the API's CoreModuleId.Billing", () => {
    expect(BILLING_SECTION_MODULE_ID).toBe("8db0b573-9ba3-48c9-8a2d-6f093d339048");
  });

  it.each([
    ["BillingModule", BillingModule],
    ["StripeCustomerModule", StripeCustomerModule],
    ["StripePaymentMethodModule", StripePaymentMethodModule],
    ["StripeInvoiceModule", StripeInvoiceModule],
    ["StripePriceModule", StripePriceModule],
    ["StripeProductModule", StripeProductModule],
    ["StripeSubscriptionModule", StripeSubscriptionModule],
    ["StripeUsageModule", StripeUsageModule],
    ["StripeCouponModule", StripeCouponModule],
    ["StripeCouponCodeModule", StripeCouponCodeModule],
    ["StripeCouponOfferModule", StripeCouponOfferModule],
    ["StripePromotionCodeModule", StripePromotionCodeModule],
  ])("%s uses the billing section id", (_name, moduleFn) => {
    expect(moduleFn(passThrough).moduleId).toBe("8db0b573-9ba3-48c9-8a2d-6f093d339048");
  });
});
