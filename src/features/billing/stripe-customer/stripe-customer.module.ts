import { BILLING_SECTION_MODULE_ID } from "../modules/billing.module";
import { ModuleFactory } from "../../../permissions";
import { StripeCustomer } from "./data";

export const StripeCustomerModule = (factory: ModuleFactory) =>
  factory({
    name: "stripe-customers",
    pageUrl: "/stripe-customers",
    model: StripeCustomer,
    moduleId: BILLING_SECTION_MODULE_ID,
  });
