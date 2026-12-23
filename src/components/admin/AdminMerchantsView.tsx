"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { merchants, getProductsByMerchant } from "@/services/demo";
import { useAdminStore } from "@/stores/use-admin-store";
import { useInventoryStore } from "@/stores/use-inventory-store";
import { useMemo, useState } from "react";

export function AdminMerchantsView() {
  const profiles = useAdminStore((s) => s.merchantProfiles);
  const setApproval = useAdminStore((s) => s.setMerchantApproval);
  const setCommission = useAdminStore((s) => s.setMerchantCommission);
  const approvedHistory = useInventoryStore((s) => s.approvedHistory);
  const [selected, setSelected] = useState<string | null>(null);
  const [commissionDraft, setCommissionDraft] = useState("8");

  const rows = useMemo(
    () =>
      merchants.map((m) => {
        const profile = profiles[m.id];
        return {
          id: m.id,
          name: m.name,
          category: m.category,
          status: profile?.approvalStatus ?? "approved",
          model: profile?.operatingModel ?? "direct_integration",
          commission: profile?.commissionPercent ?? 8,
          products: getProductsByMerchant(m.id).length,
        };
      }),
    [profiles],
  );

  const detail = rows.find((r) => r.id === selected);
  const audits = approvedHistory.filter((h) => h.merchantId === selected).slice(0, 5);

  return (
    <div className="space-y-4">
      <SectionIntro
        title="Merchants"
        description="Approval, commission, catalog size, and suspension (demo)."
      />
      <DataTable
        data={rows}
        columns={[
          {
            key: "name",
            header: "Merchant",
            cell: (r) => (
              <button
                type="button"
                className="font-medium text-primary hover:underline"
                onClick={() => {
                  setSelected(r.id);
                  setCommissionDraft(String(r.commission));
                }}
              >
                {r.name}
              </button>
            ),
          },
          { key: "cat", header: "Category", cell: (r) => r.category },
          { key: "model", header: "Model", cell: (r) => r.model.replaceAll("_", " ") },
          { key: "status", header: "Status", cell: (r) => r.status },
          { key: "comm", header: "Commission %", cell: (r) => r.commission },
          { key: "sku", header: "Products", cell: (r) => r.products },
        ]}
      />
      {detail ? (
        <div className="rounded-xl border bg-card p-4 text-sm">
          <h3 className="text-lg font-semibold">{detail.name}</h3>
          <p className="text-muted-foreground">{detail.id}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" onClick={() => setApproval(detail.id, "approved")}>
              Approve
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => setApproval(detail.id, "suspended")}
            >
              Suspend
            </Button>
          </div>
          <div className="mt-3 flex flex-wrap items-end gap-2">
            <div>
              <p className="text-xs text-muted-foreground">Commission %</p>
              <Input
                className="w-24"
                value={commissionDraft}
                onChange={(e) => setCommissionDraft(e.target.value)}
              />
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                setCommission(detail.id, Number.parseFloat(commissionDraft) || 8)
              }
            >
              Save commission
            </Button>
          </div>
          <p className="mt-3 font-medium">Recent audit history</p>
          <ul className="list-disc pl-5 text-muted-foreground">
            {audits.length === 0 ? (
              <li>None</li>
            ) : (
              audits.map((a) => <li key={a.id}>{a.summary}</li>)
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}