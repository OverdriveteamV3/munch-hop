import { AppShell } from "@/components/layout/AppShell";
import { MerchantPortalClient } from "@/components/merchant/MerchantPortalClient";
import type { ReactNode } from "react";
import { Suspense } from "react";

export const instant = false;

export default function MerchantLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell variant="merchant">
      <Suspense fallback={<div className="min-h-[40vh]" />}>
        <MerchantPortalClient>{children}</MerchantPortalClient>
      </Suspense>
    </AppShell>
  );
}