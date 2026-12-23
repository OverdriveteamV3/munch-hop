import { dollarsToCents } from "@/lib/money";

export const pricingDefaults = {
  /** Platform delivery fee when merchant fee not used */
  deliveryFeeCents: dollarsToCents(3.99),
  /** Service fee as percent of merchandise subtotal */
  serviceFeePercent: 8,
  /** Demo NYC-style sales tax */
  salesTaxPercent: 8.875,
} as const;

export type PricingConfig = typeof pricingDefaults;