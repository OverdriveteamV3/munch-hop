import type {
  ConfidenceResult,
  ProductConfidenceInput,
} from "@/types/inventory-audit";

const DISCLAIMER =
  "Estimated data-quality score for demo planning — not a guaranteed in-stock probability.";

/** Demo confidence engine — weighted factors, capped 0–100. */
const DEMO_REFERENCE_MS = new Date("2025-12-23T12:00:00Z").getTime();

export function calculateInventoryConfidence(
  input: ProductConfidenceInput,
  nowMs: number = DEMO_REFERENCE_MS,
): ConfidenceResult {
  let score = 42;

  if (input.lastVerificationAt) {
    const ageDays =
      (nowMs - new Date(input.lastVerificationAt).getTime()) / 86_400_000;
    if (ageDays <= 3) score += 28;
    else if (ageDays <= 14) score += 18;
    else if (ageDays <= 45) score += 8;
    else score -= 12;
  } else {
    score -= 10;
  }

  if (input.merchantUpdatedAt) {
    const merchantAgeDays =
      (nowMs - new Date(input.merchantUpdatedAt).getTime()) / 86_400_000;
    if (merchantAgeDays <= 7) score += 10;
  }

  score += Math.min(15, input.successfulPurchases30d * 3);
  score -= Math.min(25, input.outOfStockReports30d * 5);

  const reviews = input.auditApprovalCount + input.auditRejectionCount;
  if (reviews > 0) {
    const approvalRate = input.auditApprovalCount / reviews;
    score += Math.round(approvalRate * 12);
    score -= Math.round((1 - approvalRate) * 10);
  }

  score = Math.max(0, Math.min(100, score));

  const label: ConfidenceResult["label"] =
    score >= 70 ? "high" : score >= 45 ? "medium" : "low";

  return { score, label, disclaimer: DISCLAIMER };
}