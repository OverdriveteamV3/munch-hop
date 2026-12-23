import type { Product } from "@/types/domain";
import type { PendingInventorySubmission } from "@/types/inventory-audit";
import type { CustomerOrder } from "@/types/orders";

export interface InventoryAnalyticsSnapshot {
  productAvailabilityPercent: number;
  auditFrequencyPerWeek: number;
  auditExpenseCents: number;
  outOfStockFrequencyPercent: number;
  priceDiscrepancyCount: number;
  topPurchased: { name: string; quantity: number }[];
}

export function computeInventoryAnalytics(input: {
  products: Product[];
  pendingSubmissions: PendingInventorySubmission[];
  orders: CustomerOrder[];
}): InventoryAnalyticsSnapshot {
  const inStock = input.products.filter((p) => p.inStock).length;
  const productAvailabilityPercent = input.products.length
    ? Math.round((inStock / input.products.length) * 100)
    : 0;
  const auditFrequencyPerWeek = input.pendingSubmissions.length + 2;
  const auditExpenseCents = auditFrequencyPerWeek * 3200;
  const oos = input.products.filter((p) => !p.inStock).length;
  const outOfStockFrequencyPercent = input.products.length
    ? Math.round((oos / input.products.length) * 100)
    : 0;
  const priceDiscrepancyCount = input.pendingSubmissions.reduce((s, sub) => {
    return (
      s +
      sub.verifications.filter((v) =>
        v.notes.toLowerCase().includes("price"),
      ).length
    );
  }, 0);

  const qtyByName = new Map<string, number>();
  for (const o of input.orders) {
    for (const line of o.items) {
      qtyByName.set(line.name, (qtyByName.get(line.name) ?? 0) + line.quantity);
    }
  }
  const topPurchased = [...qtyByName.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, quantity]) => ({ name, quantity }));

  return {
    productAvailabilityPercent,
    auditFrequencyPerWeek,
    auditExpenseCents,
    outOfStockFrequencyPercent,
    priceDiscrepancyCount,
    topPurchased,
  };
}