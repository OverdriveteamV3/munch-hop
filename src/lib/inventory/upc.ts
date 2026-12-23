import type { Product } from "@/types/domain";

/** Demo UPC derived from catalog index — not real GS1 data. */
export function upcForProduct(product: Product, catalogIndex: number): string {
  const base = String(100000000000 + catalogIndex * 37 + product.id.length * 11);
  return base.slice(0, 12);
}

export function normalizeUpc(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 14);
}