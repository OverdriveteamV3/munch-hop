"use client";

import { MerchantOrderBoard } from "@/components/merchant/MerchantOrderBoard";
import { MerchantOrderDetailPanel } from "@/components/merchant/MerchantOrderDetailPanel";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { useMerchantId } from "@/hooks/use-merchant-id";
import { isCancelledStatus } from "@/lib/orders/transitions";
import { useOrdersStore } from "@/stores/use-orders-store";
import { useMemo, useState } from "react";

export function MerchantOrdersPage() {
  const merchantId = useMerchantId();
  const orders = useOrdersStore((s) => s.orders);
  const merchantOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.merchantId === merchantId && !isCancelledStatus(o.status),
      ),
    [orders, merchantId],
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = merchantOrders.find((o) => o.id === selectedId);

  return (
    <div className="space-y-4">
      <SectionIntro
        title="Live order board"
        description="Kanban queue tuned for tablet and desktop — portrait scroll or landscape split view."
      />
      <div className="lg:hidden">
        <MerchantOrderBoard
          orders={merchantOrders}
          selectedId={selectedId}
          onSelect={setSelectedId}
          compact
        />
        {selected ? (
          <MerchantOrderDetailPanel
            order={selected}
            onClose={() => setSelectedId(null)}
            className="mt-4"
          />
        ) : null}
      </div>
      <div className="hidden lg:block">
        <MerchantOrderBoard
          orders={merchantOrders}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </div>
    </div>
  );
}