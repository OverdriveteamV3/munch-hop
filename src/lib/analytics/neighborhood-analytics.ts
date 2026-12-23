import { orderInRange, type AnalyticsDateRange } from "@/lib/analytics/period-filter";
import { isCompletedStatus } from "@/lib/orders/transitions";
import type { CustomerOrder } from "@/types/orders";
import type { Merchant } from "@/types/domain";
import type { WorkforceDeliveryJob } from "@/types/workforce";

export interface ZoneAnalyticsRow {
  zoneId: string;
  zoneName: string;
  orders: number;
  revenueCents: number;
  contributionCents: number;
  merchantDensity: number;
  customerDensity: number;
  workerUtilizationPercent: number;
  avgDeliveryMinutes: number;
  repeatPurchaseRatePercent: number;
}

export function computeZoneAnalytics(input: {
  orders: CustomerOrder[];
  range: AnalyticsDateRange;
  merchants: Merchant[];
  deliveryJobs: WorkforceDeliveryJob[];
  priorRange: AnalyticsDateRange;
}): ZoneAnalyticsRow[] {
  const zones = new Map<string, ZoneAnalyticsRow>();
  for (const m of input.merchants) {
    if (!zones.has(m.zoneId)) {
      zones.set(m.zoneId, {
        zoneId: m.zoneId,
        zoneName: m.zoneId.replace("zone-", "").replaceAll("-", " "),
        orders: 0,
        revenueCents: 0,
        contributionCents: 0,
        merchantDensity: 0,
        customerDensity: 0,
        workerUtilizationPercent: 0,
        avgDeliveryMinutes: 24,
        repeatPurchaseRatePercent: 0,
      });
    }
    const row = zones.get(m.zoneId)!;
    row.merchantDensity += 1;
  }

  const scoped = input.orders.filter((o) => orderInRange(o.createdAt, input.range));
  const customersByZone = new Map<string, Set<string>>();

  for (const o of scoped) {
    const merchant = input.merchants.find((m) => m.id === o.merchantId);
    const zoneId = merchant?.zoneId ?? "zone-jackson-heights";
    const row = zones.get(zoneId) ?? zones.values().next().value!;
    row.orders += 1;
    const platformRev =
      o.pricing.deliveryFeeCents +
      o.pricing.serviceFeeCents +
      Math.round(o.pricing.merchandiseSubtotalCents * 0.08);
    row.revenueCents += platformRev;
    row.contributionCents += Math.round(platformRev * 0.58);
    if (!customersByZone.has(zoneId)) customersByZone.set(zoneId, new Set());
    customersByZone.get(zoneId)!.add(o.customerId);
  }

  const assigned = input.deliveryJobs.filter((j) => j.assignedWorkerId).length;
  const util = Math.min(95, 40 + assigned * 8);

  for (const row of zones.values()) {
    row.customerDensity = customersByZone.get(row.zoneId)?.size ?? 0;
    row.workerUtilizationPercent = util;
    row.avgDeliveryMinutes = 22 + row.merchantDensity;
    const repeat = scoped.filter(
      (o) =>
        isCompletedStatus(o.status) &&
        input.merchants.find((m) => m.id === o.merchantId)?.zoneId === row.zoneId,
    );
    const unique = new Set(repeat.map((o) => o.customerId));
    row.repeatPurchaseRatePercent =
      unique.size > 0 ? Math.round((repeat.length / unique.size - 1) * 100) : 0;
    if (row.repeatPurchaseRatePercent < 0) row.repeatPurchaseRatePercent = 0;
  }

  return [...zones.values()];
}