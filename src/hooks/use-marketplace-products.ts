"use client";

import { useResolvedProducts } from "@/hooks/use-resolved-demo-media";
import { getProductsForMerchant } from "@/services/demo/jackson-heights-catalog";
import { useInventoryStore } from "@/stores/use-inventory-store";
import type { Product } from "@/types/domain";
import { useMemo } from "react";

export function useMarketplaceProducts(merchantId: string): Product[] {
  const overrides = useInventoryStore((s) => s.productOverrides);
  const merged = useMemo(() => {
    const base = getProductsForMerchant(merchantId);
    return base.map((p) => {
      const o = overrides[p.id];
      if (!o) return p;
      return {
        ...p,
        name: o.name ?? p.name,
        price: o.price ?? p.price,
        inStock: o.inStock ?? p.inStock,
        quantityAvailable: o.quantityAvailable ?? p.quantityAvailable,
      };
    });
  }, [merchantId, overrides]);
  return useResolvedProducts(merged);
}