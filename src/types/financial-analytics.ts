/** Admin financial analytics & BI (demo / illustrative). */

export type AnalyticsPeriodPreset = "7d" | "30d" | "90d" | "custom";

export interface AnalyticsDateRange {
  startIso: string;
  endIso: string;
  label: string;
}

export interface MerchantSettlementSplit {
  assistedPurchasesCents: number;
  directSettlementsCents: number;
  merchandisePassThroughCents: number;
  tipsPassThroughCents: number;
}

export interface PlatformRevenueBreakdown {
  grossMerchandiseVolumeCents: number;
  deliveryFeeRevenueCents: number;
  serviceFeeRevenueCents: number;
  merchantCommissionRevenueCents: number;
  merchantSubscriptionRevenueCents: number;
  featuredPlacementRevenueCents: number;
  totalPlatformRevenueCents: number;
}

export interface PlatformExpenseBreakdown {
  courierCompensationCents: number;
  auditorCompensationCents: number;
  paymentProcessingCents: number;
  cardIssuingCents: number;
  refundLossesCents: number;
  promotionalDiscountsCents: number;
  insuranceAllocationCents: number;
  operatingOverheadCents: number;
  totalExpensesCents: number;
}

export interface FinancialResults {
  revenuePerOrderCents: number;
  variableCostPerOrderCents: number;
  contributionPerOrderCents: number;
  totalContributionCents: number;
  operatingExpensesCents: number;
  estimatedOperatingProfitCents: number;
}

export interface BusinessCalculatorInputs {
  averageBasketDollars: number;
  dailyOrderVolume: number;
  deliveryFeeDollars: number;
  serviceFeePercent: number;
  merchantCommissionPercent: number;
  commissionEligibleOrderPercent: number;
  courierCompensationDollars: number;
  auditorExpenseDollars: number;
  paymentProcessingPercent: number;
  cardIssuingPerOrderDollars: number;
  refundAllowancePercent: number;
  fixedOperatingCostsDollars: number;
}

export interface BusinessCalculatorOutputs {
  dailyMerchandiseVolumeDollars: number;
  monthlyMerchandiseVolumeDollars: number;
  monthlyPlatformRevenueDollars: number;
  contributionMarginPercent: number;
  monthlyOperatingProfitDollars: number;
  breakEvenOrdersPerDay: number;
}