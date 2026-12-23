"use client";

import type { NavItem } from "@/config/navigation";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface MobileBottomNavProps {
  items: NavItem[];
  /** Rounded icon treatment matching consumer app reference */
  variant?: "default" | "customer";
}

export function MobileBottomNav({ items, variant = "default" }: MobileBottomNavProps) {
  const pathname = usePathname();
  const customerStyle = variant === "customer";

  return (
    <nav
      className="safe-bottom fixed inset-x-0 bottom-0 z-50 border-t border-border/80 bg-mh-surface/95 shadow-[0_-4px_24px_rgb(0_0_0_/0.04)] backdrop-blur-md xl:hidden"
      aria-label="Primary"
    >
      <ul
        className="mx-auto grid max-w-lg px-1 pt-1"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map((item) => {
          const hrefPath = item.href.split("#")[0] ?? item.href;
          const active =
            hrefPath === "/customer"
              ? pathname === "/customer"
              : pathname === hrefPath || pathname.startsWith(`${hrefPath}/`);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 text-[10px] font-semibold transition-colors",
                  active ? "text-mh-primary" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full transition-colors",
                    customerStyle && active && "bg-mh-primary-soft text-mh-primary",
                    customerStyle && !active && "text-muted-foreground",
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}