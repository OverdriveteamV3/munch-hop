"use client";

import {
  playDemoOrderChime,
  unlockDemoOrderSound,
} from "@/lib/merchant/demo-order-sound";
import { useMerchantId } from "@/hooks/use-merchant-id";
import { useMerchantStore } from "@/stores/use-merchant-store";
import { useOrdersStore } from "@/stores/use-orders-store";
import { useEffect } from "react";

export function MerchantSoundListener() {
  const merchantId = useMerchantId();
  const orders = useOrdersStore((s) => s.orders);
  const notificationsSound =
    useMerchantStore((s) => s.settingsByMerchant[merchantId]?.notificationsSound) ?? true;
  const notified = useMerchantStore((s) => s.notifiedOrderIds);
  const markNotified = useMerchantStore((s) => s.markOrderNotified);

  useEffect(() => {
    const onPointer = () => unlockDemoOrderSound();
    window.addEventListener("pointerdown", onPointer, { once: true });
    return () => window.removeEventListener("pointerdown", onPointer);
  }, []);

  useEffect(() => {
    if (!notificationsSound) return;
    for (const order of orders) {
      if (order.merchantId !== merchantId) continue;
      if (order.status !== "payment_authorized") continue;
      if (notified.includes(order.id)) continue;
      markNotified(order.id);
      playDemoOrderChime();
    }
  }, [orders, merchantId, notified, markNotified, notificationsSound]);

  return null;
}