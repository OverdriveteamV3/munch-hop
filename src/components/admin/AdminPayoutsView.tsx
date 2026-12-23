"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { DataTable } from "@/components/shared/DataTable";
import { payouts } from "@/services/demo";
import { formatMoney } from "@/lib/money";
import { dollarsToCents } from "@/lib/money";
import { useAdminStore } from "@/stores/use-admin-store";
import { Button } from "@/components/ui/button";

export function AdminPayoutsView() {
  const logActivity = useAdminStore((s) => s.logActivity);

  const rows = payouts.map((p) => ({
    ...p,
    amountCents: dollarsToCents(p.amount),
  }));

  return (
    <div className="space-y-4">
      <SectionIntro title="Payouts" description="Worker and merchant settlement batches (demo seed)." />
      <DataTable
        data={rows}
        columns={[
          { key: "id", header: "Payout", cell: (r) => r.id },
          { key: "user", header: "User", cell: (r) => r.userId },
          { key: "amt", header: "Amount", cell: (r) => formatMoney(r.amountCents) },
          { key: "status", header: "Status", cell: (r) => r.status },
          { key: "period", header: "Period", cell: (r) => `${r.periodStart} → ${r.periodEnd}` },
        ]}
      />
      <Button
        type="button"
        variant="outline"
        onClick={() => logActivity("payouts.export", "payouts", "demo", "CSV export queued")}
      >
        Export payout batch (demo)
      </Button>
    </div>
  );
}