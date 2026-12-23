import { multiplyPercent } from "@/lib/money";

const PROMOS: Record<string, { percentOffMerchandise: number }> = {
  MUNCH10: { percentOffMerchandise: 10 },
  NEIGHBOR: { percentOffMerchandise: 5 },
};

export function discountCentsForPromo(
  promoCode: string,
  merchandiseSubtotalCents: number,
): number {
  const code = promoCode.trim().toUpperCase();
  const promo = PROMOS[code];
  if (!promo) return 0;
  return multiplyPercent(merchandiseSubtotalCents, promo.percentOffMerchandise);
}