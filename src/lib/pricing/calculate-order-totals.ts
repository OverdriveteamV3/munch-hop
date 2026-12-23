import { multiplyPercent, sumCents } from "@/lib/money";
import { pricingDefaults, type PricingConfig } from "@/lib/pricing/config";

export interface PricedLineItem {
  productId: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
}

export interface OrderTotalsInput {
  items: PricedLineItem[];
  deliveryFeeCents?: number;
  tipCents?: number;
  discountCents?: number;
  config?: Partial<PricingConfig>;
}

export interface OrderTotals {
  merchandiseSubtotalCents: number;
  deliveryFeeCents: number;
  serviceFeeCents: number;
  taxCents: number;
  tipCents: number;
  discountCents: number;
  totalCents: number;
}

export function sumMerchandiseCents(items: PricedLineItem[]): number {
  return items.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);
}

export function calculateOrderTotals(input: OrderTotalsInput): OrderTotals {
  const config = { ...pricingDefaults, ...input.config };
  const merchandiseSubtotalCents = sumMerchandiseCents(input.items);
  const deliveryFeeCents = input.deliveryFeeCents ?? config.deliveryFeeCents;
  const serviceFeeCents = multiplyPercent(
    merchandiseSubtotalCents,
    config.serviceFeePercent,
  );
  const taxableCents = sumCents(
    merchandiseSubtotalCents,
    deliveryFeeCents,
    serviceFeeCents,
  );
  const taxCents = multiplyPercent(taxableCents, config.salesTaxPercent);
  const tipCents = input.tipCents ?? 0;
  const discountCents = input.discountCents ?? 0;
  const totalCents = Math.max(
    0,
    sumCents(
      merchandiseSubtotalCents,
      deliveryFeeCents,
      serviceFeeCents,
      taxCents,
      tipCents,
    ) - discountCents,
  );

  return {
    merchandiseSubtotalCents,
    deliveryFeeCents,
    serviceFeeCents,
    taxCents,
    tipCents,
    discountCents,
    totalCents,
  };
}