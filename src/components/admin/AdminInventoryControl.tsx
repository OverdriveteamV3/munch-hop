"use client";

import { AdminInventoryReview } from "@/components/admin/AdminInventoryReview";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { DataTable } from "@/components/shared/DataTable";
import { products } from "@/services/demo";
import { useInventoryStore } from "@/stores/use-inventory-store";
import { useAdminStore } from "@/stores/use-admin-store";
import { calculateInventoryConfidence } from "@/lib/inventory/confidence";
import { useMemo } from "react";

export function AdminInventoryControl() {
  const pending = useInventoryStore((s) => s.pendingSubmissions);
  const approveSubmission = useInventoryStore((s) => s.approveSubmission);
  const rejectSubmission = useInventoryStore((s) => s.rejectSubmission);
  const logActivity = useAdminStore((s) => s.logActivity);

  const catalogRows = useMemo(() => {
    return products.slice(0, 12).map((p) => {
      const confidence = calculateInventoryConfidence({
        productId: p.id,
        successfulPurchases30d: p.isPopular ? 5 : 1,
        outOfStockReports30d: p.inStock ? 0 : 1,
        auditApprovalCount: 1,
        auditRejectionCount: 0,
      });
      return {
        id: p.id,
        name: p.name,
        merchantId: p.merchantId,
        price: p.price,
        confidence: confidence.score,
      };
    });
  }, []);

  const duplicateUpcs = useMemo(() => {
    const names = new Map<string, string[]>();
    for (const p of products) {
      const key = p.name.slice(0, 8).toLowerCase();
      names.set(key, [...(names.get(key) ?? []), p.id]);
    }
    return [...names.entries()]
      .filter(([, ids]) => ids.length > 1)
      .map(([key, ids]) => ({ key, count: ids.length, sample: ids[0] }));
  }, []);

  function approve(id: string) {
    approveSubmission(id, "Approved in admin");
    logActivity("inventory.approve", "submission", id);
  }

  function reject(id: string) {
    rejectSubmission(id, "Rejected in admin");
    logActivity("inventory.reject", "submission", id);
  }

  return (
    <div className="space-y-10">
      <SectionIntro
        title="Inventory control"
        description="Global catalog oversight, UPC hygiene, and submission review."
      />
      <section className="space-y-2">
        <h2 className="font-semibold">Global catalog sample</h2>
        <DataTable
          data={catalogRows}
          columns={[
            { key: "name", header: "Product", cell: (r) => r.name },
            { key: "merchant", header: "Merchant", cell: (r) => r.merchantId },
            { key: "price", header: "Price", cell: (r) => `$${r.price.toFixed(2)}` },
            { key: "conf", header: "Confidence", cell: (r) => `${r.confidence}%` },
          ]}
        />
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">Duplicate UPC / name collisions (demo)</h2>
        {duplicateUpcs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No duplicates detected in seed catalog.</p>
        ) : (
          <ul className="text-sm">
            {duplicateUpcs.map((d) => (
              <li key={d.key}>
                Prefix “{d.key}” · {d.count} products (e.g. {d.sample})
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="space-y-2">
        <h2 className="font-semibold">Pending submissions quick actions</h2>
        <ul className="space-y-2">
          {pending.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm">
              <span>
                {s.merchantName} · {s.verifications.length} items
              </span>
              <span className="flex gap-2">
                <button type="button" className="text-primary" onClick={() => approve(s.id)}>
                  Approve
                </button>
                <button type="button" className="text-destructive" onClick={() => reject(s.id)}>
                  Reject
                </button>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <AdminInventoryReview />
    </div>
  );
}