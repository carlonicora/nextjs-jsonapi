import { render, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
// Loads the core barrel first, as the app does: the hooks reach it through the components barrel,
// which on its own resolves a model module before its base class (circular import).
import "../../../core";
import "../../../components";
import {
  AdminPaymentFields,
  useAdminCompanyPaymentTableStructure,
} from "../../../features/billing/admin-company/hooks/useAdminCompanyPaymentTableStructure";
import { StripeCouponCodeFields } from "../../../features/billing/stripe-coupon/data/stripe-coupon-code.fields";
import { StripeCouponFields } from "../../../features/billing/stripe-coupon/data/stripe-coupon.fields";
import { useStripeCouponCodeTableStructure } from "../../../features/billing/stripe-coupon/hooks/useStripeCouponCodeTableStructure";
import { useStripeCouponTableStructure } from "../../../features/billing/stripe-coupon/hooks/useStripeCouponTableStructure";
import { StripePriceFields } from "../../../features/billing/stripe-price/data/stripe-price.fields";
import { useStripePriceTableStructure } from "../../../features/billing/stripe-price/hooks/useStripePriceTableStructure";
import { StripeProductFields } from "../../../features/billing/stripe-product/data/stripe-product.fields";
import { useStripeProductTableStructure } from "../../../features/billing/stripe-product/hooks/useStripeProductTableStructure";
import { BlogCategoryFields, BlogPostFields } from "../../../features/blog/data";
import { useBlogCategoryTableStructure } from "../../../features/blog/hooks/useBlogCategoryTableStructure";
import { useBlogPostTableStructure } from "../../../features/blog/hooks/useBlogPostTableStructure";
import { CompanyFields } from "../../../features/company/data";
import { useCompanyTableStructure } from "../../../features/company/hooks/useCompanyTableStructure";
import { ContentFields } from "../../../features/content/data";
import { useContentTableStructure } from "../../../features/content/hooks/useContentTableStructure";
import { EmailAutomationEnrollmentFields } from "../../../features/email-automation/data/email-automation-enrollment.fields";
import { EmailAutomationFields } from "../../../features/email-automation/data/email-automation.fields";
import { useEmailAutomationEnrollmentTableStructure } from "../../../features/email-automation/hooks/useEmailAutomationEnrollmentTableStructure";
import { useEmailAutomationTableStructure } from "../../../features/email-automation/hooks/useEmailAutomationTableStructure";
import { EmailBlastFields } from "../../../features/email-blast/data/email-blast.fields";
import { useEmailBlastTableStructure } from "../../../features/email-blast/hooks/useEmailBlastTableStructure";
import { HowToFields } from "../../../features/how-to/data/HowToFields";
import { useHowToTableStructure } from "../../../features/how-to/hooks/useHowToTableStructure";
import { NotificationFields } from "../../../features/notification/data/notification.fields";
import { useNotificationTableStructure } from "../../../features/notification/hooks/useNotificationTableStructure";
import {
  ReferralAdminReferralFields,
  useReferralAdminReferralTableStructure,
} from "../../../features/referral/hooks/useReferralAdminReferralTableStructure";
import {
  ReferralAdminReferrerFields,
  useReferralAdminReferrerTableStructure,
} from "../../../features/referral/hooks/useReferralAdminReferrerTableStructure";
import { SkillFields } from "../../../features/skill/data/SkillFields";
import { useSkillTableStructure } from "../../../features/skill/hooks/useSkillTableStructure";
import { UserFields } from "../../../features/user/data";
import { useUserTableStructure } from "../../../features/user/hooks/useUserTableStructure";

const { onSort } = vi.hoisted(() => ({ onSort: vi.fn() }));

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key, useLocale: () => "en" }));
vi.mock("../../../features/user/contexts", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useCurrentUserContext: () => ({ currentUser: undefined, hasRole: () => false }),
}));
vi.mock("../../../features/billing/contexts/CouponContext", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useCouponContext: () => ({}),
}));
vi.mock("../../../features/blog/hooks/useBlogCategoryNames", () => ({ useBlogCategoryNames: () => () => "" }));
vi.mock("../../../features/notification/contexts/NotificationContext", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useNotificationContext: () => ({}),
}));

type Hook = (params: any) => { data: any[]; columns: any[] };

function columnsOf(hook: Hook, fields: Record<string, string>, params: Record<string, unknown> = {}) {
  const { result } = renderHook(() => hook({ data: [], fields: Object.values(fields), ...params }));
  return { data: result.current.data, byId: Object.fromEntries(result.current.columns.map((c) => [c.id, c])) };
}

const HINTS: [string, unknown, Record<string, string>, Record<string, string>][] = [
  ["admin company payments", useAdminCompanyPaymentTableStructure, AdminPaymentFields, { period: "label" }],
  ["coupon codes", useStripeCouponCodeTableStructure, StripeCouponCodeFields, { places: "label", automatic: "label" }],
  ["coupons", useStripeCouponTableStructure, StripeCouponFields, { places: "label", codes: "label" }],
  ["prices", useStripePriceTableStructure, StripePriceFields, { token: "label" }],
  ["products", useStripeProductTableStructure, StripeProductFields, { prices: "label" }],
  ["blog categories", useBlogCategoryTableStructure, BlogCategoryFields, { languages: "label" }],
  ["blog posts", useBlogPostTableStructure, BlogPostFields, { languages: "label" }],
  [
    "companies",
    useCompanyTableStructure,
    CompanyFields,
    { subscriptionStatus: "corner", createdAt: "label", subscriptionNextAt: "label" },
  ],
  ["contents", useContentTableStructure, ContentFields, { relevance: "label", createdAt: "label", updatedAt: "label" }],
  ["users", useUserTableStructure, UserFields, { relevance: "label" }],
  [
    "email automation enrollments",
    useEmailAutomationEnrollmentTableStructure,
    EmailAutomationEnrollmentFields,
    { currentStep: "label", sentCount: "label" },
  ],
  [
    "email automations",
    useEmailAutomationTableStructure,
    EmailAutomationFields,
    { steps: "label", active: "label", completed: "label", unsubscribed: "label" },
  ],
  [
    "email blasts",
    useEmailBlastTableStructure,
    EmailBlastFields,
    { sent: "label", failed: "label", unsubscribed: "label" },
  ],
  ["how-tos", useHowToTableStructure, HowToFields, { pages: "label", createdAt: "label", updatedAt: "label" }],
  ["notifications", useNotificationTableStructure, NotificationFields, { icon: "leading", description: "title" }],
  ["referrals", useReferralAdminReferralTableStructure, ReferralAdminReferralFields, { credits: "label" }],
  [
    "referrers",
    useReferralAdminReferrerTableStructure,
    ReferralAdminReferrerFields,
    {
      referrer: "title",
      rank: "label",
      visits: "label",
      invites: "label",
      signups: "label",
      paying: "label",
      conversion: "label",
      credits: "label",
    },
  ],
  ["skills", useSkillTableStructure, SkillFields, { isEnabled: "label" }],
];

describe("phone hints of the library's lists", () => {
  it.each(HINTS)("%s", (_name, hook, fields, expected) => {
    const { byId } = columnsOf(hook as Hook, fields);
    const checkboxId = Object.keys(byId).find((id) => id.endsWith("Id") && byId[id].header === "");
    const hints = Object.fromEntries(
      Object.values(byId)
        // The selection checkbox is leading in every list: `cellId` sets it, not the list.
        .filter((column) => column.meta?.phone && column.id !== checkboxId)
        .map((column) => [column.id, column.meta.phone]),
    );
    expect(hints).toEqual(expected);
  });

  it("keeps the meta a column already had", () => {
    const notifications = columnsOf(useNotificationTableStructure as Hook, NotificationFields).byId;
    expect(notifications.icon.meta.className).toBe("w-20");
    const referrals = columnsOf(useReferralAdminReferralTableStructure as Hook, ReferralAdminReferralFields).byId;
    expect(referrals.credits.meta).toMatchObject({ className: "text-end", sortFields: ["tokensAwarded"] });
  });
});

describe("phone hints of the referrers ranking", () => {
  const SORTS = ["invites", "signups", "paying", "conversion", "credits"];
  const hook = useReferralAdminReferrerTableStructure as Hook;

  beforeEach(() => {
    onSort.mockClear();
  });

  it.each(SORTS)("feeds the sort menu with %s", (sort) => {
    const label = `referral.admin.referrers.columns.${sort}`;
    const other = SORTS.find((candidate) => candidate !== sort);

    const active = columnsOf(hook, ReferralAdminReferrerFields, { context: { sort, onSort } }).byId[sort].meta;
    expect(active.className).toBe("text-end");
    expect(active.phoneLabel).toBe(label);
    expect(active.phoneSort.label).toBe(label);
    expect(active.phoneSort.direction).toBe("desc");

    const idle = columnsOf(hook, ReferralAdminReferrerFields, { context: { sort: other, onSort } }).byId[sort].meta;
    expect(idle.phoneSort.direction).toBeUndefined();

    idle.phoneSort.onSelect();
    expect(onSort).toHaveBeenCalledExactlyOnceWith(sort);
  });

  it("makes the row inert: the title's only button copies the email address", () => {
    const { data, byId } = columnsOf(hook, ReferralAdminReferrerFields, {
      data: [{ id: "r1", name: "Ada", email: "ada@example.com" }],
    });
    const { container } = render(<>{byId.referrer.cell({ row: { original: data[0] } })}</>);
    expect(container.querySelector('[data-phone-tap="none"] button')).not.toBeNull();
  });
});
