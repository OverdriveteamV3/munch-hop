import type { Merchant, Product } from "@/types/domain";
import {
  getMerchantById,
  getProductsByMerchant,
  merchants,
  products,
} from "@/services/demo";

/** Swap implementations when live catalog APIs are available. */
export const catalogApi = {
  listMerchants(): Promise<Merchant[]> {
    return Promise.resolve([...merchants]);
  },
  getMerchant(id: string): Promise<Merchant | null> {
    return Promise.resolve(getMerchantById(id) ?? null);
  },
  listProducts(merchantId?: string): Promise<Product[]> {
    if (merchantId) return Promise.resolve(getProductsByMerchant(merchantId));
    return Promise.resolve([...products]);
  },
};