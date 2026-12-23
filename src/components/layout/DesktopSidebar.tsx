"use client";

import type { NavItem } from "@/config/navigation";
import { MunchHopLogo } from "@/components/brand/MunchHopLogo";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface DesktopSidebarProps {
  items: NavItem[];
  homeHref: string;
}

export function DesktopSidebar({ items, homeHref }: DesktopSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-mh-surface xl:flex">
      <div className="border-b border-border p-4">
        <Link href={homeHref}>
          <MunchHopLogo />
        </Link>
      </div>
      <nav className="flex-1 space-y-1 p-3" aria-label="Section">
        {items.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-mh-primary-soft font-semibold text-mh-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-mh-text",
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}