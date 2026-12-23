"use client";

import { nextSimulatorStatuses } from "@/lib/orders/transitions";
import { Button } from "@/components/ui/button";
import type { CustomerOrder, OrderLifecycleStatus } from "@/types/orders";
import { useOrdersStore } from "@/stores/use-orders-store";

function label(status: OrderLifecycleStatus) {
  return status.replaceAll("_", " ");
}

interface OrderStatusSimulatorProps {
  order: CustomerOrder;
}

export function OrderStatusSimulator({ order }: OrderStatusSimulatorProps) {
  const advanceStatus = useOrdersStore((s) => s.advanceStatus);
  const injectSubstitutionDemo = useOrdersStore((s) => s.injectSubstitutionDemo);
  const options = nextSimulatorStatuses(order.status);

  if (options.length === 0 && order.status !== "shopping_or_preparing") {
    return null;
  }

  return (
    <div className="rounded-xl border border-dashed border-violet-300 bg-violet-50/40 p-4">
      <p className="text-sm font-semibold text-violet-900">Demo order simulator</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Advance this order through valid lifecycle states (demo only).
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((status) => (
          <Button
            key={status}
            type="button"
            size="sm"
            variant="outline"
            className="rounded-xl capitalize"
            onClick={() => advanceStatus(order.id, status)}
          >
            → {label(status)}
          </Button>
        ))}
        {order.status === "shopping_or_preparing" ? (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="rounded-xl"
            onClick={() => injectSubstitutionDemo(order.id)}
          >
            Trigger substitution demo
          </Button>
        ) : null}
      </div>
    </div>
  );
}