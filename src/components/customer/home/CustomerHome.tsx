"use client";

import {
  CategoryNav,
  type HomeCategoryFilter,
} from "@/components/customer/home/CategoryNav";
import { FirstOrderPromoBanner } from "@/components/customer/home/FirstOrderPromoBanner";
import { HomeCategoryProductsRow } from "@/components/customer/home/HomeCategoryProductsRow";
import { MarketplaceSectionRow } from "@/components/customer/home/MarketplaceSectionRow";
import { HomeMarketplaceHeading } from "@/components/customer/home/HomeMarketplaceHeading";
import { PromotionalHero } from "@/components/customer/home/PromotionalHero";
import { MarketplaceSearchField } from "@/components/customer/search/MarketplaceSearchField";
import { orders } from "@/services/demo";
import {
  filterMerchantsByHomeCategory,
  homeCategorySearchHref,
} from "@/lib/home-category-filter";
import { marketplaceSections } from "@/services/marketplace/search";
import { useMemo, useState } from "react";

export function CustomerHome() {
  const [category, setCategory] = useState<HomeCategoryFilter>("all");

  const recentMerchantIds = orders
    .filter((o) => o.customerId === "user-customer-1")
    .map((o) => o.merchantId);

  const sections = useMemo(
    () => [
      {
        key: "closest",
        title: "Closest to you",
        merchants: filterMerchantsByHomeCategory(marketplaceSections.closest(), category),
        seeAllHref: "/customer/search?sort=distance",
      },
      {
        key: "popular",
        title: "Popular in your neighborhood",
        merchants: filterMerchantsByHomeCategory(marketplaceSections.popular(), category),
        seeAllHref: "/customer/search",
      },
      {
        key: "ready15",
        title: "Ready in 15 minutes",
        merchants: filterMerchantsByHomeCategory(marketplaceSections.ready15(), category),
      },
      {
        key: "localFavorites",
        title: "Local favorites",
        merchants: filterMerchantsByHomeCategory(marketplaceSections.localFavorites(), category),
      },
      {
        key: "convenience",
        title: "Convenience essentials",
        merchants: filterMerchantsByHomeCategory(marketplaceSections.convenience(), category),
        seeAllHref: "/customer/search?category=bodegas",
      },
      {
        key: "recent",
        title: "Recently ordered",
        merchants: filterMerchantsByHomeCategory(
          marketplaceSections.recentlyOrdered(recentMerchantIds),
          category,
        ),
      },
    ],
    [category, recentMerchantIds],
  );

  const visibleSections = sections.filter((s) => s.merchants.length > 0);

  return (
    <div className="space-y-7">
      <div className="space-y-4">
        <HomeMarketplaceHeading />
        <MarketplaceSearchField />
      </div>
      <PromotionalHero />
      <CategoryNav selected={category} onSelect={setCategory} />
      <HomeCategoryProductsRow category={category} />
      {visibleSections.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground">
          No stores or items in this category right now. Try another category or{" "}
          <button
            type="button"
            className="font-semibold text-mh-primary hover:underline"
            onClick={() => setCategory("all")}
          >
            show everything
          </button>
          .
        </p>
      ) : (
        visibleSections.map((section) => (
          <MarketplaceSectionRow
            key={section.key}
            title={section.title}
            merchants={section.merchants}
            seeAllHref={
              category === "all"
                ? section.seeAllHref
                : homeCategorySearchHref(category)
            }
          />
        ))
      )}
      <FirstOrderPromoBanner />
    </div>
  );
}