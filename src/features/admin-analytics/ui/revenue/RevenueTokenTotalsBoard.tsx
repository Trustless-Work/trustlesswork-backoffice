"use client";

import { CoinsIcon } from "lucide-react";
import { NoData } from "@/components/shared/NoData";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DashboardCard,
  DashboardCardTitle,
} from "@/components/dashboard/dashboard-card";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { RevenueAssetAmount } from "@/features/admin-analytics/ui/RevenueAssetAmount";
import { RevenueTokenTotalsBoardSkeleton } from "@/features/admin-analytics/ui/revenue/RevenueTokenTotalsBoardSkeleton";
import type { RevenueTokenTotal } from "@/features/admin-analytics/types/analytics.types";
import {
  formatEscrowCountLabel,
  resolveAssetSymbol,
} from "@/features/admin-analytics/utils/revenue.util";

type RevenueTokenTotalsBoardProps = {
  totals: readonly RevenueTokenTotal[];
  isLoading?: boolean;
  errorMessage?: string | null;
  title?: string;
  emptyTitle?: string;
  emptyDescription?: string;
};

export const RevenueTokenTotalsBoard = ({
  totals,
  isLoading = false,
  errorMessage = null,
  title = "Revenue by token",
  emptyTitle = "No revenue yet",
  emptyDescription = "Attributed platform fees will appear here once escrows release.",
}: RevenueTokenTotalsBoardProps) => {
  if (isLoading) {
    return (
      <DashboardCard className="gap-4">
        <DashboardCardTitle>{title}</DashboardCardTitle>
        <RevenueTokenTotalsBoardSkeleton />
      </DashboardCard>
    );
  }

  if (errorMessage) {
    return (
      <DashboardCard className="gap-4">
        <DashboardCardTitle>{title}</DashboardCardTitle>
        <p className="text-pretty text-muted-foreground text-sm">{errorMessage}</p>
      </DashboardCard>
    );
  }

  if (totals.length === 0) {
    return (
      <DashboardCard className="gap-4">
        <DashboardCardTitle>{title}</DashboardCardTitle>
        <NoData
          icon={CoinsIcon}
          title={emptyTitle}
          description={emptyDescription}
        />
      </DashboardCard>
    );
  }

  return (
    <DashboardCard className="gap-4">
      <DashboardCardTitle>{title}</DashboardCardTitle>

      <div className="flex flex-col gap-3 md:hidden">
        {totals.map((total) => {
          const symbol = resolveAssetSymbol(total.asset);
          return (
            <Card key={total.asset.address}>
              <CardHeader className="flex flex-row items-start justify-between gap-3 pb-3">
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate text-sm font-medium">
                    {symbol}
                    {!total.asset.resolved ? "*" : ""}
                  </p>
                  <p className="text-muted-foreground text-xs tabular-nums">
                    {formatEscrowCountLabel(total.escrowCount)}
                  </p>
                </div>
                <RevenueAssetAmount
                  align="right"
                  amount={total.feeAmount}
                  asset={total.asset}
                  emphasis
                  size="md"
                />
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-muted-foreground text-xs">Released</span>
                  <RevenueAssetAmount
                    amount={total.releasedAmount}
                    asset={total.asset}
                    size="sm"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-muted-foreground text-xs">
                    Platform fee
                  </span>
                  <RevenueAssetAmount
                    amount={total.feeAmount}
                    asset={total.asset}
                    size="sm"
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Token</TableHead>
              <TableHead>Platform fee</TableHead>
              <TableHead>Released</TableHead>
              <TableHead className="text-right">Escrows</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {totals.map((total) => {
              const symbol = resolveAssetSymbol(total.asset);
              return (
                <TableRow key={total.asset.address}>
                  <TableCell className="font-medium">
                    {symbol}
                    {!total.asset.resolved ? (
                      <span className="text-muted-foreground text-xs"> *</span>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <RevenueAssetAmount
                      amount={total.feeAmount}
                      asset={total.asset}
                      emphasis
                      size="sm"
                    />
                  </TableCell>
                  <TableCell>
                    <RevenueAssetAmount
                      amount={total.releasedAmount}
                      asset={total.asset}
                      size="sm"
                    />
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {total.escrowCount}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </DashboardCard>
  );
};
