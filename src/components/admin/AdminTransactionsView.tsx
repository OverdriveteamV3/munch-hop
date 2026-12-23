"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { DataTable } from "@/components/shared/DataTable";
import { formatMoney } from "@/lib/money";
import { useFinancialStore } from "@/stores/use-financial-store";
import { useOrdersStore } from "@/stores/use-orders-store";
import { useMemo } from "react";

export function AdminTransactionsView() {
  const purchases = useFinancialStore((s) => s.transactions);
  const auths = useFinancialStore((s) => s.authorizations);
  const orders = useOrdersStore((s) => s.orders);

  const customerTx = useMemo(
    () =>
      orders.map((o) => ({
        id: o.id,
        kind: "customer_payment" as const,
        label: o.merchantName,
        amountCents: o.pricing.totalCents,
        at: o.createdAt,
        status: o.status,
      })),
    [orders],
  );

  return (
    <div className="space-y-6">
      <SectionIntro title="Transactions" description="Customer captures and courier card purchases." />
      <section>
        <h2 className="mb-2 font-semibold">Customer payments</h2>
        <DataTable
          data={customerTx}
          columns={[
            { key: "id", header: "Order", cell: (r) => r.id },
            { key: "merchant", header: "Merchant", cell: (r) => r.label },
            { key: "amt", header: "Amount", cell: (r) => formatMoney(r.amountCents) },
            { key: "status", header: "Status", cell: (r) => r.status },
          ]}
        />
      </section>
      <section>
        <h2 className="mb-2 font-semibold">Card authorizations</h2>
        <DataTable
          data={auths}
          columns={[
            { key: "id", header: "Auth", cell: (r) => r.id },
            { key: "merchant", header: "Merchant", cell: (r) => r.merchantName },
            {
              key: "amt",
              header: "Authorized",
              cell: (r) => formatMoney(r.authorizedAmountCents),
            },
            { key: "status", header: "Status", cell: (r) => r.status },
          ]}
          emptyMessage="No authorizations yet"
        />
      </section>
      <section>
        <h2 className="mb-2 font-semibold">Purchases</h2>
        <DataTable
          data={purchases}
          columns={[
            { key: "id", header: "Tx", cell: (r) => r.id },
            { key: "merchant", header: "Merchant", cell: (r) => r.merchantName },
            { key: "amt", header: "Amount", cell: (r) => formatMoney(r.amountCents) },
            { key: "demo", header: "Label", cell: (r) => r.demoLabel },
          ]}
        />
      </section>
    </div>
  );
}