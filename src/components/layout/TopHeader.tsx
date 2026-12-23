"use client";

import { DemoRoleSwitcher } from "@/components/layout/DemoRoleSwitcher";
import { MunchHopLogo } from "@/components/brand/MunchHopLogo";
import { cn } from "@/lib/utils";
import Link from "next/link";
import type { ReactNode } from "react";

interface TopHeaderProps {
  title?: string;
  homeHref?: string;
  showDemoSwitcher?: boolean;
  trailing?: ReactNode;
  className?: string;
}

export function TopHeader({
  title,
  homeHref = "/",
  showDemoSwitcher = true,
  trailing,
  className,
}: TopHeaderProps) {
  return (
    <header
      className={cn(
        "safe-top sticky top-0 z-40 border-b border-border bg-mh-surface/95 backdrop-blur supports-[backdrop-filter]:bg-mh-surface/80",
        className,
      )}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 md:h-16 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link href={homeHref} className="shrink-0">
            <MunchHopLogo size="sm" />
          </Link>
          {title ? (
            <p className="hidden truncate text-sm font-medium text-mh-text md:block">
              {title}
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-3">
          {trailing}
          {showDemoSwitcher ? (
            <div className="hidden lg:block">
              <DemoRoleSwitcher />
            </div>
          ) : null}
        </div>
      </div>
      {showDemoSwitcher ? (
        <div className="border-t border-border px-4 py-2 lg:hidden">
          <DemoRoleSwitcher />
        </div>
      ) : null}
    </header>
  );
}