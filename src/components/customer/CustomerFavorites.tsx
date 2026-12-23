"use client";

import { StoreCard } from "@/components/cards/StoreCard";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { getMerchantById } from "@/services/demo";
import { useFavoritesStore } from "@/stores/use-favorites-store";
import { Heart } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

export function CustomerFavorites() {
  const merchantIds = useFavoritesStore((s) => s.merchantIds);

  const merchants = useMemo(
    () =>
      merchantIds
        .map((id) => getMerchantById(id))
        .filter((m): m is NonNullable<typeof m> => m != null),
    [merchantIds],
  );

  return (
    <div className="space-y-6">
      <SectionIntro
        title="Favorites"
        description="Stores you saved with the heart icon — order again in one tap."
      />

      {merchants.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favorites yet"
          description="When you find a store you love, tap the heart on its card to save it here."
        >
          <Button
            type="button"
            className="mt-6 h-11 min-h-[44px] rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
            render={<Link href="/customer" />}
          >
            Browse stores
          </Button>
        </EmptyState>
      ) : (
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          {merchants.map((merchant) => (
            <StoreCard key={merchant.id} merchant={merchant} compact className="min-w-0" />
          ))}
        </div>
      )}
    </div>
  );
}