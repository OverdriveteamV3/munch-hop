"use client";

import { DemoLiveRefreshIndicator } from "@/components/demo/DemoLiveRefreshIndicator";
import { MunchHopLogo } from "@/components/brand/MunchHopLogo";
import { DemoRoleSwitcher } from "@/components/layout/DemoRoleSwitcher";
import { CustomerAddressMenu } from "@/components/customer/location/CustomerAddressMenu";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { customerNav } from "@/config/navigation";
import { distanceDisclaimer } from "@/services/demo/jackson-heights-catalog";
import { ToastNotification } from "@/components/shared/ToastNotification";
import { cn } from "@/lib/utils";
import { Bell, Footprints, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export function CustomerMarketplaceHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="safe-top sticky top-0 z-40 border-b border-border/80 bg-mh-surface/95 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 pt-3 md:px-6">
        <div className="grid grid-cols-[44px_1fr_44px] items-center gap-2 md:grid-cols-[auto_1fr_auto] md:min-h-11">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger
              className={cn(
                "inline-flex h-11 w-11 items-center justify-center rounded-full text-mh-text",
                "hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring",
              )}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-[min(100%,320px)]">
              <SheetHeader>
                <SheetTitle className="text-left">
                  <MunchHopLogo size="xl" />
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-6 flex flex-col gap-1" aria-label="Menu">
                {customerNav.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/customer"
                      ? pathname === "/customer"
                      : pathname === item.href ||
                        pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={
                        active
                          ? "flex min-h-11 items-center gap-3 rounded-2xl bg-mh-primary-soft px-3 text-sm font-semibold text-mh-primary"
                          : "flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm font-medium text-mh-text hover:bg-muted"
                      }
                    >
                      <Icon className="h-5 w-5" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="mt-6 border-t border-border pt-4">
                <DemoRoleSwitcher />
              </div>
            </SheetContent>
          </Sheet>

          <div className="flex justify-center md:justify-start">
            <Link href="/customer" className="inline-flex">
              <MunchHopLogo size="lg" priority />
            </Link>
          </div>

          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="relative h-11 w-11 justify-self-end rounded-full"
            aria-label="Notifications"
            onClick={() =>
              ToastNotification.info("No new notifications", "Demo notification center.")
            }
          >
            <Bell className="h-5 w-5 text-mh-text" />
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-mh-primary ring-2 ring-mh-surface" />
          </Button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 pb-3">
          <div className="min-w-0 flex-1 basis-[min(100%,220px)]">
            <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Deliver to
            </p>
            <CustomerAddressMenu />
          </div>
          <DemoLiveRefreshIndicator />
          <div
            className="hidden shrink-0 flex-col items-end gap-0.5 rounded-2xl bg-mh-primary-soft px-3 py-2 sm:flex"
            title={distanceDisclaimer}
          >
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-mh-primary">
              <Footprints className="h-3.5 w-3.5" />
              Within 8 blocks
            </span>
            <span className="text-[10px] text-muted-foreground">Walkable zone</span>
          </div>
        </div>
      </div>
    </header>
  );
}