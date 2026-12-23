import type { PurchaseAuthorization, WorkerPurchasingCard } from "@/types/financial";
import type { WorkforceDeliveryJob } from "@/types/workforce";
import { getMerchantById } from "@/services/demo";

export type AuthDecision =
  | { approved: true }
  | { approved: false; reason: string };

export interface AuthorizationContext {
  workerId: string;
  card: WorkerPurchasingCard;
  job: WorkforceDeliveryJob;
  amountCents: number;
  existingAuthorizations: PurchaseAuthorization[];
  existingPurchasesTotalCents: number;
  nowIso: string;
}

export function evaluatePurchaseAuthorization(
  ctx: AuthorizationContext,
): AuthDecision {
  const { card, job, amountCents, workerId } = ctx;
  const now = new Date(ctx.nowIso).getTime();

  if (card.workerId !== workerId) {
    return { approved: false, reason: "Invalid worker for this card" };
  }
  if (card.status === "frozen" || card.status === "expired" || card.status === "not_issued") {
    return { approved: false, reason: `Card status: ${card.status}` };
  }
  if (job.assignedWorkerId !== workerId) {
    return { approved: false, reason: "No active assignment for worker" };
  }
  if (!job.purchaseRequired) {
    return { approved: false, reason: "Job does not require in-store purchase" };
  }
  const merchant = getMerchantById(job.merchantId);
  if (!merchant?.isOpen) {
    return { approved: false, reason: "Merchant not approved for purchase" };
  }
  if (amountCents <= 0) {
    return { approved: false, reason: "Invalid authorization amount" };
  }

  const activeAuth = ctx.existingAuthorizations.find(
    (a) =>
      a.deliveryJobId === job.id &&
      ["authorized", "partially_captured"].includes(a.status),
  );
  if (activeAuth && activeAuth.remainingAuthorizedCents < amountCents) {
    return { approved: false, reason: "Exceeds remaining authorization" };
  }

  const available =
    card.periodSpendLimitCents -
    card.periodSpentCents -
    ctx.existingAuthorizations
      .filter((a) => a.status === "authorized" || a.status === "partially_captured")
      .reduce((s, a) => s + a.remainingAuthorizedCents, 0);

  if (amountCents > available) {
    return { approved: false, reason: "Exceeds spending limit" };
  }

  if (card.authorizationExpiresAt) {
    const exp = new Date(card.authorizationExpiresAt).getTime();
    if (now > exp) {
      return { approved: false, reason: "Authorization expired" };
    }
  }

  void ctx.existingPurchasesTotalCents;
  return { approved: true };
}