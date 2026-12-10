"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChartColumnIcon,
  ChartPieIcon,
  CoinsIcon,
  ScrollTextIcon,
  SigmaIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ALL_ASSETS_VALUE } from "@/features/admin-analytics/constants/analytics-filters";
import {
  isAllTimeRange,
  type AnalyticsRange,
} from "@/features/admin-analytics/constants/analytics-range";
import {
  useEscrowAverages,
  useRevenueByToken,
  useRevenueEvents,
  useVolumeVsFees,
} from "@/features/admin-analytics/hooks/useAdminAnalytics";
import { resolveResponseGranularity } from "@/features/admin-analytics/utils/analytics-range.util";
import { AnalyticsSection } from "@/features/admin-analytics/ui/AnalyticsSection";
import { RevenueChartsSection } from "@/features/admin-analytics/ui/revenue/RevenueChartsSection";
import { RevenueAveragesSection } from "@/features/admin-analytics/ui/revenue/RevenueAveragesSection";
import {
  getDefaultVolumeVsFeesAssetKey,
  VolumeVsFeesChart,
} from "@/features/admin-analytics/ui/revenue/VolumeVsFeesChart";
import { RevenueLedgerSection } from "@/features/admin-analytics/ui/revenue/RevenueLedgerSection";
import { RevenueOverviewSection } from "@/features/admin-analytics/ui/revenue/RevenueOverviewSection";
import { RevenueTokenTotalsBoard } from "@/features/admin-analytics/ui/revenue/RevenueTokenTotalsBoard";
import {
  buildCategoryDonutSlices,
  buildCategoryLineSeries,
  buildRevenueChartSeries,
  buildTokenDonutSlices,
  hasUnresolvedAssets,
  hasUnresolvedTokenTotals,
  resolveAssetSymbol,
} from "@/features/admin-analytics/utils/revenue.util";
import type { RevenueFilters } from "@/features/admin-analytics/types/analytics-filters.types";
import { RevenueTabSkeleton } from "@/features/admin-analytics/ui/tabs/RevenueTabSkeleton";
import { listVolumeVsFeesAssets } from "@/features/admin-analytics/utils/volume-vs-fees.util";

const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

const EVENTS_PAGE_SIZE = 25;

type RevenueTabProps = {
  range: AnalyticsRange;
  filters: RevenueFilters;
};

export const RevenueTab = ({ range, filters }: RevenueTabProps) => {
  const [eventsOffset, setEventsOffset] = useState(0);
  const { asset: assetFilter, eventType, order, search, sort } = filters;
  const isAllTime = isAllTimeRange(range);
  const selectedAsset =
    assetFilter === ALL_ASSETS_VALUE ? undefined : assetFilter;

  const query = useRevenueByToken(range);
  const volumeQuery = useVolumeVsFees(range);
  const averagesQuery = useEscrowAverages(range);
  const eventsQuery = useRevenueEvents(range, {
    limit: EVENTS_PAGE_SIZE,
    offset: eventsOffset,
    eventType,
    sort,
    order,
    search: search || undefined,
    asset: selectedAsset,
  });
  // Canonical all-time board: no date window and no ledger filters — otherwise a
  // leftover testnet-only asset default (or any asset filter) zeros mainnet totals.
  const allTimeTotalsQuery = useRevenueEvents(
    range,
    {
      limit: 1,
      offset: 0,
      allTime: true,
    },
    { enabled: !isAllTime },
  );

  const buckets = useMemo(() => query.data?.data ?? [], [query.data?.data]);
  const rangeTotals = eventsQuery.data?.totals ?? [];
  const allTimeTotals = isAllTime
    ? rangeTotals
    : (allTimeTotalsQuery.data?.totals ?? []);
  const granularity = resolveResponseGranularity(
    query.data?.granularity,
    range.granularity,
  );

  const chartSeries = useMemo(
    () => buildRevenueChartSeries(buckets),
    [buckets],
  );
  const categoryLineSeries = useMemo(
    () => buildCategoryLineSeries(buckets),
    [buckets],
  );
  const categorySlices = useMemo(
    () => buildCategoryDonutSlices(buckets, CHART_COLORS),
    [buckets],
  );
  const tokenSlices = useMemo(
    () => buildTokenDonutSlices(buckets, CHART_COLORS),
    [buckets],
  );

  const tokenKeys = useMemo(
    () => [
      ...new Set(buckets.map((bucket) => resolveAssetSymbol(bucket.asset))),
    ],
    [buckets],
  );

  const chartConfig = useMemo(
    () =>
      Object.fromEntries(
        tokenKeys.map((token, index) => [
          token,
          {
            label: token,
            color: CHART_COLORS[index % CHART_COLORS.length],
          },
        ]),
      ),
    [tokenKeys],
  );

  const volumeAssetKey = useMemo(() => {
    if (!volumeQuery.data) {
      return null;
    }
    const assets = listVolumeVsFeesAssets(volumeQuery.data);
    const preferred = assets.find((key) => key.includes(assetFilter));
    return preferred ?? getDefaultVolumeVsFeesAssetKey(volumeQuery.data);
  }, [assetFilter, volumeQuery.data]);

  const feeBps = eventsQuery.data?.feeBps ?? query.data?.feeBps;
  const showUnresolved =
    hasUnresolvedTokenTotals(rangeTotals) ||
    hasUnresolvedTokenTotals(allTimeTotals) ||
    hasUnresolvedAssets(buckets);

  useEffect(() => {
    setEventsOffset(0);
  }, [
    range.granularity,
    range.periods,
    sort,
    order,
    search,
    assetFilter,
    eventType,
  ]);

  if (query.isPending) {
    return <RevenueTabSkeleton showAllTimeSection={!isAllTime} />;
  }

  const isAllAssets = assetFilter === ALL_ASSETS_VALUE;

  return (
    <div className="flex flex-col gap-8 md:gap-10">
      {query.errorMessage ? (
        <p className="text-pretty text-muted-foreground text-sm">
          {query.errorMessage}
        </p>
      ) : null}

      {showUnresolved ? (
        <Badge variant="outline">* unresolved token decimals</Badge>
      ) : null}

      {!isAllTime ? (
        <AnalyticsSection
          description="Canonical platform take across the full history (ignores the date range and ledger filters) — one figure per token, never summed across assets."
          icon={CoinsIcon}
          title="Revenue all time"
        >
          <RevenueTokenTotalsBoard
            emptyDescription="No attributed fees across the full history."
            emptyTitle="No all-time revenue"
            errorMessage={allTimeTotalsQuery.errorMessage}
            isLoading={allTimeTotalsQuery.isPending}
            title="Platform fees by token"
            totals={allTimeTotals}
          />
        </AnalyticsSection>
      ) : null}

      <RevenueOverviewSection
        eventType={eventType}
        eventsErrorMessage={eventsQuery.errorMessage}
        eventsPending={eventsQuery.isPending}
        eventsTotal={eventsQuery.data?.pagination.total ?? 0}
        feeBps={feeBps}
        isAllAssets={isAllAssets}
        isAllTime={isAllTime}
        organizations={eventsQuery.data?.topOrganizations ?? []}
        rangeTotals={rangeTotals}
        selectedAssetAddress={isAllAssets ? null : assetFilter}
      />

      <AnalyticsSection
        description="How fees break down by release path, category, and token over time."
        icon={ChartPieIcon}
        title="Fee mix"
      >
        <RevenueChartsSection
          categoryLineSeries={categoryLineSeries}
          categorySlices={categorySlices}
          chartConfig={chartConfig}
          chartSeries={chartSeries}
          granularity={granularity}
          tokenKeys={tokenKeys}
          tokenSlices={tokenSlices}
        />
      </AnalyticsSection>

      {volumeQuery.data && volumeAssetKey ? (
        <AnalyticsSection
          description="Created and released volume versus platform take over time."
          icon={ChartColumnIcon}
          title="Volume vs fees"
        >
          <VolumeVsFeesChart
            assetKey={volumeAssetKey}
            data={volumeQuery.data}
            granularity={granularity}
          />
        </AnalyticsSection>
      ) : null}

      {averagesQuery.data ? (
        <AnalyticsSection
          description="Creation and revenue averages use different escrow populations — do not divide fields across groups."
          icon={SigmaIcon}
          title="Averages"
        >
          <RevenueAveragesSection data={averagesQuery.data} />
        </AnalyticsSection>
      ) : null}

      <AnalyticsSection
        description="Dimmed rows are audit history — only attributing rows count toward revenue totals."
        icon={ScrollTextIcon}
        title="Revenue ledger"
      >
        <RevenueLedgerSection
          escrowTotal={eventsQuery.data?.escrowTotal ?? 0}
          errorMessage={eventsQuery.errorMessage}
          events={eventsQuery.data?.data ?? []}
          isLoading={eventsQuery.isPending}
          limit={EVENTS_PAGE_SIZE}
          offset={eventsOffset}
          total={eventsQuery.data?.pagination.total ?? 0}
          onPageChange={setEventsOffset}
        />
      </AnalyticsSection>
    </div>
  );
};
