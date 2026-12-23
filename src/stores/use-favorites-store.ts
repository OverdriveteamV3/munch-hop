"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { storageKeys } from "@/lib/storage";

interface FavoritesState {
  merchantIds: string[];
  toggle: (merchantId: string) => void;
  isFavorite: (merchantId: string) => boolean;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      merchantIds: [],
      toggle: (merchantId) => {
        const current = get().merchantIds;
        const next = current.includes(merchantId)
          ? current.filter((id) => id !== merchantId)
          : [...current, merchantId];
        set({ merchantIds: next });
      },
      isFavorite: (merchantId) => get().merchantIds.includes(merchantId),
    }),
    { name: storageKeys.favorites },
  ),
);