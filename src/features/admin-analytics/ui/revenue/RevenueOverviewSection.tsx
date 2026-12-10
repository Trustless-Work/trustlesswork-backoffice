"use client";

import { Building2Icon, GaugeIcon } from "lucide-react";
import { StatGrid } from "@/components/dashboard/stat-grid";
import { formatInteger } from "@/helpers/chart-format.helper";
import { AnalyticsSection } from "@/features/admin-analytics/ui/AnalyticsSection";
import { TopOrganizationsCard } from "@/features/admin-analytics/ui/revenue/TopOrganizationsCard";
import { RevenueTokenTotalsBoard } from "@/features/admin-analytics/ui/revenue/RevenueTokenTotalsBoard";
import {
  formatEventTypeLabel,
  formatFeeBpsPercent,
} from "@/features/admin-analytics/utils/revenue.util";
import type {
  RevenueEventType,
  RevenueTokenTotal,
  TopOrganization,
} from "@/features/admin-analytics/types/analytics.types";

type RevenueOverviewSectionProps = {
  feeBps?: number;
  eventsPending: boolean;
  eventsTotal: number;
  eventsErrorMessage?: string | null;
  eventType?: RevenueEventType;
  isAllTime: boolean;
  rangeTotals: readonly RevenueTokenTotal[];
  organizations: readonly TopOrganization[];
  isAllAssets: boolean;
  selectedAssetAddress: string | null;
};

export const RevenueOverviewSection = ({
  feeBps,
  eventsPending,
  eventsTotal,
  eventsErrorMessage = null,
  eventType,
  isAllTime,
  rangeTotals,
  organizations,
  isAllAssets,
  selectedAssetAddress,
}: RevenueOverviewSectionProps) => (
  <div className="grid grid-cols-1 gap-8 lg:grid-cols-[.6fr_.4fr] lg:gap-6 xl:gap-8">
    <AnalyticsSection
      description="Platform fee totals from the revenue events dataset for the selected range and filters — not summed from the ledger page."
      icon={GaugeIcon}
      title="Overview"
    >
      <div className="flex flex-col gap-4">
        <StatGrid
          columns={2}
          stats={[
            {
              label: "Platform fee rate",
              value: feeBps === undefined ? "—" : formatFeeBpsPercent(feeBps),
              delta: null,
              hint: "on released volume",
            },
            {
              label: "Revenue events",
              value: eventsPending ? "—" : formatInteger(eventsTotal),
              delta: null,
              hint: eventType
                ? `${formatEventTypeLabel(eventType)} only`
                : isAllTime
                  ? "all time"
                  : "in selected range",
            },
          ]}
        />
        <RevenueTokenTotalsBoard
          emptyDescription="No attributed revenue in the selected range."
          emptyTitle="No revenue in range"
          errorMessage={eventsErrorMessage}
          isLoading={eventsPending}
          title={
            isAllTime ? "Revenue all time by token" : "Fees in selected range"
          }
          totals={rangeTotals}
        />
      </div>
    </AnalyticsSection>

    <AnalyticsSection
      description="Organizations driving the most revenue."
      icon={Building2Icon}
      title="Leaders"
    >
      <TopOrganizationsCard
        isAllAssets={isAllAssets}
        organizations={organizations}
        selectedAssetAddress={selectedAssetAddress}
      />
    </AnalyticsSection>
  </div>
);
