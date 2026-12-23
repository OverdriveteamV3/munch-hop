"use client";

import { evaluateCheckoutEligibility } from "@/stores/use-dispatch-store";
import { useCustomerLocationStore } from "@/stores/use-customer-location-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import { useEffect, useState } from "react";

interface Props {
  merchantId: string | null;
  customerAddress: string;
}

export function DeliveryEligibilityBanner({ merchantId, customerAddress }: Props) {
  const zoneId = useCustomerLocationStore((s) => s.zoneId);
  const online = useWorkforceStore((s) => s.online);
  const [message, setMessage] = useState<string | null>(null);
  const [ok, setOk] = useState(true);
  const [meta, setMeta] = useState<string | null>(null);

  useEffect(() => {
    if (!merchantId || !customerAddress.trim()) return;
    let cancelled = false;
    void evaluateCheckoutEligibility({ merchantId, customerAddress, zoneId }).then((res) => {
      if (cancelled) return;
      setOk(res.eligible);
      setMessage(res.eligible ? null : res.userMessage ?? "Delivery unavailable.");
      if (res.eligible && res.estimatedDeliveryMinutes) {
        setMeta(
          `~${res.walkingRouteBlocks?.toFixed(1)} walking blocks · est. ${res.estimatedDeliveryMinutes} min (simulated)`,
        );
      } else {
        setMeta(null);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [merchantId, customerAddress, zoneId, online]);

  if (!merchantId) return null;

  return (
    <div
      role="status"
      className={`rounded-xl border px-3 py-2 text-sm ${
        ok
          ? "border-emerald-200 bg-emerald-50/80 text-emerald-950"
          : "border-amber-300 bg-amber-50 text-amber-950"
      }`}
    >
      {ok ? (
        <>
          <p className="font-medium">Walking delivery available in your zone</p>
          {meta ? <p className="text-xs opacity-90">{meta}</p> : null}
        </>
      ) : (
        <p>{message}</p>
      )}
      <p className="mt-1 text-[0.65rem] opacity-70">
        Simulated map/routing — eight blocks ≠ fixed distance.
      </p>
    </div>
  );
}