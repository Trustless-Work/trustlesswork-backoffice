import type { AnalyticsRange } from "@/features/admin-analytics/constants/analytics-range";
import type { AnalyticsGranularity } from "@/features/admin-analytics/types/analytics.types";

export type UtcRangeBounds = {
  readonly from?: string;
  readonly to?: string;
};

function startOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

function startOfUtcMonth(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

function startOfUtcWeek(date: Date): Date {
  const day = date.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(date);
  monday.setUTCDate(date.getUTCDate() + diff);
  return startOfUtcDay(monday);
}

function shiftUtcMonths(date: Date, delta: number): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + delta, 1),
  );
}

function shiftUtcDays(date: Date, delta: number): Date {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + delta);
  return next;
}

/** Inclusive UTC bounds aligned to the selected analytics range. Empty for all time. */
export function getUtcRangeBounds(range: AnalyticsRange): UtcRangeBounds {
  if (range.periods === null) {
    return {};
  }

  const periods = range.periods;
  const now = new Date();
  const to = now.toISOString();

  if (range.granularity === "month") {
    const start = shiftUtcMonths(startOfUtcMonth(now), -(periods - 1));
    return { from: start.toISOString(), to };
  }

  if (range.granularity === "week") {
    const start = shiftUtcDays(startOfUtcWeek(now), -7 * (periods - 1));
    return { from: start.toISOString(), to };
  }

  const start = shiftUtcDays(startOfUtcDay(now), -(periods - 1));
  return { from: start.toISOString(), to };
}

export function resolveResponseGranularity(
  responseGranularity: AnalyticsGranularity | undefined,
  fallback: AnalyticsGranularity,
): AnalyticsGranularity {
  return responseGranularity ?? fallback;
}

export function seriesParams(
  range: AnalyticsRange,
): Record<string, string | number> {
  if (range.periods === null) {
    return {
      granularity: range.granularity,
      all: "true",
    };
  }

  return {
    granularity: range.granularity,
    periods: range.periods,
  };
}

export function rangeParams(range: AnalyticsRange): UtcRangeBounds {
  return getUtcRangeBounds(range);
}
