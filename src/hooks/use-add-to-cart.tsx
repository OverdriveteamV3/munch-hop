"use client";

import { MerchantSwitchDialog } from "@/components/customer/cart/MerchantSwitchDialog";
import {
  useCartStore,
  type AddToCartOptions,
} from "@/stores/use-cart-store";
import type { Product } from "@/types/domain";
import { useCallback, useState } from "react";

export function useAddToCart() {
  const merchantId = useCartStore((s) => s.merchantId);
  const addProduct = useCartStore((s) => s.addProduct);
  const replaceCartWithProduct = useCartStore((s) => s.replaceCartWithProduct);
  const [pending, setPending] = useState<{
    product: Product;
    options?: AddToCartOptions;
  } | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const tryAdd = useCallback(
    (product: Product, options?: AddToCartOptions | number) => {
      const result = addProduct(product, options);
      if (result === "merchant_conflict") {
        const opts = typeof options === "number" ? { quantity: options } : options;
        setPending({ product, options: opts });
        setDialogOpen(true);
        return false;
      }
      return true;
    },
    [addProduct],
  );

  const dialog = (
    <MerchantSwitchDialog
      open={dialogOpen}
      onOpenChange={setDialogOpen}
      pendingProduct={pending?.product ?? null}
      currentMerchantId={merchantId}
      onConfirm={() => {
        if (pending) {
          replaceCartWithProduct(pending.product, pending.options);
          setPending(null);
        }
      }}
    />
  );

  return { tryAdd, dialog };
}