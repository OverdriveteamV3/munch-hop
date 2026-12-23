"use client";

import { useAddToCart } from "@/hooks/use-add-to-cart";
import type { Product } from "@/types/domain";
import type { AddToCartOptions } from "@/stores/use-cart-store";
import { createContext, useContext, type ReactNode } from "react";

interface AddToCartContextValue {
  tryAdd: (product: Product, options?: AddToCartOptions | number) => boolean;
}

const AddToCartContext = createContext<AddToCartContextValue | null>(null);

export function AddToCartProvider({ children }: { children: ReactNode }) {
  const { tryAdd, dialog } = useAddToCart();
  return (
    <AddToCartContext.Provider value={{ tryAdd }}>
      {children}
      {dialog}
    </AddToCartContext.Provider>
  );
}

export function useAddToCartContext() {
  const ctx = useContext(AddToCartContext);
  if (!ctx) {
    throw new Error("useAddToCartContext must be used within AddToCartProvider");
  }
  return ctx;
}