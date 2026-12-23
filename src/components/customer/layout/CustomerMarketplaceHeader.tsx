"use client";

import { DemoRoleSwitcher } from "@/components/layout/DemoRoleSwitcher";
import { MunchHopLogo } from "@/components/brand/MunchHopLogo";
import { CustomerAddressMenu } from "@/components/customer/location/CustomerAddressMenu";
import { useDemoSessionStore } from "@/stores/use-demo-session-store";
import { ToastNotification } from "@/components/shared/ToastNotification";
import { Bell } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function CustomerMarketplaceHeader() {
  const user = useDemoSessionStore((s) => s.currentUser());
  const initials = `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();

  return (
    <header className="safe-top sticky top-0 z-40 border-b border-border bg-mh-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:px-6">
        <Link href="/customer" className="shrink-0">
          <MunchHopLogo size="sm" />
        </Link>
        <div className="hidden min-w-0 flex-1 justify-center md:flex">
          <CustomerAddressMenu />
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-11 w-11 rounded-xl"
            aria-label="Notifications"
            onClick={() =>
              ToastNotification.info("No new notifications", "Demo notification center.")
            }
          >
            <Bell className="h-5 w-5" />
          </Button>
          <Link
            href="/customer/account"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-mh-primary text-sm font-semibold text-white"
            aria-label="Account"
          >
            {initials}
          </Link>
        </div>
      </div>
      <div className="border-t border-border px-4 py-2 md:hidden">
        <CustomerAddressMenu />
      </div>
      <div className="hidden border-t border-border px-4 py-2 lg:block">
        <div className="mx-auto max-w-xs">
          <DemoRoleSwitcher />
        </div>
      </div>
    </header>
  );
}