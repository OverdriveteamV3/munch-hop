"use client";

import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { useCartStore } from "@/stores/use-cart-store";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { ResolvedProductImage } from "@/components/demo/ResolvedProductImage";
import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";

export function TabletCartPanel() {
  const items = useCartStore((s) => s.items);
  const subtotalCents = useCartStore((s) => s.subtotalCents);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  return (
    <aside className="hidden w-80 shrink-0 border-l border-border bg-mh-surface md:flex md:flex-col">
      <div className="border-b border-border p-4">
        <p className="text-sm font-semibold text-mh-text">Your cart</p>
        <p className="text-xs text-muted-foreground">Updates as you shop</p>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        {items.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="No items yet"
            description="Add menu items from a storefront to see them here."
            className="border-none bg-transparent py-8"
          />
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.productId} className="flex gap-2 rounded-lg border border-border p-2">
                <ResolvedProductImage
                  productId={item.productId}
                  fallback={item.imageUrl}
                  className="h-12 w-12 shrink-0 rounded-md"
                  imageClassName="p-1"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">${item.price.toFixed(2)}</p>
                  <div className="mt-1 flex items-center gap-1">
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="h-8 w-8"
                      onClick={() => setQuantity(item.productId, item.quantity - 1)}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-6 text-center text-xs">{item.quantity}</span>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="h-8 w-8"
                      onClick={() => setQuantity(item.productId, item.quantity + 1)}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="ml-auto h-8 w-8 text-destructive"
                      onClick={() => removeItem(item.productId)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      {items.length > 0 ? (
        <div className="space-y-2 border-t border-border p-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-semibold">{formatMoney(subtotalCents())}</span>
          </div>
          <Button
            className="h-11 w-full rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
            render={<Link href="/customer/checkout" />}
          >
            Checkout
          </Button>
        </div>
      ) : null}
    </aside>
  );
}