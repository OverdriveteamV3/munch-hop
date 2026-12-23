"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Cart,
  CartItem,
  Product,
  SubstitutionPreference,
} from "@/types/domain";
import { storageKeys } from "@/lib/storage";
import { getMerchantById } from "@/services/demo";

export interface AddToCartOptions {
  quantity?: number;
  specialInstructions?: string;
  substitutionPreference?: SubstitutionPreference;
}

export type AddToCartResult = "added" | "merchant_conflict";

interface CartState extends Cart {
  addProduct: (
    product: Product,
    options?: number | AddToCartOptions,
  ) => AddToCartResult;
  replaceCartWithProduct: (
    product: Product,
    options?: number | AddToCartOptions,
  ) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  updateLineItem: (
    productId: string,
    patch: Partial<Pick<CartItem, "specialInstructions" | "substitutionPreference">>,
  ) => void;
  clear: () => void;
  itemCount: () => number;
  subtotalCents: () => number;
  merchantName: () => string | null;
}

const emptyCart = (): Cart => ({
  merchantId: null,
  items: [],
  updatedAt: new Date().toISOString(),
});

function lineFromProduct(
  product: Product,
  quantity: number,
  lineExtras: Pick<CartItem, "specialInstructions" | "substitutionPreference">,
): CartItem {
  return {
    productId: product.id,
    merchantId: product.merchantId,
    name: product.name,
    price: product.price,
    quantity,
    imageUrl: product.imageUrl,
    ...lineExtras,
  };
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      ...emptyCart(),
      addProduct: (product, options = 1) => {
        const opts: AddToCartOptions =
          typeof options === "number" ? { quantity: options } : options;
        const quantity = opts.quantity ?? 1;
        const state = get();
        const lineExtras = {
          specialInstructions: opts.specialInstructions,
          substitutionPreference: opts.substitutionPreference,
        };
        if (state.merchantId && state.merchantId !== product.merchantId) {
          return "merchant_conflict";
        }
        const existing = state.items.find((i) => i.productId === product.id);
        let items: CartItem[];
        if (existing) {
          items = state.items.map((i) =>
            i.productId === product.id
              ? {
                  ...i,
                  quantity: i.quantity + quantity,
                  specialInstructions:
                    lineExtras.specialInstructions ?? i.specialInstructions,
                  substitutionPreference:
                    lineExtras.substitutionPreference ?? i.substitutionPreference,
                }
              : i,
          );
        } else {
          items = [
            ...state.items,
            lineFromProduct(product, quantity, lineExtras),
          ];
        }
        set({
          merchantId: product.merchantId,
          items,
          updatedAt: new Date().toISOString(),
        });
        return "added";
      },
      replaceCartWithProduct: (product, options = 1) => {
        const opts: AddToCartOptions =
          typeof options === "number" ? { quantity: options } : options;
        const quantity = opts.quantity ?? 1;
        const lineExtras = {
          specialInstructions: opts.specialInstructions,
          substitutionPreference: opts.substitutionPreference,
        };
        set({
          merchantId: product.merchantId,
          items: [lineFromProduct(product, quantity, lineExtras)],
          updatedAt: new Date().toISOString(),
        });
      },
      removeItem: (productId) => {
        const items = get().items.filter((i) => i.productId !== productId);
        set({
          items,
          merchantId: items.length ? get().merchantId : null,
          updatedAt: new Date().toISOString(),
        });
      },
      setQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        const items = get().items.map((i) =>
          i.productId === productId ? { ...i, quantity } : i,
        );
        set({ items, updatedAt: new Date().toISOString() });
      },
      updateLineItem: (productId, patch) => {
        const items = get().items.map((i) =>
          i.productId === productId ? { ...i, ...patch } : i,
        );
        set({ items, updatedAt: new Date().toISOString() });
      },
      clear: () => set(emptyCart()),
      itemCount: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),
      subtotalCents: () =>
        get().items.reduce(
          (sum, i) => sum + Math.round(i.price * 100) * i.quantity,
          0,
        ),
      merchantName: () => {
        const id = get().merchantId;
        if (!id) return null;
        return getMerchantById(id)?.name ?? null;
      },
    }),
    { name: storageKeys.cart },
  ),
);