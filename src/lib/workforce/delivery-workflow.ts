import type { DeliveryWorkflowStep } from "@/types/workforce";

export const DELIVERY_STEP_LABELS: Record<DeliveryWorkflowStep, string> = {
  awaiting_accept: "Accept job",
  accepted: "Assignment accepted",
  navigate_merchant: "Navigate to merchant",
  at_merchant: "Confirm arrival at merchant",
  shopping: "Verify shopping list",
  substitution_requested: "Substitution requested",
  purchase_authorized: "Purchasing authorization",
  purchase_complete: "Complete purchase",
  receipt_uploaded: "Upload receipt",
  pickup_confirmed: "Confirm pickup",
  navigate_customer: "Navigate to customer",
  at_customer: "Confirm at customer",
  proof_of_delivery: "Proof of delivery",
  completed: "Job complete",
};

const STEP_SEQUENCE: DeliveryWorkflowStep[] = [
  "awaiting_accept",
  "accepted",
  "navigate_merchant",
  "at_merchant",
  "shopping",
  "purchase_authorized",
  "purchase_complete",
  "receipt_uploaded",
  "pickup_confirmed",
  "navigate_customer",
  "at_customer",
  "proof_of_delivery",
  "completed",
];

export function nextWorkflowStep(
  current: DeliveryWorkflowStep,
  opts: { purchaseRequired: boolean; skippedPurchase?: boolean },
): DeliveryWorkflowStep | null {
  if (current === "shopping" && !opts.purchaseRequired) {
    return "receipt_uploaded";
  }
  if (current === "shopping" && opts.purchaseRequired) {
    return "purchase_authorized";
  }
  if (current === "purchase_authorized") {
    return "purchase_complete";
  }
  if (current === "substitution_requested") {
    return opts.purchaseRequired ? "purchase_authorized" : "receipt_uploaded";
  }
  const idx = STEP_SEQUENCE.indexOf(current);
  if (idx < 0 || idx >= STEP_SEQUENCE.length - 1) return null;
  return STEP_SEQUENCE[idx + 1];
}

export function stepProgressIndex(step: DeliveryWorkflowStep): number {
  const idx = STEP_SEQUENCE.indexOf(step);
  return idx < 0 ? 0 : idx;
}

export function totalProgressSteps(purchaseRequired: boolean): number {
  return purchaseRequired ? STEP_SEQUENCE.length : STEP_SEQUENCE.length - 3;
}