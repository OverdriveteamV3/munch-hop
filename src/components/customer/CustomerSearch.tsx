"use client";

import { StoreCard } from "@/components/cards/StoreCard";
import { ProductCard } from "@/components/cards/ProductCard";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { SearchBar } from "@/components/shared/SearchBar";
import { merchants, products } from "@/services/demo";
import { useMemo, useState } from "react";

export function CustomerSearch() {
  const [query, setQuery] = useState("");

  const filteredMerchants = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return merchants;
    return merchants.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q),
    );
  }, [query]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="space-y-8">
      <SectionIntro
        title="Search"
        description="Find stores and items in your delivery zone."
      />
      <SearchBar value={query} onChange={setQuery} className="max-w-xl" />
      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-mh-text">Stores</h2>
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          {filteredMerchants.map((m) => (
            <StoreCard key={m.id} merchant={m} compact className="min-w-0" />
          ))}
        </div>
      </section>
      {query ? (
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-mh-text">Items</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}