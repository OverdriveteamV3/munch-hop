import type { OrderLifecycleStatus } from "@/types/orders";
import type { DeliveryWorkflowStep } from "@/types/workforce";

/** Map courier workflow steps to customer order lifecycle (demo). */
export function orderStatusForWorkflowStep(
  step: DeliveryWorkflowStep,
): OrderLifecycleStatus | null {
  switch (step) {
    case "accepted":
    case "navigate_merchant":
      return "courier_assigned";
    case "at_merchant":
      return "courier_at_merchant";
    case "shopping":
    case "substitution_requested":
    case "purchase_authorized":
    case "purchase_complete":
    case "receipt_uploaded":
      return "shopping_or_preparing";
    case "pickup_confirmed":
      return "purchase_completed";
    case "navigate_customer":
    case "at_customer":
    case "proof_of_delivery":
      return "out_for_delivery";
    case "completed":
      return "delivered";
    default:
      return null;
  }
}

/** Mask street number for marketplace listing */
export function dropoffAreaFromAddress(address: string): string {
  const trimmed = address.trim();
  const parts = trimmed.split(",");
  const street = parts[0] ?? trimmed;
  const withoutNumber = street.replace(/^\d+[\s-]*/, "").trim() || "Jackson Heights";
  const borough = parts[1]?.trim();
  return borough ? `${withoutNumber} area · ${borough}` : `${withoutNumber} area`;
}

export function generateDeliveryPin(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}