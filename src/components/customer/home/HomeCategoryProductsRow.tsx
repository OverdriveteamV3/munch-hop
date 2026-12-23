"use client";

import { ProductDetailPanel } from "@/components/customer/product/ProductDetailPanel";
import { useResolvedProducts } from "@/hooks/use-resolved-demo-media";
import type { HomeCategoryFilter } from "@/components/customer/home/CategoryNav";
import {
  homeCategorySearchHref,
  productsForHomeCategory,
} from "@/lib/home-category-filter";
import type { Product } from "@/types/domain";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

interface HomeCategoryProductsRowProps {
  category: HomeCategoryFilter;
}

export function HomeCategoryProductsRow({ category }: HomeCategoryProductsRowProps) {
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const productsRaw = useMemo(
    () => productsForHomeCategory(category).slice(0, 9),
    [category],
  );

  const products = useResolvedProducts(productsRaw);

  if (category === "all" || products.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-mh-text">Items in this category</h2>
        <Link
          href={homeCategorySearchHref(category)}
          className="text-sm font-medium text-mh-primary"
        >
          See all
        </Link>
      </div>
      <ul className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {products.map((product) => (
          <li key={product.id}>
            <button
              type="button"
              className="flex w-full min-w-0 flex-col overflow-hidden rounded-xl border border-border/80 bg-mh-surface text-left mh-shadow-card transition-shadow hover:shadow-md"
              onClick={() => {
                setDetailProduct(product);
                setDetailOpen(true);
              }}
            >
              <div className="relative aspect-square w-full bg-muted">
                <Image
                  src={product.imageUrl}
                  alt=""
                  fill
                  className="object-contain p-2"
                  sizes="33vw"
                />
              </div>
              <div className="space-y-0.5 p-2">
                <p className="line-clamp-2 text-[11px] font-semibold leading-tight text-mh-text sm:text-xs">
                  {product.name}
                </p>
                <p className="text-[11px] font-bold text-mh-primary sm:text-xs">
                  ${product.price.toFixed(2)}
                </p>
              </div>
            </button>
          </li>
        ))}
      </ul>
      <ProductDetailPanel
        product={detailProduct}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </section>
  );
}