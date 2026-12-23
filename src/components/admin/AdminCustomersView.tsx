"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { DataTable } from "@/components/shared/DataTable";
import { demoUsers } from "@/services/demo";
import { useOrdersStore } from "@/stores/use-orders-store";
import { formatMoney } from "@/lib/money";
import { useMemo } from "react";

export function AdminCustomersView() {
  const orders = useOrdersStore((s) => s.orders);
  const customers = useMemo(() => demoUsers.filter((u) => u.role === "customer"), []);

  const rows = customers.map((c) => {
    const customerOrders = orders.filter((o) => o.customerId === c.id);
    const spend = customerOrders.reduce((s, o) => s + o.pricing.totalCents, 0);
    return { ...c, orderCount: customerOrders.length, spendCents: spend };
  });

  return (
    <div className="space-y-4">
      <SectionIntro title="Customers" description="Directory and order linkage (demo users)." />
      <DataTable
        data={rows}
        columns={[
          {
            key: "name",
            header: "Name",
            cell: (r) => `${r.firstName} ${r.lastName}`,
          },
          { key: "email", header: "Email", cell: (r) => r.email },
          { key: "phone", header: "Phone", cell: (r) => r.phone },
          { key: "orders", header: "Orders", cell: (r) => r.orderCount },
          {
            key: "spend",
            header: "Lifetime spend",
            cell: (r) => formatMoney(r.spendCents),
          },
        ]}
      />
    </div>
  );
}