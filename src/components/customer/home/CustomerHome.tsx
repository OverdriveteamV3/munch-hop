"use client";

import { CategoryNav } from "@/components/customer/home/CategoryNav";
import { MarketplaceSectionRow } from "@/components/customer/home/MarketplaceSectionRow";
import { PromotionalHero } from "@/components/customer/home/PromotionalHero";
import { MarketplaceSearchField } from "@/components/customer/search/MarketplaceSearchField";
import { orders } from "@/services/demo";
import { marketplaceSections } from "@/services/marketplace/search";

export function CustomerHome() {
  const recentMerchantIds = orders
    .filter((o) => o.customerId === "user-customer-1")
    .map((o) => o.merchantId);

  return (
    <div className="space-y-8">
      <MarketplaceSearchField />
      <PromotionalHero />
      <CategoryNav />
      <MarketplaceSectionRow
        title="Closest to you"
        merchants={marketplaceSections.closest()}
        seeAllHref="/customer/search?sort=distance"
      />
      <MarketplaceSectionRow
        title="Popular in your neighborhood"
        merchants={marketplaceSections.popular()}
        seeAllHref="/customer/search"
      />
      <MarketplaceSectionRow
        title="Ready in 15 minutes"
        merchants={marketplaceSections.ready15()}
      />
      <MarketplaceSectionRow
        title="Local favorites"
        merchants={marketplaceSections.localFavorites()}
      />
      <MarketplaceSectionRow
        title="Convenience essentials"
        merchants={marketplaceSections.convenience()}
        seeAllHref="/customer/search?category=bodegas"
      />
      <MarketplaceSectionRow
        title="Recently ordered"
        merchants={marketplaceSections.recentlyOrdered(recentMerchantIds)}
      />
    </div>
  );
}