"use client";

import { CustomerMarketplaceHeader } from "@/components/customer/layout/CustomerMarketplaceHeader";
import { PersistentCartBar } from "@/components/customer/cart/PersistentCartBar";
import { TabletCartPanel } from "@/components/customer/cart/TabletCartPanel";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { TabletNavigationRail } from "@/components/layout/TabletNavigationRail";
import { customerNav } from "@/config/navigation";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { Suspense } from "react";

interface CustomerAppShellProps {
  children: ReactNode;
}

export function CustomerAppShell({ children }: CustomerAppShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-mh-surface">
      <CustomerMarketplaceHeader />
      <div className="flex flex-1">
        <Suspense fallback={<div className="hidden w-14 shrink-0 md:block md:w-56" />}>
          <TabletNavigationRail items={customerNav} />
        </Suspense>
        <main
          className={cn(
            "min-w-0 flex-1 overflow-x-hidden pb-24 md:pb-6",
            "md:pr-0 xl:pr-0",
          )}
        >
          <div className="mx-auto w-full max-w-6xl px-4 py-4 md:px-6 md:py-5">
            {children}
          </div>
        </main>
        <TabletCartPanel />
      </div>
      <PersistentCartBar />
      <Suspense fallback={null}>
        <MobileBottomNav items={customerNav} variant="customer" />
      </Suspense>
    </div>
  );
}