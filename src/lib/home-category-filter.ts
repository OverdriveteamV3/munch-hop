import type { HomeCategoryFilter } from "@/components/customer/home/CategoryNav";
import {
  jacksonHeightsProductTypes,
  jacksonHeightsProducts,
  getProductsForMerchant,
} from "@/services/demo/jackson-heights-catalog";
import { searchProducts } from "@/services/marketplace/search";
import type { Merchant, Product } from "@/types/domain";

const CANDY_MENU = /candy|chocolate|gummy|snickers|hershey|haribo|m&m/i;
const ICE_MENU = /ice cream|gelato|frozen|pint|klondike|drumstick/i;

export function isCandyProduct(product: Product): boolean {
  const tag = jacksonHeightsProductTypes[product.id];
  if (tag === "snacks" && CANDY_MENU.test(`${product.name} ${product.category}`)) {
    return true;
  }
  return CANDY_MENU.test(product.name) || product.category.toLowerCase().includes("candy");
}

export function isIceCreamProduct(product: Product): boolean {
  const tag = jacksonHeightsProductTypes[product.id];
  if (tag === "frozen") return true;
  return ICE_MENU.test(`${product.name} ${product.description} ${product.category}`);
}

export function merchantMatchesHomeCategory(
  merchant: Merchant,
  category: HomeCategoryFilter,
): boolean {
  if (category === "all") return true;
  if (category === "candy") {
    if (merchant.marketplaceCategory === "snacks") return true;
    return getProductsForMerchant(merchant.id).some(isCandyProduct);
  }
  if (category === "ice-cream") {
    return getProductsForMerchant(merchant.id).some(isIceCreamProduct);
  }
  return merchant.marketplaceCategory === category;
}

export function filterMerchantsByHomeCategory(
  merchants: Merchant[],
  category: HomeCategoryFilter,
): Merchant[] {
  if (category === "all") return merchants;
  return merchants.filter((m) => merchantMatchesHomeCategory(m, category));
}

export function productsForHomeCategory(category: HomeCategoryFilter): Product[] {
  if (category === "all") return [];
  if (category === "candy") {
    return jacksonHeightsProducts.filter((p) => p.inStock && isCandyProduct(p));
  }
  if (category === "ice-cream") {
    return jacksonHeightsProducts.filter((p) => p.inStock && isIceCreamProduct(p));
  }
  return searchProducts({ category, inStockOnly: true });
}

export function homeCategorySearchHref(category: HomeCategoryFilter): string {
  if (category === "all") return "/customer/search";
  if (category === "candy") return "/customer/search?category=snacks";
  if (category === "ice-cream") return "/customer/search?q=ice+cream";
  return `/customer/search?category=${category}`;
}