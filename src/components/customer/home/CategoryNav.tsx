"use client";

import { cn } from "@/lib/utils";
import type { MarketplaceCategorySlug } from "@/types/domain";
import type { LucideIcon } from "lucide-react";
import {
  Candy,
  CupSoda,
  Grid2x2,
  IceCreamCone,
  Pizza,
  ShoppingBasket,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";

export type HomeCategoryFilter =
  | MarketplaceCategorySlug
  | "all"
  | "candy"
  | "ice-cream";

const showcaseCategories: {
  label: string;
  slug: HomeCategoryFilter;
  icon: LucideIcon;
  /** Full search browse when "all" */
  href?: string;
}[] = [
  { label: "Food", slug: "delis", icon: UtensilsCrossed },
  { label: "Bodega", slug: "bodegas", icon: Store },
  { label: "Pizza", slug: "pizza", icon: Pizza },
  { label: "Drinks", slug: "drinks", icon: CupSoda },
  { label: "Groceries", slug: "groceries", icon: ShoppingBasket },
  { label: "Candy", slug: "candy", icon: Candy },
  { label: "Ice cream", slug: "ice-cream", icon: IceCreamCone },
  { label: "More", slug: "all", icon: Grid2x2, href: "/customer/search" },
];

interface CategoryNavProps {
  selected: HomeCategoryFilter;
  onSelect: (slug: HomeCategoryFilter) => void;
}

export function CategoryNav({ selected, onSelect }: CategoryNavProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-mh-text">Categories</h2>
        {selected !== "all" ? (
          <button
            type="button"
            className="text-xs font-semibold text-mh-primary hover:underline"
            onClick={() => onSelect("all")}
          >
            Clear filter
          </button>
        ) : null}
      </div>
      <div className="-mx-1 flex gap-4 overflow-x-auto pb-1 md:mx-0 md:justify-between md:overflow-visible">
        {showcaseCategories.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selected === cat.slug;
          const inner = (
            <>
              <span
                className={cn(
                  "flex h-14 w-14 items-center justify-center rounded-full ring-1 transition-transform",
                  isSelected
                    ? "bg-mh-primary text-white ring-mh-primary shadow-md"
                    : "bg-mh-primary-soft text-mh-primary ring-mh-primary/10 hover:scale-105",
                )}
              >
                <Icon className="h-6 w-6" strokeWidth={2} />
              </span>
              <span
                className={cn(
                  "text-center text-xs font-semibold",
                  isSelected ? "text-mh-primary" : "text-mh-text",
                )}
              >
                {cat.label}
              </span>
            </>
          );

          if (cat.href && cat.slug === "all" && !isSelected) {
            return (
              <Link
                key={cat.label}
                href={cat.href}
                className="flex w-[72px] shrink-0 flex-col items-center gap-2 md:w-auto md:flex-1"
              >
                {inner}
              </Link>
            );
          }

          return (
            <button
              key={cat.label}
              type="button"
              onClick={() => onSelect(isSelected && cat.slug !== "all" ? "all" : cat.slug)}
              className="flex w-[72px] shrink-0 flex-col items-center gap-2 md:w-auto md:flex-1"
            >
              {inner}
            </button>
          );
        })}
      </div>
    </div>
  );
}