import { calculateInventoryConfidence } from "@/lib/inventory/confidence";
import { getMerchantById, getProductsByMerchant, inventory } from "@/services/demo";
import type { AuditQueueItem, AuditVerificationType } from "@/types/inventory-audit";

export function buildPrioritizedAuditQueue(): AuditQueueItem[] {
  const items: AuditQueueItem[] = [];

  for (const inv of inventory) {
    const merchant = getMerchantById(inv.merchantId);
    const products = getProductsByMerchant(inv.merchantId);
    const product = products.find((p) => p.id === inv.productId);
    if (!merchant || !product) continue;

    const confidence = calculateInventoryConfidence({
      productId: product.id,
      lastVerificationAt: inv.lastAuditedAt,
      successfulPurchases30d: product.isPopular ? 8 : 2,
      outOfStockReports30d: product.inStock ? 0 : 3,
      auditApprovalCount: 2,
      auditRejectionCount: 0,
    });

    const stalePrice = confidence.score < 50;
    const stockIssues = !product.inStock || inv.quantityOnHand <= inv.reorderLevel;
    const highDemand = Boolean(product.isPopular);
    const onboarding = merchant.reviewCount < 120;

    let reason: AuditQueueItem["reason"] | null = null;
    let priorityScore = confidence.score;

    if (onboarding) {
      reason = "merchant_onboarding";
      priorityScore = 100 - confidence.score + 20;
    } else if (stockIssues) {
      reason = "stock_issues";
      priorityScore = 90 - confidence.score;
    } else if (stalePrice) {
      reason = "stale_price";
      priorityScore = 75 - confidence.score;
    } else if (highDemand) {
      reason = "high_demand";
      priorityScore = 60 + merchant.reviewCount / 200;
    }

    if (!reason) continue;

    const suggestedVerification: AuditVerificationType = onboarding
      ? "new_product_onboarding"
      : stalePrice
        ? "price_check"
        : stockIssues
          ? "stock_count"
          : "full_shelf";

    items.push({
      id: `aq-${product.id}`,
      merchantId: merchant.id,
      merchantName: merchant.name,
      productId: product.id,
      productName: product.name,
      reason,
      priorityScore: Math.round(priorityScore * 100) / 100,
      suggestedVerification,
    });
  }

  return items.sort((a, b) => b.priorityScore - a.priorityScore).slice(0, 24);
}

export function verificationTypeLabel(type: AuditVerificationType): string {
  switch (type) {
    case "full_shelf":
      return "Full shelf verification";
    case "price_check":
      return "Price check";
    case "stock_count":
      return "Stock count";
    case "new_product_onboarding":
      return "New merchant onboarding";
  }
}