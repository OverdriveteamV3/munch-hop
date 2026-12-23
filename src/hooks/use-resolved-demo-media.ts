"use client";

import { useDemoMediaStore } from "@/stores/use-demo-media-store";
import { DEMO_MEDIA_ASSETS } from "@/services/demo/demo-media-catalog";
import type { Merchant, Product } from "@/types/domain";

function captionForImage(path: string, fallback: string): string {
  const asset = DEMO_MEDIA_ASSETS.find((a) => a.path === path);
  return asset?.description ?? fallback;
}

export function useResolvedProduct(product: Product): Product {
  const epoch = useDemoMediaStore((s) => s.epoch);
  const productImage = useDemoMediaStore((s) => s.productImage);
  void epoch;
  const imageUrl = productImage(product.id, product.imageUrl);
  return {
    ...product,
    imageUrl,
    description: captionForImage(imageUrl, product.description),
  };
}

export function useResolvedProducts(products: Product[]): Product[] {
  const epoch = useDemoMediaStore((s) => s.epoch);
  const productImage = useDemoMediaStore((s) => s.productImage);
  void epoch;
  return products.map((p) => {
    const imageUrl = productImage(p.id, p.imageUrl);
    return {
      ...p,
      imageUrl,
      description: captionForImage(imageUrl, p.description),
    };
  });
}

export function useResolvedMerchant(merchant: Merchant): Merchant {
  const epoch = useDemoMediaStore((s) => s.epoch);
  const merchantCover = useDemoMediaStore((s) => s.merchantCover);
  void epoch;
  const cover = merchantCover(merchant.id, merchant.coverImageUrl);
  return {
    ...merchant,
    coverImageUrl: cover,
    imageUrl: cover,
  };
}

export function useResolvedProductImage(
  productId: string | undefined,
  fallback: string,
): string {
  const epoch = useDemoMediaStore((s) => s.epoch);
  const productImage = useDemoMediaStore((s) => s.productImage);
  void epoch;
  if (!productId) return fallback;
  return productImage(productId, fallback);
}