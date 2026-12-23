"use client";

import { Button } from "@/components/ui/button";
import { courierStatusLabel } from "@/lib/merchant/order-board";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useMerchantStore } from "@/stores/use-merchant-store";
import type { CustomerOrder } from "@/types/orders";
import { X } from "lucide-react";

interface Props {
  order: CustomerOrder | undefined;
  onClose: () => void;
  className?: string;
}

export function MerchantOrderDetailPanel({ order, onClose, className }: Props) {
  const acceptOrder = useMerchantStore((s) => s.acceptOrder);
  const rejectOrder = useMerchantStore((s) => s.rejectOrder);
  const markPreparing = useMerchantStore((s) => s.markOrderPreparing);
  const markReady = useMerchantStore((s) => s.markOrderReady);

  if (!order) {
    return (
      <aside
        className={cn(
          "flex flex-col items-center justify-center rounded-xl border bg-muted/30 p-6 text-center text-muted-foreground",
          className,
        )}
      >
        <p className="text-sm">Select an order card to see details and actions.</p>
      </aside>
    );
  }

  const canAccept = ["pending_payment", "payment_authorized"].includes(order.status);
  const canReject = !["delivered", "cancelled", "refunded"].includes(order.status);
  const canPrepare = [
    "confirmed",
    "finding_courier",
    "courier_assigned",
    "courier_at_merchant",
    "shopping_or_preparing",
    "substitution_requested",
  ].includes(order.status);
  const canReady = [
    "shopping_or_preparing",
    "substitution_requested",
    "courier_at_merchant",
  ].includes(order.status);

  return (
    <aside
      className={cn(
        "flex max-h-[calc(100dvh-8rem)] flex-col rounded-xl border bg-card shadow-sm",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2 border-b p-4">
        <div>
          <p className="text-lg font-semibold">{order.id}</p>
          <p className="text-sm text-muted-foreground">
            {order.delivery.contactName} · {courierStatusLabel(order.status)}
          </p>
        </div>
        <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label="Close">
          <X className="size-5" />
        </Button>
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        <section>
          <h3 className="mb-2 text-sm font-medium text-muted-foreground">Items</h3>
          <ul className="space-y-2">
            {order.items.map((line) => (
              <li key={`${line.productId}-${line.name}`} className="flex justify-between gap-2 text-sm">
                <span>
                  {line.quantity}× {line.name}
                  {line.specialInstructions ? (
                    <span className="block text-xs text-muted-foreground">
                      {line.specialInstructions}
                    </span>
                  ) : null}
                </span>
                <span className="shrink-0 font-medium">
                  {formatMoney(line.unitPriceCents * line.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </section>
        {order.delivery.instructions ? (
          <section>
            <h3 className="mb-1 text-sm font-medium text-muted-foreground">Special instructions</h3>
            <p className="text-sm">{order.delivery.instructions}</p>
          </section>
        ) : null}
        <section className="border-t pt-3">
          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span>{formatMoney(order.pricing.totalCents)}</span>
          </div>
        </section>
      </div>
      <div className="grid gap-2 border-t p-4 sm:grid-cols-2">
        {canAccept ? (
          <Button
            type="button"
            size="lg"
            className="min-h-12"
            onClick={() => acceptOrder(order.id)}
          >
            Accept order
          </Button>
        ) : null}
        {canReject ? (
          <Button
            type="button"
            size="lg"
            variant="destructive"
            className="min-h-12"
            onClick={() => rejectOrder(order.id)}
          >
            Reject order
          </Button>
        ) : null}
        {canPrepare ? (
          <Button
            type="button"
            size="lg"
            variant="secondary"
            className="min-h-12"
            onClick={() => markPreparing(order.id)}
          >
            Mark preparing
          </Button>
        ) : null}
        {canReady ? (
          <Button
            type="button"
            size="lg"
            className="min-h-12"
            onClick={() => markReady(order.id)}
          >
            Mark ready
          </Button>
        ) : null}
      </div>
    </aside>
  );
}