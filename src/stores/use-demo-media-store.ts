"use client";

import {
  buildMerchantCoverAssignments,
  buildProductAssignments,
} from "@/lib/demo-media/resolve";
import { jacksonHeightsMerchants, jacksonHeightsProductTypes } from "@/services/demo/jackson-heights-catalog";
import { create } from "zustand";

interface DemoMediaState {
  epoch: number;
  lastRefreshedAt: string;
  productImages: Record<string, string>;
  merchantCovers: Record<string, string>;
  refresh: () => void;
  productImage: (productId: string, fallback: string) => string;
  merchantCover: (merchantId: string, fallback: string) => string;
}

export const useDemoMediaStore = create<DemoMediaState>((set, get) => ({
  epoch: 0,
  lastRefreshedAt: new Date(0).toISOString(),
  productImages: buildProductAssignments(jacksonHeightsProductTypes),
  merchantCovers: buildMerchantCoverAssignments(jacksonHeightsMerchants),
  refresh: () => {
    set({
      epoch: get().epoch + 1,
      lastRefreshedAt: new Date().toISOString(),
      productImages: buildProductAssignments(jacksonHeightsProductTypes),
      merchantCovers: buildMerchantCoverAssignments(jacksonHeightsMerchants),
    });
  },
  productImage: (productId, fallback) => {
    const assigned = get().productImages[productId];
    if (
      assigned &&
      !/munchhop|app-screen|local-favorites-app/i.test(assigned)
    ) {
      return assigned;
    }
    return fallback;
  },
  merchantCover: (merchantId, fallback) =>
    get().merchantCovers[merchantId] ?? fallback,
}));