import { GiftIcon } from "lucide-react";
import { CoreModuleId, ModuleFactory, ModuleWithPermissions } from "../../permissions";
import { ReferralAdminReferral } from "./data/ReferralAdminReferral";
import { ReferralAdminReferrer } from "./data/ReferralAdminReferrer";
import { ReferralAdminSummary } from "./data/ReferralAdminSummary";
import { ReferralVisit } from "./data/ReferralVisit";

/**
 * The referral visit and administrative report resources, as one object a
 * consuming app spreads into its `allModules` (same rationale as
 * `analyticsModules`). An app records link visits only once it spreads this.
 * None has a pageUrl: these are not navigable resources.
 */
export const referralAdminModules = (factory: ModuleFactory) =>
  ({
    ReferralVisit: factory({ name: "referrals/visits", model: ReferralVisit, moduleId: CoreModuleId.Referral }),
    ReferralAdminSummary: factory({
      name: "referrals/administration/summary",
      model: ReferralAdminSummary,
      moduleId: CoreModuleId.Referral,
      icon: GiftIcon,
    }),
    ReferralAdminReferrer: factory({
      name: "referrals/administration/referrers",
      model: ReferralAdminReferrer,
      moduleId: CoreModuleId.Referral,
      icon: GiftIcon,
    }),
    ReferralAdminReferral: factory({
      name: "referrals/administration/referrals",
      model: ReferralAdminReferral,
      moduleId: CoreModuleId.Referral,
      icon: GiftIcon,
    }),
  }) satisfies Record<string, ModuleWithPermissions>;
