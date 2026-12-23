"use client";

import { CustomerOrderCard } from "@/components/customer/orders/CustomerOrderCard";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { ToastNotification } from "@/components/shared/ToastNotification";
import { Button } from "@/components/ui/button";
import { downloadDemoReceipt } from "@/lib/orders/receipt";
import {
  isActiveStatus,
  isCancelledStatus,
  isCompletedStatus,
} from "@/lib/orders/transitions";
import { cn } from "@/lib/utils";
import { getProductById } from "@/services/demo";
import { useCartStore } from "@/stores/use-cart-store";
import { useDemoSessionStore } from "@/stores/use-demo-session-store";
import { useOrdersStore } from "@/stores/use-orders-store";
import type { CustomerOrder } from "@/types/orders";
import { Star } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

type Tab = "active" | "completed" | "cancelled";

export function CustomerOrdersHub() {
  const user = useDemoSessionStore((s) => s.currentUser());
  const orders = useOrdersStore((s) => s.orders);
  const rateOrder = useOrdersStore((s) => s.rateOrder);
  const reportIssue = useOrdersStore((s) => s.reportIssue);
  const replaceCartWithProduct = useCartStore((s) => s.replaceCartWithProduct);
  const addProduct = useCartStore((s) => s.addProduct);
  const [tab, setTab] = useState<Tab>("active");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [issueNotes, setIssueNotes] = useState<Record<string, string>>({});

  const mine = useMemo(
    () =>
      orders
        .filter((o) => o.customerId === user.id)
        .sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        ),
    [orders, user.id],
  );

  const filtered = mine.filter((o) => {
    if (tab === "active") return isActiveStatus(o.status);
    if (tab === "completed") return isCompletedStatus(o.status);
    return isCancelledStatus(o.status);
  });

  function reorder(order: CustomerOrder) {
    const lines = order.items;
    if (lines.length === 0) return;
    const firstProduct = getProductById(lines[0].productId);
    if (!firstProduct) {
      ToastNotification.error("Reorder unavailable", "Demo product no longer in catalog.");
      return;
    }
    replaceCartWithProduct(firstProduct, {
      quantity: lines[0].quantity,
      specialInstructions: lines[0].specialInstructions,
      substitutionPreference: lines[0].substitutionPreference,
    });
    for (let i = 1; i < lines.length; i++) {
      const product = getProductById(lines[i].productId);
      if (product) {
        addProduct(product, {
          quantity: lines[i].quantity,
          specialInstructions: lines[i].specialInstructions,
          substitutionPreference: lines[i].substitutionPreference,
        });
      }
    }
    ToastNotification.success("Cart updated", "Items added for reorder.");
  }

  return (
    <div className="space-y-6">
      <SectionIntro
        title="Orders"
        description="Track current and past neighborhood deliveries."
      />
      <div className="flex gap-2 rounded-xl border border-border bg-muted/40 p-1">
        {(
          [
            ["active", "Active"],
            ["completed", "Completed"],
            ["cancelled", "Cancelled"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "min-h-[44px] flex-1 rounded-lg px-3 text-sm font-medium transition-colors",
              tab === id
                ? "bg-mh-surface text-mh-text shadow-sm"
                : "text-muted-foreground hover:text-mh-text",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">No {tab} orders yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((order) => (
            <div key={order.id} className="space-y-2">
              <CustomerOrderCard order={order} />
              <div className="flex flex-wrap items-center gap-2 px-1">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="rounded-xl"
                  onClick={() =>
                    setExpandedId((id) => (id === order.id ? null : order.id))
                  }
                >
                  Details
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="rounded-xl"
                  onClick={() => downloadDemoReceipt(order)}
                >
                  Download receipt
                </Button>
                {isCompletedStatus(order.status) ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="rounded-xl"
                    onClick={() => reorder(order)}
                  >
                    Reorder
                  </Button>
                ) : null}
                {isCompletedStatus(order.status) ? (
                  <RatingRow
                    rating={order.rating}
                    onRate={(r) => {
                      rateOrder(order.id, r);
                      ToastNotification.success("Thanks!", `Rated ${r} stars.`);
                    }}
                  />
                ) : null}
              </div>
              {expandedId === order.id ? (
                <div className="space-y-2 rounded-xl border border-border bg-mh-surface p-3 text-sm">
                  <p>
                    <span className="text-muted-foreground">Delivered to: </span>
                    {order.delivery.streetAddress}
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    className="rounded-xl"
                    render={<Link href={`/customer/orders/${order.id}`} />}
                  >
                    {isActiveStatus(order.status) ? "Track order" : "View order"}
                  </Button>
                  {isCompletedStatus(order.status) ? (
                    <div className="space-y-2 border-t border-border pt-2">
                      <p className="text-xs font-medium text-muted-foreground">Report an issue</p>
                      <textarea
                        value={issueNotes[order.id] ?? ""}
                        onChange={(e) =>
                          setIssueNotes((n) => ({ ...n, [order.id]: e.target.value }))
                        }
                        placeholder="Describe what went wrong (demo)"
                        className="min-h-[80px] w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        className="rounded-xl"
                        onClick={() => {
                          reportIssue(order.id, issueNotes[order.id] || "Demo issue");
                          setIssueNotes((n) => ({ ...n, [order.id]: "" }));
                          ToastNotification.success(
                            "Issue reported",
                            "Refund demo flow started.",
                          );
                        }}
                      >
                        Report issue
                      </Button>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RatingRow({
  rating,
  onRate,
}: {
  rating?: number;
  onRate: (n: number) => void;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`Rate ${n} stars`}
          className="rounded p-1"
          onClick={() => onRate(n)}
        >
          <Star
            className={cn(
              "h-5 w-5",
              (rating ?? 0) >= n
                ? "fill-amber-400 text-amber-400"
                : "text-muted-foreground",
            )}
          />
        </button>
      ))}
    </div>
  );
}