"use client";

import { OrderSummaryBreakdown } from "@/components/customer/checkout/OrderSummaryBreakdown";
import { OrderProgressTimeline } from "@/components/customer/orders/OrderProgressTimeline";
import { OrderStatusSimulator } from "@/components/customer/orders/OrderStatusSimulator";
import { SimulatedDeliveryMap } from "@/components/customer/orders/SimulatedDeliveryMap";
import { SubstitutionWorkflow } from "@/components/customer/orders/SubstitutionWorkflow";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ToastNotification } from "@/components/shared/ToastNotification";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { isActiveStatus } from "@/lib/orders/transitions";
import { useOrdersStore } from "@/stores/use-orders-store";
import { Headphones, Phone } from "lucide-react";
import { ResolvedProductImage } from "@/components/demo/ResolvedProductImage";
import Link from "next/link";

interface OrderTrackingViewProps {
  orderId: string;
}

export function OrderTrackingView({ orderId }: OrderTrackingViewProps) {
  const order = useOrdersStore((s) => s.getOrder(orderId));

  if (!order) {
    return (
      <div className="space-y-4">
        <SectionIntro title="Order not found" description="This order may have expired from demo data." />
        <Button className="rounded-xl" render={<Link href="/customer/orders" />}>
          Back to orders
        </Button>
      </div>
    );
  }

  const eta = order.estimatedDeliveryAt
    ? new Date(order.estimatedDeliveryAt).toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      })
    : "—";

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionIntro
          title={order.merchantName}
          description={`Order #${order.id} · ${isActiveStatus(order.status) ? `Est. arrival ${eta}` : "Updates below"}`}
        />
        <StatusBadge status={order.status} />
      </div>

      <SimulatedDeliveryMap
        status={order.status}
        merchantName={order.merchantName}
        className="min-h-[min(52vh,360px)]"
      />

      {order.courier && isActiveStatus(order.status) ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-mh-surface p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-mh-primary text-lg font-semibold text-white">
              {order.courier.avatarInitials}
            </div>
            <div>
              <p className="font-semibold text-mh-text">{order.courier.name}</p>
              <p className="text-xs text-muted-foreground">Your courier (demo)</p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-[44px] gap-2 rounded-xl"
            onClick={() =>
              ToastNotification.success("Demo contact", order.courier?.phoneDisplay ?? "")
            }
          >
            <Phone className="h-4 w-4" />
            Contact
          </Button>
        </div>
      ) : null}

      <SubstitutionWorkflow order={order} />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-border bg-mh-surface p-4">
          <p className="text-sm font-semibold text-mh-text">Order progress</p>
          <OrderProgressTimeline status={order.status} />
        </div>
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-mh-surface p-4">
            <p className="mb-3 text-sm font-semibold text-mh-text">Order contents</p>
            <ul className="space-y-3">
              {order.items.map((item) => (
                <li key={item.productId} className="flex gap-3 text-sm">
                  {item.imageUrl ? (
                    <ResolvedProductImage
                      productId={item.productId}
                      fallback={item.imageUrl}
                      className="h-12 w-12 shrink-0 rounded-lg border border-border"
                      imageClassName="object-cover p-0"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-lg bg-muted" />
                  )}
                  <div className="flex-1">
                    <p className="font-medium">
                      {item.quantity}× {item.name}
                    </p>
                    <p className="text-muted-foreground">
                      {formatMoney(item.unitPriceCents * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-border pt-3">
              <OrderSummaryBreakdown totals={order.pricing} compact />
            </div>
          </div>
          <OrderStatusSimulator order={order} />
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full gap-2 rounded-xl"
            onClick={() =>
              ToastNotification.success("Support (demo)", "We'll connect live chat in production.")
            }
          >
            <Headphones className="h-4 w-4" />
            Contact support
          </Button>
        </div>
      </div>
    </div>
  );
}