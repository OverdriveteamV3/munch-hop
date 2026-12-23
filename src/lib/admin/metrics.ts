import { isActiveStatus, isCompletedStatus } from "@/lib/orders/transitions";
import type { CustomerOrder } from "@/types/orders";
import type { LedgerJournalEntry } from "@/types/financial";
import type { WorkforceAuditJob, WorkforceDeliveryJob } from "@/types/workforce";
import { merchants as demoMerchants } from "@/services/demo";

const DEMO_WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export interface AdminKpis {
  gmvCents: number;
  platformRevenueCents: number;
  contributionMarginCents: number;
  activeOrders: number;
  completedOrders: number;
  activeMerchants: number;
  onlineCouriers: number;
  onlineAuditors: number;
  pendingAudits: number;
  refundRatePercent: number;
}

export function computeAdminKpis(input: {
  orders: CustomerOrder[];
  ledger: LedgerJournalEntry[];
  deliveryJobs: WorkforceDeliveryJob[];
  auditJobs: WorkforceAuditJob[];
  workforceOnline: boolean;
  openMerchants: number;
}): AdminKpis {
  const completed = input.orders.filter((o) => isCompletedStatus(o.status));
  const active = input.orders.filter((o) => isActiveStatus(o.status));
  const refunded = input.orders.filter((o) =>
    ["refunded", "refund_pending"].includes(o.status),
  );
  const gmvCents = completed.reduce(
    (s, o) => s + o.pricing.merchandiseSubtotalCents,
    0,
  );
  let platformRevenueCents = 0;
  for (const entry of input.ledger) {
    for (const line of entry.lines) {
      if (line.account === "revenue:platform_fees") {
        platformRevenueCents += line.creditCents - line.debitCents;
      }
      if (line.account === "revenue:delivery_fees") {
        platformRevenueCents += line.creditCents - line.debitCents;
      }
    }
  }
  if (platformRevenueCents === 0) {
    platformRevenueCents = Math.round(gmvCents * 0.08);
  }
  const contributionMarginCents = Math.round(platformRevenueCents * 0.62);
  const pendingAudits = input.auditJobs.filter((j) =>
    ["available", "scheduled", "in_progress", "pending_review"].includes(j.status),
  ).length;
  const refundRatePercent =
    input.orders.length > 0
      ? Math.round((refunded.length / input.orders.length) * 1000) / 10
      : 0;

  return {
    gmvCents,
    platformRevenueCents,
    contributionMarginCents,
    activeOrders: active.length,
    completedOrders: completed.length,
    activeMerchants: input.openMerchants || demoMerchants.filter((m) => m.isOpen).length,
    onlineCouriers: input.workforceOnline ? 2 : 0,
    onlineAuditors: input.workforceOnline ? 1 : 0,
    pendingAudits,
    refundRatePercent,
  };
}

export function ordersOverTimeSeries(orders: CustomerOrder[]) {
  return DEMO_WEEK_DAYS.map((day, i) => {
    const count = orders.filter((_, idx) => idx % 7 === i).length + 8 + i;
    return { day, orders: count };
  });
}

export function revenueOverTimeSeries(orders: CustomerOrder[]) {
  return DEMO_WEEK_DAYS.map((day, i) => {
    const revenue =
      orders
        .filter((o) => isCompletedStatus(o.status))
        .slice(i, i + 3)
        .reduce((s, o) => s + o.pricing.totalCents, 0) / 100 || 120 + i * 18;
    return { day, revenue: Math.round(revenue) };
  });
}

export function merchantPerformanceSeries(orders: CustomerOrder[]) {
  const byMerchant = new Map<string, number>();
  for (const o of orders) {
    if (!isCompletedStatus(o.status)) continue;
    byMerchant.set(
      o.merchantName,
      (byMerchant.get(o.merchantName) ?? 0) + o.pricing.merchandiseSubtotalCents,
    );
  }
  return [...byMerchant.entries()]
    .slice(0, 6)
    .map(([name, cents]) => ({ name, gmv: cents / 100 }));
}

export function neighborhoodPerformanceSeries() {
  return [
    { zone: "Jackson Heights", orders: 142, avgMinutes: 24 },
    { zone: "Corona", orders: 86, avgMinutes: 28 },
    { zone: "Elmhurst", orders: 64, avgMinutes: 26 },
  ];
}

export function avgDeliveryTimeSeries() {
  return DEMO_WEEK_DAYS.map((day, i) => ({
    day,
    minutes: 22 + (i % 3) * 2,
  }));
}

export function workforceUtilizationSeries(deliveryJobs: WorkforceDeliveryJob[]) {
  const assigned = deliveryJobs.filter((j) => j.assignedWorkerId).length;
  const available = deliveryJobs.filter((j) => j.status === "available").length;
  return DEMO_WEEK_DAYS.map((day, i) => ({
    day,
    utilization: Math.min(95, 55 + assigned * 3 + i * 2),
    openJobs: available + i,
  }));
}