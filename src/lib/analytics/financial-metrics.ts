import { orderInRange, type AnalyticsDateRange } from "@/lib/analytics/period-filter";
import { isCompletedStatus } from "@/lib/orders/transitions";
import type { MerchantAdminProfile } from "@/types/admin-platform";
import type {
  FinancialResults,
  MerchantSettlementSplit,
  PlatformExpenseBreakdown,
  PlatformRevenueBreakdown,
} from "@/types/financial-analytics";
import type { LedgerJournalEntry } from "@/types/financial";
import type { CustomerOrder } from "@/types/orders";
import type { PurchaseTransaction } from "@/types/financial";

const ILLUSTRATIVE_SUBSCRIPTION_CENTS_PER_MERCHANT = 4_900;
const ILLUSTRATIVE_FEATURED_CENTS = 1_200;

function sumLedger(
  ledger: LedgerJournalEntry[],
  account: LedgerJournalEntry["lines"][0]["account"],
  range?: AnalyticsDateRange,
): number {
  let total = 0;
  for (const entry of ledger) {
    if (range && !orderInRange(entry.postedAt, range)) continue;
    for (const line of entry.lines) {
      if (line.account !== account) continue;
      total += line.creditCents - line.debitCents;
    }
  }
  return total;
}

function ordersInRange(orders: CustomerOrder[], range: AnalyticsDateRange) {
  return orders.filter((o) => orderInRange(o.createdAt, range));
}

export function computePlatformRevenue(input: {
  orders: CustomerOrder[];
  range: AnalyticsDateRange;
  commissionPercent: number;
  activeMerchants: number;
  merchantProfiles: Record<string, MerchantAdminProfile>;
}): PlatformRevenueBreakdown {
  const scoped = ordersInRange(input.orders, input.range);
  const completed = scoped.filter((o) => isCompletedStatus(o.status));
  const gmv = completed.reduce((s, o) => s + o.pricing.merchandiseSubtotalCents, 0);
  const deliveryFeeRevenueCents = scoped.reduce(
    (s, o) => s + o.pricing.deliveryFeeCents,
    0,
  );
  const serviceFeeRevenueCents = scoped.reduce(
    (s, o) => s + o.pricing.serviceFeeCents,
    0,
  );
  let commissionEligibleCents = 0;
  for (const o of completed) {
    const profile = input.merchantProfiles[o.merchantId];
    const model = profile?.operatingModel ?? "direct_integration";
    if (model === "direct_integration" || model === "assisted_shopping") {
      commissionEligibleCents += o.pricing.merchandiseSubtotalCents;
    }
  }
  const merchantCommissionRevenueCents = Math.round(
    commissionEligibleCents * (input.commissionPercent / 100),
  );
  const merchantSubscriptionRevenueCents =
    input.activeMerchants * ILLUSTRATIVE_SUBSCRIPTION_CENTS_PER_MERCHANT;
  const featuredPlacementRevenueCents =
    Math.min(6, input.activeMerchants) * ILLUSTRATIVE_FEATURED_CENTS;

  const totalPlatformRevenueCents =
    deliveryFeeRevenueCents +
    serviceFeeRevenueCents +
    merchantCommissionRevenueCents +
    merchantSubscriptionRevenueCents +
    featuredPlacementRevenueCents;

  return {
    grossMerchandiseVolumeCents: gmv,
    deliveryFeeRevenueCents,
    serviceFeeRevenueCents,
    merchantCommissionRevenueCents,
    merchantSubscriptionRevenueCents,
    featuredPlacementRevenueCents,
    totalPlatformRevenueCents,
  };
}

export function computePlatformExpenses(input: {
  orders: CustomerOrder[];
  ledger: LedgerJournalEntry[];
  range: AnalyticsDateRange;
  fixedOverheadCents: number;
}): PlatformExpenseBreakdown {
  const scoped = ordersInRange(input.orders, input.range);
  const orderCount = Math.max(1, scoped.length);
  let courierCompensationCents = sumLedger(input.ledger, "expense:courier_pay", input.range);
  let auditorCompensationCents = sumLedger(input.ledger, "expense:auditor_pay", input.range);
  if (courierCompensationCents === 0) {
    courierCompensationCents = orderCount * 850;
  }
  if (auditorCompensationCents === 0) {
    auditorCompensationCents = Math.round(orderCount * 0.15 * 3200);
  }
  const grossPayments = scoped.reduce((s, o) => s + o.pricing.totalCents, 0);
  const paymentProcessingCents = Math.round(grossPayments * 0.029);
  const cardIssuingCents = orderCount * 45;
  const refundLossesCents =
    sumLedger(input.ledger, "expense:refunds", input.range) ||
    scoped
      .filter((o) => ["refunded", "refund_pending"].includes(o.status))
      .reduce((s, o) => s + o.pricing.merchandiseSubtotalCents, 0);
  const promotionalDiscountsCents = scoped.reduce(
    (s, o) => s + o.pricing.discountCents,
    0,
  );
  const insuranceAllocationCents = Math.round(orderCount * 35);
  const operatingOverheadCents = input.fixedOverheadCents;
  const totalExpensesCents =
    courierCompensationCents +
    auditorCompensationCents +
    paymentProcessingCents +
    cardIssuingCents +
    refundLossesCents +
    promotionalDiscountsCents +
    insuranceAllocationCents +
    operatingOverheadCents;

  return {
    courierCompensationCents,
    auditorCompensationCents,
    paymentProcessingCents,
    cardIssuingCents,
    refundLossesCents,
    promotionalDiscountsCents,
    insuranceAllocationCents,
    operatingOverheadCents,
    totalExpensesCents,
  };
}

export function computeFinancialResults(
  revenue: PlatformRevenueBreakdown,
  expenses: PlatformExpenseBreakdown,
  orderCount: number,
): FinancialResults {
  const n = Math.max(1, orderCount);
  const variableExpenses =
    expenses.totalExpensesCents - expenses.operatingOverheadCents;
  const totalContributionCents = revenue.totalPlatformRevenueCents - variableExpenses;
  return {
    revenuePerOrderCents: Math.round(revenue.totalPlatformRevenueCents / n),
    variableCostPerOrderCents: Math.round(variableExpenses / n),
    contributionPerOrderCents: Math.round(totalContributionCents / n),
    totalContributionCents,
    operatingExpensesCents: expenses.operatingOverheadCents,
    estimatedOperatingProfitCents:
      totalContributionCents - expenses.operatingOverheadCents,
  };
}

export function computeSettlementSplit(input: {
  orders: CustomerOrder[];
  range: AnalyticsDateRange;
  ledger: LedgerJournalEntry[];
  cardTransactions: PurchaseTransaction[];
  merchantProfiles: Record<string, MerchantAdminProfile>;
}): MerchantSettlementSplit {
  const scoped = ordersInRange(input.orders, input.range);
  const merchandisePassThroughCents = scoped.reduce(
    (s, o) => s + o.pricing.merchandiseSubtotalCents,
    0,
  );
  const tipsPassThroughCents = scoped.reduce((s, o) => s + o.pricing.tipCents, 0);

  let directSettlementsCents = sumLedger(
    input.ledger,
    "liabilities:merchant_payable",
    input.range,
  );
  if (directSettlementsCents === 0) {
    for (const o of scoped.filter((o) => isCompletedStatus(o.status))) {
      const profile = input.merchantProfiles[o.merchantId];
      if (profile?.operatingModel !== "assisted_shopping") {
        directSettlementsCents += Math.round(o.pricing.merchandiseSubtotalCents * 0.92);
      }
    }
  }

  const assistedPurchasesCents = input.cardTransactions
    .filter((t) => orderInRange(t.createdAt, input.range))
    .reduce((s, t) => s + t.amountCents, 0);

  return {
    assistedPurchasesCents,
    directSettlementsCents,
    merchandisePassThroughCents,
    tipsPassThroughCents,
  };
}