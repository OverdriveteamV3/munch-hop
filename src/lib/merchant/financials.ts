import type { CustomerOrder } from "@/types/orders";
import type { LedgerJournalEntry, PurchaseTransaction } from "@/types/financial";
import type { MerchantOperatingModel } from "@/types/merchant-ops";

export interface MerchantFinancialSnapshot {
  grossMerchandiseCents: number;
  commissionCents: number;
  refundsCents: number;
  netSettlementCents: number;
  pendingPayoutCents: number;
  completedPayoutCents: number;
  inStoreCardPurchasesCents: number;
  marketplaceSettlementsCents: number;
}

export function summarizeMerchantFinancials(input: {
  merchantId: string;
  orders: CustomerOrder[];
  ledger: LedgerJournalEntry[];
  cardTransactions: PurchaseTransaction[];
  merchantName: string;
  operatingModel: MerchantOperatingModel;
}): MerchantFinancialSnapshot {
  const delivered = input.orders.filter(
    (o) => o.merchantId === input.merchantId && o.status === "delivered",
  );
  const refunded = input.orders.filter(
    (o) =>
      o.merchantId === input.merchantId &&
      ["refunded", "refund_pending"].includes(o.status),
  );
  const grossMerchandiseCents = delivered.reduce(
    (s, o) => s + o.pricing.merchandiseSubtotalCents,
    0,
  );
  const commissionCents = delivered.reduce((s, o) => {
    const fee = Math.round(o.pricing.merchandiseSubtotalCents * 0.08);
    return s + fee;
  }, 0);
  const refundsCents = refunded.reduce(
    (s, o) => s + o.pricing.merchandiseSubtotalCents,
    0,
  );
  const netSettlementCents = grossMerchandiseCents - commissionCents - refundsCents;

  const orderIds = new Set(delivered.map((o) => o.id));
  let pendingPayoutCents = 0;
  for (const entry of input.ledger) {
    if (!orderIds.has(entry.referenceId)) continue;
    for (const line of entry.lines) {
      if (line.account === "liabilities:merchant_payable") {
        pendingPayoutCents += line.creditCents - line.debitCents;
      }
    }
  }
  const completedPayoutCents = Math.max(0, netSettlementCents - pendingPayoutCents);

  const inStoreCardPurchasesCents = input.cardTransactions
    .filter((t) => t.merchantName.toLowerCase().includes(input.merchantName.split(" ")[0]!.toLowerCase()))
    .reduce((s, t) => s + t.amountCents, 0);

  const marketplaceSettlementsCents =
    input.operatingModel === "direct_integration"
      ? netSettlementCents
      : Math.max(0, netSettlementCents - inStoreCardPurchasesCents);

  return {
    grossMerchandiseCents,
    commissionCents,
    refundsCents,
    netSettlementCents,
    pendingPayoutCents: pendingPayoutCents || netSettlementCents,
    completedPayoutCents,
    inStoreCardPurchasesCents,
    marketplaceSettlementsCents,
  };
}

export function merchantTransactionRows(orders: CustomerOrder[], merchantId: string) {
  return orders
    .filter((o) => o.merchantId === merchantId)
    .map((o) => ({
      id: o.id,
      at: o.updatedAt,
      label: `Order ${o.id.replace("ord_", "#").replace("ord-", "#")}`,
      amountCents: o.pricing.merchandiseSubtotalCents,
      status: o.status,
      kind: "marketplace" as const,
    }))
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}