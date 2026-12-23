"use client";

import { useDemoMediaStore } from "@/stores/use-demo-media-store";
import { useEffect } from "react";

const BASE_MS = 50_000;
const JITTER_MS = 25_000;

/** Rotates demo product & store photos to simulate a live catalog sync. */
export function DemoLiveCatalogProvider({ children }: { children: React.ReactNode }) {
  const refresh = useDemoMediaStore((s) => s.refresh);

  useEffect(() => {
    refresh();
    let timeout: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const delay = BASE_MS + Math.floor(Math.random() * JITTER_MS);
      timeout = setTimeout(() => {
        refresh();
        schedule();
      }, delay);
    };
    schedule();
    return () => clearTimeout(timeout);
  }, [refresh]);

  return children;
}