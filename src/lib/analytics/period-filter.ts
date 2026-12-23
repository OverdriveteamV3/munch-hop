import type { AnalyticsDateRange, AnalyticsPeriodPreset } from "@/types/financial-analytics";

export type { AnalyticsDateRange, AnalyticsPeriodPreset };

export const DEMO_REFERENCE_END = new Date("2025-12-23T23:59:59Z");

export function rangeForPreset(
  preset: AnalyticsPeriodPreset,
  custom?: { start: string; end: string },
): AnalyticsDateRange {
  const end = DEMO_REFERENCE_END;
  const start = new Date(end);
  if (preset === "7d") start.setUTCDate(start.getUTCDate() - 6);
  else if (preset === "30d") start.setUTCDate(start.getUTCDate() - 29);
  else if (preset === "90d") start.setUTCDate(start.getUTCDate() - 89);
  else if (custom) {
    return {
      startIso: custom.start,
      endIso: custom.end,
      label: "Custom range",
    };
  } else start.setUTCDate(start.getUTCDate() - 29);

  return {
    startIso: start.toISOString(),
    endIso: end.toISOString(),
    label: preset === "7d" ? "Last 7 days" : preset === "90d" ? "Last 90 days" : "Last 30 days",
  };
}

export function comparisonRange(range: AnalyticsDateRange): AnalyticsDateRange {
  const start = new Date(range.startIso).getTime();
  const end = new Date(range.endIso).getTime();
  const span = end - start;
  const compEnd = new Date(start - 1);
  const compStart = new Date(compEnd.getTime() - span);
  return {
    startIso: compStart.toISOString(),
    endIso: compEnd.toISOString(),
    label: "Prior period",
  };
}

export function orderInRange(createdAt: string, range: AnalyticsDateRange): boolean {
  const t = new Date(createdAt).getTime();
  return t >= new Date(range.startIso).getTime() && t <= new Date(range.endIso).getTime();
}