import type { OrderLifecycleStatus } from "@/types/orders";
import type { MerchantKanbanColumn } from "@/types/merchant-ops";

export const KANBAN_COLUMNS: { id: MerchantKanbanColumn; label: string }[] = [
  { id: "new_orders", label: "New orders" },
  { id: "accepted", label: "Accepted" },
  { id: "preparing", label: "Preparing" },
  { id: "ready_for_pickup", label: "Ready for pickup" },
  { id: "picked_up", label: "Picked up" },
  { id: "completed", label: "Completed" },
];

export function kanbanColumnForStatus(
  status: OrderLifecycleStatus,
): MerchantKanbanColumn | null {
  switch (status) {
    case "pending_payment":
    case "payment_authorized":
      return "new_orders";
    case "confirmed":
    case "finding_courier":
    case "courier_assigned":
      return "accepted";
    case "courier_at_merchant":
    case "shopping_or_preparing":
    case "substitution_requested":
      return "preparing";
    case "purchase_completed":
      return "ready_for_pickup";
    case "out_for_delivery":
      return "picked_up";
    case "delivered":
      return "completed";
    default:
      return null;
  }
}

export function courierStatusLabel(status: OrderLifecycleStatus): string {
  if (status === "finding_courier") return "Finding courier";
  if (status === "courier_assigned") return "Courier assigned";
  if (status === "courier_at_merchant") return "Courier at store";
  if (status === "out_for_delivery") return "Out for delivery";
  if (status === "delivered") return "Delivered";
  return status.replaceAll("_", " ");
}

export function orderAgeMinutes(createdAt: string, nowMs?: number): number {
  const now = nowMs ?? Date.now();
  return Math.max(0, Math.round((now - new Date(createdAt).getTime()) / 60_000));
}