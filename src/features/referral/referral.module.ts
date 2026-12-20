import { CoreModuleId, ModuleFactory } from "../../permissions";

export const ReferralModule = (factory: ModuleFactory) =>
  factory({
    name: "referrals",
    pageUrl: "/referrals",
    moduleId: CoreModuleId.Referral,
  });
