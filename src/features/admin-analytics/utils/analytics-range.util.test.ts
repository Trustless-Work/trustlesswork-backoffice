import { describe, expect, it, vi, afterEach } from "vitest";
import {
  getUtcRangeBounds,
  rangeParams,
  seriesParams,
} from "@/features/admin-analytics/utils/analytics-range.util";

describe("analytics-range.util", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("omits bounds for all-time ranges", () => {
    expect(
      getUtcRangeBounds({ granularity: "month", periods: null }),
    ).toEqual({});
    expect(rangeParams({ granularity: "month", periods: null })).toEqual({});
  });

  it("sends all=true for all-time series params", () => {
    expect(seriesParams({ granularity: "month", periods: null })).toEqual({
      granularity: "month",
      all: "true",
    });
  });

  it("keeps bounded series params", () => {
    expect(seriesParams({ granularity: "day", periods: 7 })).toEqual({
      granularity: "day",
      periods: 7,
    });
  });

  it("builds inclusive month bounds for a bounded range", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-05-15T12:00:00.000Z"));

    const bounds = getUtcRangeBounds({ granularity: "month", periods: 3 });
    expect(bounds.from).toBe("2026-03-01T00:00:00.000Z");
    expect(bounds.to).toBe("2026-05-15T12:00:00.000Z");
  });
});
