"use client";

import { OrderSummaryBreakdown } from "@/components/customer/checkout/OrderSummaryBreakdown";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { calculateOrderTotals } from "@/lib/pricing/calculate-order-totals";
import { dollarsToCents, formatMoney } from "@/lib/money";
import { merchantDeliveryFeeCents } from "@/lib/pricing/merchant-fees";
import { useCartStore } from "@/stores/use-cart-store";
import type { SubstitutionPreference } from "@/types/domain";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ResolvedProductImage } from "@/components/demo/ResolvedProductImage";
import { useMemo } from "react";

const subLabels: Record<SubstitutionPreference, string> = {
  allow_substitutions: "Allow substitutions",
  contact_me: "Contact me first",
  no_substitutions: "No substitutions",
};

export function CartView() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const merchantId = useCartStore((s) => s.merchantId);
  const merchantName = useCartStore((s) => s.merchantName);
  const subtotalCents = useCartStore((s) => s.subtotalCents);
  const merchantLabel = merchantName();
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateLineItem = useCartStore((s) => s.updateLineItem);
  const clear = useCartStore((s) => s.clear);

  const totals = useMemo(() => {
    if (!merchantId || items.length === 0) return null;
    return calculateOrderTotals({
      items: items.map((i) => ({
        productId: i.productId,
        name: i.name,
        quantity: i.quantity,
        unitPriceCents: dollarsToCents(i.price),
      })),
      deliveryFeeCents: merchantDeliveryFeeCents(merchantId),
    });
  }, [items, merchantId]);

  if (items.length === 0) {
    return (
      <div>
        <SectionIntro title="Cart" description="One merchant per order (MVP)." />
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Add items from a neighborhood store to get started."
          actionLabel="Browse stores"
          onAction={() => router.push("/customer")}
        />
      </div>
    );
  }

  const addMoreHref = merchantId
    ? `/customer/store/${merchantId}`
    : "/customer";

  return (
    <div className="space-y-6">
      <SectionIntro
        title="Cart"
        description={merchantLabel ?? "Your order"}
        actions={
          <Button type="button" variant="outline" className="rounded-xl" onClick={clear}>
            Clear cart
          </Button>
        }
      />

      <div className="rounded-xl border border-border bg-mh-surface p-4">
        <p className="text-sm font-semibold text-mh-text">{merchantLabel}</p>
        <p className="text-xs text-muted-foreground">
          Subtotal {formatMoney(subtotalCents())} · {items.length} line
          {items.length === 1 ? "" : "s"}
        </p>
        <Button
          variant="link"
          className="mt-1 h-auto p-0 text-mh-primary"
          render={<Link href={addMoreHref} />}
        >
          Add more products
        </Button>
      </div>

      <ul className="space-y-3">
        {items.map((item) => (
          <li
            key={item.productId}
            className="rounded-xl border border-border bg-mh-surface p-3"
          >
            <div className="flex gap-3">
              <ResolvedProductImage
                productId={item.productId}
                fallback={item.imageUrl}
                className="h-16 w-16 shrink-0 rounded-lg"
              />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-mh-text">{item.name}</p>
                <p className="text-sm text-muted-foreground">
                  {formatMoney(dollarsToCents(item.price))} each
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="h-11 w-11 rounded-xl"
                    onClick={() => setQuantity(item.productId, item.quantity - 1)}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-8 text-center text-sm font-medium">
                    {item.quantity}
                  </span>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="h-11 w-11 rounded-xl"
                    onClick={() => setQuantity(item.productId, item.quantity + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="ml-auto h-11 w-11 rounded-xl text-destructive"
                    onClick={() => removeItem(item.productId)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs">Substitution</Label>
                <Select
                  value={item.substitutionPreference ?? "allow_substitutions"}
                  onValueChange={(v) =>
                    v &&
                    updateLineItem(item.productId, {
                      substitutionPreference: v as SubstitutionPreference,
                    })
                  }
                >
                  <SelectTrigger className="h-10 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(
                      Object.entries(subLabels) as [SubstitutionPreference, string][]
                    ).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs" htmlFor={`note-${item.productId}`}>
                  Special instructions
                </Label>
                <Input
                  id={`note-${item.productId}`}
                  className="h-10 rounded-xl"
                  placeholder="Optional"
                  value={item.specialInstructions ?? ""}
                  onChange={(e) =>
                    updateLineItem(item.productId, {
                      specialInstructions: e.target.value,
                    })
                  }
                />
              </div>
            </div>
          </li>
        ))}
      </ul>

      {totals ? (
        <div className="rounded-xl border border-border bg-mh-surface p-4">
          <OrderSummaryBreakdown totals={totals} />
        </div>
      ) : null}

      <Button
        className="h-11 min-h-[44px] w-full rounded-xl bg-mh-primary hover:bg-mh-primary-hover sm:w-auto"
        render={<Link href="/customer/checkout" />}
      >
        Continue to checkout
      </Button>
    </div>
  );
}
