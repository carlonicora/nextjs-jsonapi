import { ModuleFactory } from "../../../permissions";
import { Billing } from "../data/Billing";

// Must equal CoreModuleId.Billing in @carlonicora/nestjs-neo4jsonapi: the API guards every billing and Stripe route with it.
export const BILLING_SECTION_MODULE_ID = "8db0b573-9ba3-48c9-8a2d-6f093d339048";

export const BillingModule = (factory: ModuleFactory) =>
  factory({
    name: "billing",
    pageUrl: "/billing",
    model: Billing,
    moduleId: BILLING_SECTION_MODULE_ID,
  });
