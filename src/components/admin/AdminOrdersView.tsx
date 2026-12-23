"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatMoney } from "@/lib/money";
import { timelineSteps } from "@/lib/orders/transitions";
import { useAdminStore } from "@/stores/use-admin-store";
import { useFinancialStore } from "@/stores/use-financial-store";
import { useOrdersStore } from "@/stores/use-orders-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import { getUserById } from "@/services/demo";
import { useMemo, useState } from "react";

export function AdminOrdersView() {
  const orders = useOrdersStore((s) => s.orders);
  const deliveryJobs = useWorkforceStore((s) => s.deliveryJobs);
  const receipts = useFinancialStore((s) => s.receipts);
  const simulateRefund = useAdminStore((s) => s.simulateRefund);
  const cancelOrder = useAdminStore((s) => s.cancelOrderAdmin);
  const [filter, setFilter] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return orders.filter((o) => {
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.merchantName.toLowerCase().includes(q) ||
        o.status.includes(q)
      );
    });
  }, [orders, filter]);

  const selected = orders.find((o) => o.id === selectedId);
  const job = selected
    ? deliveryJobs.find((j) => j.orderId === selected.id)
    : undefined;
  const customer = selected ? getUserById(selected.customerId) : undefined;

  return (
    <div className="space-y-4">
      <SectionIntro title="Orders" description="Filters, lifecycle, payments, and demo refund/cancel." />
      <Input
        placeholder="Filter by id, merchant, status…"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="max-w-md"
      />
      <DataTable
        data={rows.slice(0, 40)}
        columns={[
          {
            key: "id",
            header: "Order",
            cell: (o) => (
              <button
                type="button"
                className="font-medium text-primary underline-offset-2 hover:underline"
                onClick={() => setSelectedId(o.id)}
              >
                {o.id}
              </button>
            ),
          },
          { key: "merchant", header: "Merchant", cell: (o) => o.merchantName },
          {
            key: "status",
            header: "Status",
            cell: (o) => <StatusBadge status={o.status} />,
          },
          {
            key: "total",
            header: "Total",
            cell: (o) => formatMoney(o.pricing.totalCents),
          },
        ]}
      />
      {selected ? (
        <div className="rounded-xl border bg-card p-4 text-sm">
          <h3 className="text-lg font-semibold">{selected.id}</h3>
          <p className="text-muted-foreground">
            Customer: {customer ? `${customer.firstName} ${customer.lastName}` : selected.customerId}{" "}
            · {selected.delivery.contactPhone}
          </p>
          <p>Merchant: {selected.merchantName}</p>
          <p>
            Worker: {job?.assignedWorkerId ?? "Unassigned"}{" "}
            {job ? `· ${job.workflowStep}` : ""}
          </p>
          <p>Payment: {selected.paymentMethodLabel}</p>
          <div className="mt-3">
            <p className="font-medium">Status history (demo)</p>
            <ol className="mt-1 list-inside list-decimal text-muted-foreground">
              {timelineSteps
                .filter((s) =>
                  timelineSteps.findIndex((t) => t.status === selected.status) >=
                  timelineSteps.findIndex((t) => t.status === s.status),
                )
                .slice(0, 6)
                .map((s) => (
                  <li key={s.status}>{s.label}</li>
                ))}
            </ol>
          </div>
          {receipts.length > 0 ? (
            <p className="mt-2">Purchase receipts on file: {receipts.length} (demo)</p>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" variant="secondary" onClick={() => simulateRefund(selected.id)}>
              Simulate refund
            </Button>
            <Button type="button" variant="destructive" onClick={() => cancelOrder(selected.id)}>
              Cancel order
            </Button>
            <Button type="button" variant="ghost" onClick={() => setSelectedId(null)}>
              Close
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}