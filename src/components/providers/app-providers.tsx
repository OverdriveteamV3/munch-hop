"use client";

import { DemoLiveCatalogProvider } from "@/components/demo/DemoLiveCatalogProvider";
import { Toaster } from "@/components/ui/sonner";
import type { ReactNode } from "react";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <DemoLiveCatalogProvider>
      {children}
      <Toaster position="top-center" richColors closeButton />
    </DemoLiveCatalogProvider>
  );
}