import type { MarketplaceCategorySlug } from "@/types/domain";
import {
  Coffee,
  Cookie,
  CupSoda,
  Drumstick,
  Hammer,
  Pizza,
  Sandwich,
  ShoppingBasket,
  Store,
  Truck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface MarketplaceCategory {
  slug: MarketplaceCategorySlug;
  label: string;
  icon: LucideIcon;
}

export const marketplaceCategories: MarketplaceCategory[] = [
  { slug: "bodegas", label: "Bodegas", icon: Store },
  { slug: "pizza", label: "Pizza", icon: Pizza },
  { slug: "groceries", label: "Groceries", icon: ShoppingBasket },
  { slug: "food-trucks", label: "Food trucks", icon: Truck },
  { slug: "delis", label: "Delis", icon: Sandwich },
  { slug: "bakeries", label: "Bakeries", icon: Cookie },
  { slug: "coffee", label: "Coffee", icon: Coffee },
  { slug: "snacks", label: "Snacks", icon: Drumstick },
  { slug: "drinks", label: "Drinks", icon: CupSoda },
  { slug: "household", label: "Household essentials", icon: Hammer },
];

export const suggestedSearches = [
  "breakfast sandwich",
  "pepperoni slice",
  "oat milk",
  "paper towels",
  "empanadas",
  "cold brew",
];