"use client";

import { MerchantSoundListener } from "@/components/merchant/MerchantSoundListener";
import { useMerchantId } from "@/hooks/use-merchant-id";
import { useMerchantStore } from "@/stores/use-merchant-store";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect } from "react";

export function MerchantPortalClient({ children }: { children: ReactNode }) {
  const merchantId = useMerchantId();
  const onboarding = useMerchantStore((s) => s.getOnboarding(merchantId));
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (pathname?.startsWith("/merchant/onboarding")) return;
    if (onboarding.approvalStatus === "draft" && !onboarding.agreementAccepted) {
      router.replace("/merchant/onboarding");
    }
  }, [pathname, onboarding, router]);

  return (
    <>
      <MerchantSoundListener />
      {children}
    </>
  );
}