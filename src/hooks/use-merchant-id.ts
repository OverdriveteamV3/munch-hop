"use client";

import { useDemoSessionStore } from "@/stores/use-demo-session-store";

/** Demo merchants default to Junction Pizza when session has no merchant id. */
export function useMerchantId(): string {
  const user = useDemoSessionStore((s) => s.currentUser());
  return user.merchantId ?? "merchant-junction-pizza";
}