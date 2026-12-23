"use client";

import { DesktopSidebar } from "@/components/layout/DesktopSidebar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { TabletNavigationRail } from "@/components/layout/TabletNavigationRail";
import { TopHeader } from "@/components/layout/TopHeader";
import {
  adminNav,
  customerNav,
  homeForVariant,
  merchantNav,
  navForVariant,
  workforceNav,
  type AppVariant,
} from "@/config/navigation";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { Suspense } from "react";

interface AppShellProps {
  variant: AppVariant;
  title?: string;
  children: ReactNode;
  headerTrailing?: ReactNode;
}

export function AppShell({
  variant,
  title,
  children,
  headerTrailing,
}: AppShellProps) {
  const homeHref = homeForVariant(variant);
  const navItems = navForVariant(variant);
  const mobileNav = mobileNavFor(variant);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <TopHeader
        title={title}
        homeHref={homeHref}
        trailing={headerTrailing}
      />
      <div className="flex flex-1">
        <Suspense fallback={<div className="hidden w-14 shrink-0 md:block md:w-56" />}>
          <TabletNavigationRail items={navItems} />
        </Suspense>
        <Suspense fallback={<div className="hidden w-60 shrink-0 xl:block" />}>
          <DesktopSidebar items={navItems} homeHref={homeHref} />
        </Suspense>
        <main
          className={cn(
            "min-w-0 flex-1 overflow-x-hidden",
            mobileNav ? "pb-20 xl:pb-6" : "pb-6",
          )}
        >
          <div className="mx-auto w-full max-w-7xl px-4 py-4 md:px-6 md:py-6">
            {children}
          </div>
        </main>
      </div>
      {mobileNav ? (
        <Suspense fallback={null}>
          <MobileBottomNav items={mobileNav} />
        </Suspense>
      ) : null}
    </div>
  );
}

function mobileNavFor(variant: AppVariant) {
  switch (variant) {
    case "customer":
      return customerNav;
    case "workforce":
      return workforceNav;
    case "merchant":
      return merchantNav.slice(0, 5);
    case "admin":
      return adminNav.slice(0, 5);
  }
}