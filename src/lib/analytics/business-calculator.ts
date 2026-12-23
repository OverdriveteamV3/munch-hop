import type {
  BusinessCalculatorInputs,
  BusinessCalculatorOutputs,
} from "@/types/financial-analytics";

const DAYS_PER_MONTH = 30;

export function runBusinessCalculator(
  input: BusinessCalculatorInputs,
): BusinessCalculatorOutputs {
  const basket = input.averageBasketDollars;
  const orders = input.dailyOrderVolume;
  const dailyMerchandiseVolumeDollars = basket * orders;
  const monthlyMerchandiseVolumeDollars = dailyMerchandiseVolumeDollars * DAYS_PER_MONTH;

  const deliveryRev = input.deliveryFeeDollars * orders * DAYS_PER_MONTH;
  const serviceRev =
    monthlyMerchandiseVolumeDollars * (input.serviceFeePercent / 100);
  const commissionBase =
    monthlyMerchandiseVolumeDollars * (input.commissionEligibleOrderPercent / 100);
  const commissionRev =
    commissionBase * (input.merchantCommissionPercent / 100);
  const monthlyPlatformRevenueDollars = deliveryRev + serviceRev + commissionRev;

  const courier = input.courierCompensationDollars * orders * DAYS_PER_MONTH;
  const auditor = input.auditorExpenseDollars;
  const processing =
    monthlyMerchandiseVolumeDollars * (input.paymentProcessingPercent / 100);
  const cardIssuing = input.cardIssuingPerOrderDollars * orders * DAYS_PER_MONTH;
  const refunds =
    monthlyMerchandiseVolumeDollars * (input.refundAllowancePercent / 100);
  const variableCosts = courier + auditor + processing + cardIssuing + refunds;
  const contribution = monthlyPlatformRevenueDollars - variableCosts;
  const contributionMarginPercent =
    monthlyPlatformRevenueDollars > 0
      ? (contribution / monthlyPlatformRevenueDollars) * 100
      : 0;
  const monthlyOperatingProfitDollars =
    contribution - input.fixedOperatingCostsDollars;

  const contributionPerOrder =
    orders > 0 ? (monthlyPlatformRevenueDollars - variableCosts) / (orders * DAYS_PER_MONTH) : 0;
  const breakEvenOrdersPerDay =
    contributionPerOrder > 0
      ? input.fixedOperatingCostsDollars / (contributionPerOrder * DAYS_PER_MONTH)
      : 0;

  return {
    dailyMerchandiseVolumeDollars,
    monthlyMerchandiseVolumeDollars,
    monthlyPlatformRevenueDollars,
    contributionMarginPercent,
    monthlyOperatingProfitDollars,
    breakEvenOrdersPerDay: Math.max(0, breakEvenOrdersPerDay),
  };
}

export function defaultCalculatorInputs(): BusinessCalculatorInputs {
  return {
    averageBasketDollars: 28,
    dailyOrderVolume: 42,
    deliveryFeeDollars: 2.49,
    serviceFeePercent: 5,
    merchantCommissionPercent: 8,
    commissionEligibleOrderPercent: 88,
    courierCompensationDollars: 8.5,
    auditorExpenseDollars: 480,
    paymentProcessingPercent: 2.9,
    cardIssuingPerOrderDollars: 0.45,
    refundAllowancePercent: 1.2,
    fixedOperatingCostsDollars: 12_500,
  };
}