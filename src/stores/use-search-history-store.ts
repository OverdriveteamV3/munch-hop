"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { storageKeys } from "@/lib/storage";

interface SearchHistoryState {
  recent: string[];
  addSearch: (term: string) => void;
  clearRecent: () => void;
}

export const useSearchHistoryStore = create<SearchHistoryState>()(
  persist(
    (set, get) => ({
      recent: [],
      addSearch: (term) => {
        const trimmed = term.trim();
        if (!trimmed) return;
        const filtered = get().recent.filter(
          (r) => r.toLowerCase() !== trimmed.toLowerCase(),
        );
        set({ recent: [trimmed, ...filtered].slice(0, 8) });
      },
      clearRecent: () => set({ recent: [] }),
    }),
    { name: storageKeys.recentSearches },
  ),
);