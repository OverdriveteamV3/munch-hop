import {
  jacksonHeightsMerchants,
  jacksonHeightsProducts,
} from "@/services/demo/jackson-heights-catalog";
import type { MarketplaceCategorySlug, Merchant, Product } from "@/types/domain";

export type SortOption = "relevance" | "distance" | "price_low" | "price_high";

export interface MerchantFilters {
  query?: string;
  category?: MarketplaceCategorySlug | "all";
  maxDistanceBlocks?: number;
  openOnly?: boolean;
  sort?: SortOption;
}

export interface ProductFilters {
  query?: string;
  category?: MarketplaceCategorySlug | "all";
  maxDistanceBlocks?: number;
  maxPrice?: number;
  minPrice?: number;
  inStockOnly?: boolean;
  sort?: SortOption;
}

function merchantMatchesQuery(merchant: Merchant, q: string): boolean {
  const hay = `${merchant.name} ${merchant.category} ${merchant.description}`.toLowerCase();
  return hay.includes(q);
}

function productMatchesQuery(product: Product, merchant: Merchant | undefined, q: string): boolean {
  const hay = `${product.name} ${product.description} ${product.category} ${merchant?.name ?? ""}`.toLowerCase();
  return hay.includes(q);
}

export function searchMerchants(filters: MerchantFilters): Merchant[] {
  const q = filters.query?.trim().toLowerCase() ?? "";
  let list = [...jacksonHeightsMerchants];

  if (q) {
    list = list.filter((m) => merchantMatchesQuery(m, q));
  }
  if (filters.category && filters.category !== "all") {
    list = list.filter((m) => m.marketplaceCategory === filters.category);
  }
  if (filters.maxDistanceBlocks !== undefined) {
    list = list.filter((m) => m.distanceBlocks <= filters.maxDistanceBlocks!);
  }
  if (filters.openOnly) {
    list = list.filter((m) => m.isOpen);
  }

  return sortMerchants(list, filters.sort ?? (q ? "relevance" : "distance"), q);
}

export function searchProducts(filters: ProductFilters): Product[] {
  const q = filters.query?.trim().toLowerCase() ?? "";
  let list = [...jacksonHeightsProducts];

  if (q) {
    list = list.filter((p) => {
      const merchant = jacksonHeightsMerchants.find((m) => m.id === p.merchantId);
      return productMatchesQuery(p, merchant, q);
    });
  }
  if (filters.category && filters.category !== "all") {
    list = list.filter((p) => {
      const merchant = jacksonHeightsMerchants.find((m) => m.id === p.merchantId);
      return merchant?.marketplaceCategory === filters.category;
    });
  }
  if (filters.maxDistanceBlocks !== undefined) {
    list = list.filter((p) => {
      const merchant = jacksonHeightsMerchants.find((m) => m.id === p.merchantId);
      return (merchant?.distanceBlocks ?? 99) <= filters.maxDistanceBlocks!;
    });
  }
  if (filters.minPrice !== undefined) {
    list = list.filter((p) => p.price >= filters.minPrice!);
  }
  if (filters.maxPrice !== undefined) {
    list = list.filter((p) => p.price <= filters.maxPrice!);
  }
  if (filters.inStockOnly) {
    list = list.filter((p) => p.inStock);
  }

  return sortProducts(list, filters.sort ?? (q ? "relevance" : "relevance"), q);
}

export function autocompleteSuggestions(query: string, limit = 8): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const names = new Set<string>();
  for (const m of jacksonHeightsMerchants) {
    if (m.name.toLowerCase().includes(q)) names.add(m.name);
  }
  for (const p of jacksonHeightsProducts) {
    if (p.name.toLowerCase().includes(q)) names.add(p.name);
  }
  return [...names].slice(0, limit);
}

function sortMerchants(list: Merchant[], sort: SortOption, q: string) {
  const sorted = [...list];
  switch (sort) {
    case "distance":
      sorted.sort((a, b) => a.distanceBlocks - b.distanceBlocks);
      break;
    case "price_low":
      sorted.sort((a, b) => a.minOrder - b.minOrder);
      break;
    case "price_high":
      sorted.sort((a, b) => b.minOrder - a.minOrder);
      break;
  case "relevance":
    default:
      if (q) {
        sorted.sort((a, b) => scoreMerchant(a, q) - scoreMerchant(b, q));
      } else {
        sorted.sort((a, b) => (b.popularScore ?? 0) - (a.popularScore ?? 0));
      }
  }
  return sorted;
}

function sortProducts(list: Product[], sort: SortOption, q: string) {
  const sorted = [...list];
  switch (sort) {
    case "distance":
      sorted.sort((a, b) => merchantDistance(a) - merchantDistance(b));
      break;
    case "price_low":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "price_high":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "relevance":
    default:
      if (q) {
        sorted.sort((a, b) => scoreProduct(a, q) - scoreProduct(b, q));
      }
  }
  return sorted;
}

function merchantDistance(product: Product) {
  const m = jacksonHeightsMerchants.find((x) => x.id === product.merchantId);
  return m?.distanceBlocks ?? 99;
}

function scoreMerchant(merchant: Merchant, q: string) {
  const name = merchant.name.toLowerCase();
  if (name.startsWith(q)) return 0;
  if (name.includes(q)) return 1;
  return 2;
}

function scoreProduct(product: Product, q: string) {
  const name = product.name.toLowerCase();
  if (name.startsWith(q)) return 0;
  if (name.includes(q)) return 1;
  return 2;
}

export const marketplaceSections = {
  closest: () =>
    [...jacksonHeightsMerchants].sort((a, b) => a.distanceBlocks - b.distanceBlocks).slice(0, 6),
  popular: () =>
    [...jacksonHeightsMerchants]
      .sort((a, b) => (b.popularScore ?? 0) - (a.popularScore ?? 0))
      .slice(0, 6),
  ready15: () =>
    jacksonHeightsMerchants.filter((m) => m.deliveryEtaMax <= 15 && m.isOpen).slice(0, 6),
  localFavorites: () =>
    [...jacksonHeightsMerchants].sort((a, b) => b.rating - a.rating).slice(0, 6),
  convenience: () =>
    jacksonHeightsMerchants.filter((m) =>
      ["bodegas", "groceries", "household", "snacks", "drinks"].includes(m.marketplaceCategory),
    ).slice(0, 6),
  recentlyOrdered: (merchantIds: string[]) => {
    const set = new Set(merchantIds);
    return jacksonHeightsMerchants.filter((m) => set.has(m.id));
  },
};