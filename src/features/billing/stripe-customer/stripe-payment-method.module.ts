import { BILLING_SECTION_MODULE_ID } from "../modules/billing.module";
import { ModuleFactory } from "../../../permissions";
import { PaymentMethod } from "./data/payment-method";

export const StripePaymentMethodModule = (factory: ModuleFactory) =>
  factory({
    name: "stripe-payment-methods",
    pageUrl: "/stripe-payment-methods",
    model: PaymentMethod,
    moduleId: BILLING_SECTION_MODULE_ID,
  });
