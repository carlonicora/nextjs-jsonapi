import { BILLING_SECTION_MODULE_ID } from "../modules/billing.module";
import { ModuleFactory } from "../../../permissions";
import { StripeSubscription } from "./data";

export const StripeSubscriptionModule = (factory: ModuleFactory) =>
  factory({
    name: "stripe-subscriptions",
    pageUrl: "/stripe-subscriptions",
    model: StripeSubscription,
    moduleId: BILLING_SECTION_MODULE_ID,
  });
