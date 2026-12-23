"use client";

import { Button } from "@/components/ui/button";
import {
  courierStatusLabel,
  KANBAN_COLUMNS,
  kanbanColumnForStatus,
  orderAgeMinutes,
} from "@/lib/merchant/order-board";
import { unlockDemoOrderSound } from "@/lib/merchant/demo-order-sound";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { CustomerOrder } from "@/types/orders";
import type { MerchantKanbanColumn } from "@/types/merchant-ops";
import { Clock } from "lucide-react";
import { useMemo } from "react";
import { MerchantOrderDetailPanel } from "@/components/merchant/MerchantOrderDetailPanel";

interface Props {
  orders: CustomerOrder[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  compact?: boolean;
}

export function MerchantOrderBoard({ orders, selectedId, onSelect, compact }: Props) {
  const nowMs = new Date("2025-12-23T12:00:00Z").getTime();
  const grouped = useMemo(() => {
    const map: Record<MerchantKanbanColumn, CustomerOrder[]> = {
      new_orders: [],
      accepted: [],
      preparing: [],
      ready_for_pickup: [],
      picked_up: [],
      completed: [],
    };
    for (const order of orders) {
      const col = kanbanColumnForStatus(order.status);
      if (col) map[col].push(order);
    }
    return map;
  }, [orders]);

  const selected = orders.find((o) => o.id === selectedId);

  return (
    <div
      className={cn(
        "flex flex-col gap-4 xl:flex-row",
        compact ? "" : "min-h-[32rem]",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">
            Tap a card for details. Status updates sync to customer and workforce apps.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-10"
            onClick={() => unlockDemoOrderSound()}
          >
            Enable order sounds
          </Button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {KANBAN_COLUMNS.map((col) => (
            <div
              key={col.id}
              className="flex w-[min(100%,17rem)] shrink-0 flex-col rounded-xl border bg-muted/20"
            >
              <div className="border-b px-3 py-2">
                <p className="text-sm font-semibold">{col.label}</p>
                <p className="text-xs text-muted-foreground">
                  {grouped[col.id].length} order{grouped[col.id].length === 1 ? "" : "s"}
                </p>
              </div>
              <div className="flex max-h-[28rem] flex-col gap-2 overflow-y-auto p-2">
                {grouped[col.id].map((order) => (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() => onSelect(order.id)}
                    className={cn(
                      "rounded-lg border bg-card p-3 text-left shadow-sm transition hover:border-primary/40",
                      "min-h-[7.5rem] touch-manipulation",
                      selectedId === order.id && "ring-2 ring-primary",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold leading-tight">{order.id}</p>
                      <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                        <Clock className="size-3" />
                        {orderAgeMinutes(order.createdAt, nowMs)}m
                      </span>
                    </div>
                    <p className="mt-1 text-sm">{order.delivery.contactName}</p>
                    <p className="line-clamp-2 text-xs text-muted-foreground">
                      {order.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-sm">
                      <span className="text-xs text-muted-foreground">
                        {courierStatusLabel(order.status)}
                      </span>
                      <span className="font-medium">{formatMoney(order.pricing.totalCents)}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      {!compact ? (
        <MerchantOrderDetailPanel
          order={selected}
          onClose={() => onSelect(null)}
          className="w-full xl:w-[22rem] xl:shrink-0"
        />
      ) : null}
    </div>
  );
}