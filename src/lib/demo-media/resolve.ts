import type { MarketplaceCategorySlug } from "@/types/domain";
import {
  DEMO_MEDIA_ASSETS,
  DEMO_MEDIA_BY_TAG,
  type DemoMediaAsset,
} from "@/services/demo/demo-media-catalog";

const PRODUCT_IMAGE_BLOCKLIST =
  /munchhop|app-screen|app_screen|local-favorites-app|feast.on.purple|marketing|^\/demo\/media\/D[0-9A-F]{8}-|\/demo\/media\/image\./i;

/** Only real product / food photography — never app mockups or brand artwork. */
export function isProductEligibleMedia(asset: DemoMediaAsset): boolean {
  if (asset.tags.includes("marketing")) return false;
  if (PRODUCT_IMAGE_BLOCKLIST.test(asset.path)) return false;
  if (PRODUCT_IMAGE_BLOCKLIST.test(asset.title)) return false;
  return true;
}

function pick<T>(items: T[]): T | undefined {
  if (items.length === 0) return undefined;
  return items[Math.floor(Math.random() * items.length)];
}

function eligiblePool(assets: DemoMediaAsset[]): DemoMediaAsset[] {
  return assets.filter(isProductEligibleMedia);
}

export function poolForProductTag(tag: string): DemoMediaAsset[] {
  const direct = eligiblePool(DEMO_MEDIA_BY_TAG[tag] ?? []);
  if (direct.length > 0) return direct;
  const fallback = eligiblePool(DEMO_MEDIA_BY_TAG.default ?? []);
  if (fallback.length > 0) return fallback;
  return eligiblePool(DEMO_MEDIA_ASSETS);
}

const MERCHANT_COVER_TAGS: Record<MarketplaceCategorySlug, string[]> = {
  bodegas: ["sandwich", "snacks", "drinks", "default"],
  pizza: ["pizza", "food"],
  groceries: ["pantry", "frozen", "default"],
  "food-trucks": ["tacos", "bowl", "food"],
  delis: ["sandwich", "food"],
  bakeries: ["bakery", "food"],
  coffee: ["bakery", "drinks", "default"],
  snacks: ["snacks", "bundle"],
  drinks: ["drinks"],
  household: ["household", "default"],
};

export function poolForMerchantCategory(
  category: MarketplaceCategorySlug,
): DemoMediaAsset[] {
  const tags = MERCHANT_COVER_TAGS[category] ?? ["default"];
  const merged: DemoMediaAsset[] = [];
  for (const tag of tags) {
    merged.push(...eligiblePool(DEMO_MEDIA_BY_TAG[tag] ?? []));
  }
  const pool = merged.length > 0 ? merged : eligiblePool(DEMO_MEDIA_ASSETS);
  return pool.filter((a) => !PRODUCT_IMAGE_BLOCKLIST.test(a.path));
}

export function pickProductImagePath(tag: string): string {
  return pick(poolForProductTag(tag))?.path ?? "/marketplace/products/default.svg";
}

export function pickMerchantCoverPath(category: MarketplaceCategorySlug): string {
  return (
    pick(poolForMerchantCategory(category))?.path ??
    "/marketplace/hero.svg"
  );
}

export function buildProductAssignments(
  productTypes: Record<string, string>,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [productId, tag] of Object.entries(productTypes)) {
    out[productId] = pickProductImagePath(tag);
  }
  return out;
}

export function buildMerchantCoverAssignments(
  merchants: { id: string; marketplaceCategory: MarketplaceCategorySlug }[],
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of merchants) {
    out[m.id] = pickMerchantCoverPath(m.marketplaceCategory);
  }
  return out;
}