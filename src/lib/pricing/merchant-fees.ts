import { dollarsToCents } from "@/lib/money";
import { pricingDefaults } from "@/lib/pricing/config";
import { getMerchantById } from "@/services/demo";

export function merchantDeliveryFeeCents(merchantId: string): number {
  const merchant = getMerchantById(merchantId);
  if (!merchant) return pricingDefaults.deliveryFeeCents;
  return dollarsToCents(merchant.deliveryFee);
}