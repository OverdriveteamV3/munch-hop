"use client";

import { StoreCard } from "@/components/cards/StoreCard";
import { MarketplaceSearchFilters } from "@/components/customer/search/MarketplaceSearchFilters";
import { MarketplaceSearchField } from "@/components/customer/search/MarketplaceSearchField";
import { ProductDetailPanel } from "@/components/customer/product/ProductDetailPanel";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  searchMerchants,
  searchProducts,
  type SortOption,
} from "@/services/marketplace/search";
import { useResolvedProducts } from "@/hooks/use-resolved-demo-media";
import type { MarketplaceCategorySlug, Product } from "@/types/domain";
import { Package, Store } from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useSearchHistoryStore } from "@/stores/use-search-history-store";

function MarketplaceSearchContent() {
  const router = useRouter();
  const params = useSearchParams();
  const addSearch = useSearchHistoryStore((s) => s.addSearch);

  const initialQuery = params.get("q") ?? "";
  const paramCategory = params.get("category");
  const initialCategory =
    paramCategory && paramCategory !== "all"
      ? (paramCategory as MarketplaceCategorySlug)
      : ("all" as const);
  const initialSort = (params.get("sort") as SortOption | null) ?? "relevance";

  const [query, setQuery] = useState(initialQuery);
  const [tab, setTab] = useState<"products" | "merchants">("products");
  const [category, setCategory] = useState<MarketplaceCategorySlug | "all">(initialCategory);
  const [maxDistance, setMaxDistance] = useState("8");
  const [maxPrice, setMaxPrice] = useState("50");
  const [inStockOnly, setInStockOnly] = useState(true);
  const [openOnly, setOpenOnly] = useState(false);
  const [sort, setSort] = useState<SortOption>(initialSort);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const merchantResults = useMemo(
    () =>
      searchMerchants({
        query,
        category,
        maxDistanceBlocks: Number(maxDistance) || undefined,
        openOnly,
        sort,
      }),
    [query, category, maxDistance, openOnly, sort],
  );

  const productResultsRaw = useMemo(
    () =>
      searchProducts({
        query,
        category,
        maxDistanceBlocks: Number(maxDistance) || undefined,
        maxPrice: Number(maxPrice) || undefined,
        inStockOnly,
        sort,
      }),
    [query, category, maxDistance, maxPrice, inStockOnly, sort],
  );
  const productResults = useResolvedProducts(productResultsRaw);

  const syncUrl = (nextQuery: string) => {
    const sp = new URLSearchParams();
    if (nextQuery) sp.set("q", nextQuery);
    if (category !== "all") sp.set("category", category);
    if (sort !== "relevance") sp.set("sort", sort);
    router.replace(`/customer/search?${sp.toString()}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-mh-text">Search</h1>
        <p className="text-sm text-muted-foreground">
          Browse merchants and items across Jackson Heights (demo zone).
        </p>
      </div>

      <MarketplaceSearchField
        key={initialQuery}
        defaultQuery={query}
        onSubmitQuery={(term) => {
          setQuery(term);
          addSearch(term);
          syncUrl(term);
        }}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,280px)_1fr]">
        <MarketplaceSearchFilters
          category={category}
          maxDistance={maxDistance}
          maxPrice={maxPrice}
          inStockOnly={inStockOnly}
          openOnly={openOnly}
          sort={sort}
          onCategoryChange={setCategory}
          onMaxDistanceChange={setMaxDistance}
          onMaxPriceChange={setMaxPrice}
          onInStockOnlyChange={setInStockOnly}
          onOpenOnlyChange={setOpenOnly}
          onSortChange={setSort}
        />

        <div className="space-y-4">
          <div className="flex gap-2">
            <Button
              type="button"
              variant={tab === "products" ? "default" : "outline"}
              className="rounded-xl"
              onClick={() => setTab("products")}
            >
              Products ({productResults.length})
            </Button>
            <Button
              type="button"
              variant={tab === "merchants" ? "default" : "outline"}
              className="rounded-xl"
              onClick={() => setTab("merchants")}
            >
              Merchants ({merchantResults.length})
            </Button>
          </div>

          {tab === "merchants" ? (
            merchantResults.length === 0 ? (
              <EmptyState
                icon={Store}
                title="No merchants found"
                description="Try widening distance or changing category filters."
              />
            ) : (
              <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                {merchantResults.map((m) => (
                  <StoreCard key={m.id} merchant={m} compact className="min-w-0" />
                ))}
              </div>
            )
          ) : productResults.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No products found"
              description="Adjust filters or search for another item."
            />
          ) : (
            <ul className="divide-y divide-border rounded-xl border border-border bg-mh-surface">
              {productResults.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    className="flex w-full gap-3 p-3 text-left hover:bg-muted/50"
                    onClick={() => {
                      setDetailProduct(product);
                      setDetailOpen(true);
                    }}
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <Image
                        src={product.imageUrl}
                        alt=""
                        fill
                        className="object-contain p-2"
                      />
                    </div>
                    <div>
                      <p className="font-medium text-mh-text">{product.name}</p>
                      <p className="text-xs text-muted-foreground">{product.description}</p>
                      <p className="mt-1 text-sm font-semibold text-mh-primary">
                        ${product.price.toFixed(2)}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <ProductDetailPanel
        product={detailProduct}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </div>
  );
}

export function MarketplaceSearchView() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading search…</p>}>
      <MarketplaceSearchContent />
    </Suspense>
  );
}