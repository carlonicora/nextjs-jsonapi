import { BILLING_SECTION_MODULE_ID } from "../modules/billing.module";
import { ModuleFactory } from "../../../permissions";
import { StripeInvoice } from "./data/stripe-invoice";

export const StripeInvoiceModule = (factory: ModuleFactory) =>
  factory({
    name: "stripe-invoices",
    pageUrl: "/stripe-invoices",
    model: StripeInvoice,
    moduleId: BILLING_SECTION_MODULE_ID,
  });
