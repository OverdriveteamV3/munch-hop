import type { OrderLifecycleStatus } from "@/types/orders";

const adjacency: Record<OrderLifecycleStatus, OrderLifecycleStatus[]> = {
  pending_payment: ["payment_authorized", "cancelled"],
  payment_authorized: ["confirmed", "cancelled"],
  confirmed: ["finding_courier", "cancelled"],
  finding_courier: ["courier_assigned", "cancelled"],
  courier_assigned: ["courier_at_merchant", "cancelled"],
  courier_at_merchant: ["shopping_or_preparing", "cancelled"],
  shopping_or_preparing: ["substitution_requested", "purchase_completed", "cancelled"],
  substitution_requested: ["shopping_or_preparing", "purchase_completed", "cancelled"],
  purchase_completed: ["out_for_delivery", "cancelled"],
  out_for_delivery: ["delivered", "cancelled"],
  delivered: ["refund_pending"],
  cancelled: ["refund_pending"],
  refund_pending: ["refunded"],
  refunded: [],
};

export function nextSimulatorStatuses(
  current: OrderLifecycleStatus,
): OrderLifecycleStatus[] {
  return adjacency[current] ?? [];
}

export function canTransition(
  from: OrderLifecycleStatus,
  to: OrderLifecycleStatus,
): boolean {
  return adjacency[from]?.includes(to) ?? false;
}

export const timelineSteps: { status: OrderLifecycleStatus; label: string }[] = [
  { status: "pending_payment", label: "Pending payment" },
  { status: "payment_authorized", label: "Payment authorized" },
  { status: "confirmed", label: "Confirmed" },
  { status: "finding_courier", label: "Finding courier" },
  { status: "courier_assigned", label: "Courier assigned" },
  { status: "courier_at_merchant", label: "Courier at merchant" },
  { status: "shopping_or_preparing", label: "Shopping / preparing" },
  { status: "substitution_requested", label: "Substitution requested" },
  { status: "purchase_completed", label: "Purchase completed" },
  { status: "out_for_delivery", label: "Out for delivery" },
  { status: "delivered", label: "Delivered" },
];

export function isActiveStatus(status: OrderLifecycleStatus): boolean {
  return ![
    "delivered",
    "cancelled",
    "refunded",
    "refund_pending",
  ].includes(status);
}

export function isCompletedStatus(status: OrderLifecycleStatus): boolean {
  return status === "delivered";
}

export function isCancelledStatus(status: OrderLifecycleStatus): boolean {
  return ["cancelled", "refund_pending", "refunded"].includes(status);
}