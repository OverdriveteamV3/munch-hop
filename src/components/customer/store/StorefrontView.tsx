"use client";

import { ProductDetailPanel } from "@/components/customer/product/ProductDetailPanel";
import { SearchBar } from "@/components/shared/SearchBar";
import { ToastNotification } from "@/components/shared/ToastNotification";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useResolvedMerchant } from "@/hooks/use-resolved-demo-media";
import { useMarketplaceProducts } from "@/hooks/use-marketplace-products";
import { useAddToCartContext } from "@/components/providers/add-to-cart-provider";
import { useFavoritesStore } from "@/stores/use-favorites-store";
import type { Merchant, Product } from "@/types/domain";
import { Clock, Heart, MapPin, Plus, Star } from "lucide-react";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";

interface StorefrontViewProps {
  merchant: Merchant;
}

export function StorefrontView({ merchant }: StorefrontViewProps) {
  const store = useResolvedMerchant(merchant);
  const products = useMarketplaceProducts(store.id);
  const [menuQuery, setMenuQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("Popular");
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const { tryAdd } = useAddToCartContext();
  const toggleFavorite = useFavoritesStore((s) => s.toggle);
  const isFavorite = useFavoritesStore((s) => s.isFavorite(store.id));
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  const categories = useMemo(() => {
    const cats = new Set<string>();
    if (products.some((p) => p.isPopular)) cats.add("Popular");
    products.forEach((p) => cats.add(p.category));
    return ["Popular", ...[...cats].filter((c) => c !== "Popular")];
  }, [products]);

  const filteredBySearch = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q),
    );
  }, [products, menuQuery]);

  const itemsForSection = (category: string) => {
    if (category === "Popular") {
      return filteredBySearch.filter((p) => p.isPopular);
    }
    return filteredBySearch.filter((p) => p.category === category);
  };

  const openProduct = (product: Product) => {
    setDetailProduct(product);
    setDetailOpen(true);
  };

  const scrollToCategory = (category: string) => {
    setActiveCategory(category);
    sectionRefs.current[category]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-5">
      <div className="relative h-40 overflow-hidden rounded-xl bg-muted md:h-48">
        <Image src={store.coverImageUrl} alt="" fill className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <Button
          type="button"
          size="icon"
          variant="secondary"
          className="absolute top-3 right-3 h-10 w-10 rounded-full"
          onClick={() => toggleFavorite(store.id)}
        >
          <Heart
            className={cn(
              "h-4 w-4",
              isFavorite ? "fill-red-500 text-red-500" : "text-mh-text",
            )}
          />
        </Button>
      </div>

      <div className="flex gap-3">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-mh-surface">
          <Image src={store.logoUrl} alt="" fill className="object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-semibold text-mh-text">{store.name}</h1>
          <p className="text-sm text-muted-foreground">{store.description}</p>
          <p className="text-xs text-muted-foreground">{store.address}</p>
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-mh-rating text-mh-rating" />
              {store.rating} ({store.reviewCount})
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />~{store.distanceBlocks} blocks (simulated)
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {store.deliveryEtaMin}–{store.deliveryEtaMax} min
            </span>
            <Badge variant="outline">{store.isOpen ? "Open" : "Closed"}</Badge>
          </div>
        </div>
      </div>

      <SearchBar
        value={menuQuery}
        onChange={setMenuQuery}
        placeholder="Search this menu"
        className="max-w-xl"
      />

      <div className="sticky top-[7.5rem] z-30 -mx-1 flex gap-2 overflow-x-auto border-b border-border bg-background py-2 md:top-28">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => scrollToCategory(cat)}
            className={cn(
              "shrink-0 rounded-lg px-3 py-2 text-sm font-medium",
              activeCategory === cat
                ? "bg-mh-primary text-white"
                : "bg-muted text-mh-text hover:bg-accent",
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-8">
        {categories.map((category) => {
          const items = itemsForSection(category);
          if (items.length === 0) return null;
          return (
            <section
              key={category}
              ref={(el) => {
                sectionRefs.current[category] = el;
              }}
              className="scroll-mt-40 space-y-3"
            >
              <h2 className="text-base font-semibold text-mh-text">{category}</h2>
              <ul className="divide-y divide-border rounded-xl border border-border bg-mh-surface">
                {items.map((product) => (
                  <li key={product.id} className="flex gap-3 p-3">
                    <button
                      type="button"
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted"
                      onClick={() => openProduct(product)}
                    >
                      <Image
                        src={product.imageUrl}
                        alt=""
                        fill
                        className="object-contain p-2"
                      />
                    </button>
                    <div className="min-w-0 flex-1 text-left">
                      <button type="button" className="text-left" onClick={() => openProduct(product)}>
                        <p className="font-medium text-mh-text">{product.name}</p>
                        <p className="line-clamp-2 text-xs text-muted-foreground">
                          {product.description}
                        </p>
                      </button>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <p className="font-semibold text-mh-text">
                          ${product.price.toFixed(2)}
                        </p>
                        <Button
                          type="button"
                          size="sm"
                          className="h-10 rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
                          disabled={!product.inStock || !store.isOpen}
                          onClick={() => {
                            if (tryAdd(product)) {
                              ToastNotification.success("Added", product.name);
                            }
                          }}
                        >
                          <Plus className="h-4 w-4" />
                          Quick add
                        </Button>
                      </div>
                      {!product.inStock ? (
                        <p className="mt-1 text-xs text-destructive">Out of stock</p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <ProductDetailPanel
        product={detailProduct}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </div>
  );
}