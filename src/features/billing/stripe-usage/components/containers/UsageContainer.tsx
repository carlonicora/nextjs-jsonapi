"use client";

import { useTranslations } from "next-intl";
import { Activity } from "lucide-react";
import { useEffect, useState } from "react";
import { StripeSubscriptionInterface, StripeSubscriptionService } from "../../../stripe-subscription";
import { MeterInterface, MeterSummaryInterface } from "../../data/stripe-usage.interface";
import { StripeUsageService } from "../../data/stripe-usage.service";
import { UsageSummaryCards } from "../widgets/UsageSummaryCards";

export function UsageContainer() {
  const t = useTranslations();
  const [meters, setMeters] = useState<MeterInterface[]>([]);
  const [summaries, setSummaries] = useState<Record<string, MeterSummaryInterface | null>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [subscriptions, setSubscriptions] = useState<StripeSubscriptionInterface[]>([]);

  useEffect(() => {
    loadUsageData();
  }, []);

  const loadUsageData = async () => {
    setLoading(true);

    try {
      // First, check if there are any metered subscriptions
      const fetchedSubscriptions = await StripeSubscriptionService.listSubscriptions();
      setSubscriptions(fetchedSubscriptions);

      const hasMeteredSubscriptions = fetchedSubscriptions.some((sub) => sub.price?.recurring?.usageType === "metered");

      if (!hasMeteredSubscriptions) {
        setLoading(false);
        return;
      }

      // Load meters
      const fetchedMeters = await StripeUsageService.listMeters();
      setMeters(fetchedMeters);

      // Load summaries for each meter (current month)
      const summariesMap: Record<string, MeterSummaryInterface | null> = {};
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

      for (const meter of fetchedMeters) {
        try {
          const meterSummaries = await StripeUsageService.getMeterSummaries({
            meterId: meter.id,
            startTime: startOfMonth,
            endTime: endOfMonth,
          });
          // Use the first (most recent) summary
          summariesMap[meter.id] = meterSummaries.length > 0 ? meterSummaries[0] : null;
        } catch (error) {
          console.error(`[UsageContainer] Failed to load summaries for meter ${meter.id}:`, error);
          summariesMap[meter.id] = null;
        }
      }

      setSummaries(summariesMap);
    } catch (error) {
      console.error("[UsageContainer] Failed to load usage data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Check if there are any metered subscriptions
  const hasMeteredSubscriptions = subscriptions.some((sub) => sub.price?.recurring?.usageType === "metered");

  // Don't render if no metered subscriptions
  if (!loading && !hasMeteredSubscriptions) {
    return null;
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-muted-foreground">{t("billing.ui.usage.loading")}</p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-y-6">
      {/* Header */}
      <div className="flex items-center gap-x-3">
        <Activity className="h-8 w-8" />
        <h1 className="text-[color:var(--title-color,var(--primary))] text-3xl font-semibold">
          {t("billing.ui.usage.title")}
        </h1>
      </div>

      {/* Empty State */}
      {meters.length === 0 && (
        <div className="bg-muted/50 flex flex-col items-center justify-center gap-y-4 rounded-lg border-2 border-dashed border-gray-300 p-12">
          <Activity className="text-muted-foreground h-16 w-16" />
          <div className="text-center">
            <h3 className="mb-2 text-sm font-medium">{t("billing.ui.usage.empty_title")}</h3>
            <p className="text-muted-foreground">{t("billing.ui.usage.empty_description")}</p>
          </div>
        </div>
      )}

      {/* Usage Summary Cards */}
      {meters.length > 0 && <UsageSummaryCards meters={meters} summaries={summaries} />}
    </div>
  );
}
