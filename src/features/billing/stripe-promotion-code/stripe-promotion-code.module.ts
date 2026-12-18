import { BILLING_SECTION_MODULE_ID } from "../modules/billing.module";
import { ModuleFactory } from "../../../permissions";
import { StripePromotionCode } from "./data/stripe-promotion-code";

export const StripePromotionCodeModule = (factory: ModuleFactory) =>
  factory({
    name: "stripe-promotion-codes",
    pageUrl: "/stripe-promotion-codes",
    model: StripePromotionCode,
    moduleId: BILLING_SECTION_MODULE_ID,
  });
