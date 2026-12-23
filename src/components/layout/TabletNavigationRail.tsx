"use client";

import type { NavItem } from "@/config/navigation";
import { readJson, storageKeys, writeJson } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface TabletNavigationRailProps {
  items: NavItem[];
}

export function TabletNavigationRail({ items }: TabletNavigationRailProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(() =>
    readJson(storageKeys.navRailCollapsed, false),
  );

  const toggle = () => {
    setCollapsed((prev) => {
      const next = !prev;
      writeJson(storageKeys.navRailCollapsed, next);
      return next;
    });
  };

  return (
    <aside
      className={cn(
        "hidden shrink-0 border-r border-border bg-mh-surface transition-[width] duration-200 md:flex md:flex-col",
        collapsed ? "w-[72px]" : "w-56",
      )}
    >
      <div className="flex items-center justify-end p-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-11 w-11"
          onClick={toggle}
          aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>
      <nav className="flex-1 space-y-1 px-2 pb-4" aria-label="Section">
        {items.map((item) => {
          const active =
            item.href === "/customer"
              ? pathname === "/customer"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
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
              title={collapsed ? item.label : undefined}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!collapsed ? <span className="truncate">{item.label}</span> : null}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}