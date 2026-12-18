import { BILLING_SECTION_MODULE_ID } from "../modules/billing.module";
import { ModuleFactory } from "../../../permissions";
import { StripeUsage } from "./data/stripe-usage";

export const StripeUsageModule = (factory: ModuleFactory) =>
  factory({
    name: "stripe-usage-records",
    pageUrl: "/stripe-usage-records",
    model: StripeUsage,
    moduleId: BILLING_SECTION_MODULE_ID,
  });
