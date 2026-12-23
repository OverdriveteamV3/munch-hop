"use client";

import { marketplaceCategories } from "@/config/marketplace-categories";
import type { MarketplaceCategorySlug } from "@/types/domain";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface CategoryNavProps {
  active?: MarketplaceCategorySlug | "all";
}

export function CategoryNav({ active = "all" }: CategoryNavProps) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-mh-text">Categories</p>
      <div className="-mx-1 flex gap-2 overflow-x-auto pb-1 md:mx-0 md:grid md:grid-cols-5 md:gap-2 md:overflow-visible lg:grid-cols-5 xl:grid-cols-10">
        {marketplaceCategories.map((cat) => {
          const Icon = cat.icon;
          const selected = active === cat.slug;
          return (
            <Link
              key={cat.slug}
              href={`/customer/search?category=${cat.slug}`}
              className={cn(
                "flex min-h-[44px] min-w-[120px] shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors md:min-w-0",
                selected
                  ? "border-mh-primary bg-accent text-mh-primary"
                  : "border-border bg-mh-surface text-mh-text hover:bg-muted",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{cat.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}