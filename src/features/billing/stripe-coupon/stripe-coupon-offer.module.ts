import { BILLING_SECTION_MODULE_ID } from "../modules/billing.module";
import { ModuleFactory } from "../../../permissions";
import { StripeCouponOffer } from "./data/stripe-coupon-offer";

export const StripeCouponOfferModule = (factory: ModuleFactory) =>
  factory({
    name: "stripe-coupon-offers",
    pageUrl: "/pricing",
    model: StripeCouponOffer,
    moduleId: BILLING_SECTION_MODULE_ID,
  });
