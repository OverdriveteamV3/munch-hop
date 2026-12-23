"use client";

import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { useCartStore } from "@/stores/use-cart-store";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";

export function PersistentCartBar() {
  const items = useCartStore((s) => s.items);
  const itemCount = useCartStore((s) => s.itemCount);
  const subtotalCents = useCartStore((s) => s.subtotalCents);

  if (items.length === 0) return null;

  return (
    <div className="safe-bottom pointer-events-none fixed inset-x-0 bottom-16 z-40 px-4 xl:bottom-4">
      <div className="pointer-events-auto mx-auto flex max-w-lg items-center justify-between gap-3 rounded-xl border border-border bg-mh-surface p-3 shadow-lg md:max-w-2xl xl:hidden">
        <div className="flex items-center gap-2 text-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
            <ShoppingCart className="h-5 w-5 text-mh-primary" />
          </div>
          <div>
            <p className="font-semibold text-mh-text">{itemCount()} items</p>
            <p className="text-xs text-muted-foreground">
              {formatMoney(subtotalCents())} subtotal
            </p>
          </div>
        </div>
        <Button
          className="h-11 min-h-[44px] rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
          render={<Link href="/customer/cart" />}
        >
          View cart
        </Button>
      </div>
    </div>
  );
}