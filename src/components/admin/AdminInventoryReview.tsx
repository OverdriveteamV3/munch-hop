"use client";

import { Button } from "@/components/ui/button";
import { buildPrioritizedAuditQueue } from "@/lib/inventory/audit-queue";
import { calculateInventoryConfidence } from "@/lib/inventory/confidence";
import { useInventoryStore } from "@/stores/use-inventory-store";
import { getProductById } from "@/services/demo";
import { useMemo } from "react";
export function AdminInventoryReview() {
  const pending = useInventoryStore((s) => s.pendingSubmissions);
  const approvedHistory = useInventoryStore((s) => s.approvedHistory);
  const approveSubmission = useInventoryStore((s) => s.approveSubmission);
  const rejectSubmission = useInventoryStore((s) => s.rejectSubmission);
  const queue = useMemo(() => buildPrioritizedAuditQueue().slice(0, 8), []);
  const disclaimer = calculateInventoryConfidence({
    productId: "demo",
    successfulPurchases30d: 0,
    outOfStockReports30d: 0,
    auditApprovalCount: 0,
    auditRejectionCount: 0,
  }).disclaimer;

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-mh-text">Prioritized audit queue</h2>
        <ul className="divide-y divide-border rounded-xl border border-border bg-mh-surface">
          {queue.map((item) => {
            const product = getProductById(item.productId);
            const confidence = product
              ? calculateInventoryConfidence({
                  productId: product.id,
                  successfulPurchases30d: product.isPopular ? 6 : 1,
                  outOfStockReports30d: product.inStock ? 0 : 2,
                  auditApprovalCount: 1,
                  auditRejectionCount: 0,
                })
              : null;
            return (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm"
              >
                <div>
                  <p className="font-medium">{item.productName}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.merchantName} · {item.reason.replaceAll("_", " ")} · priority{" "}
                    {item.priorityScore}
                  </p>
                </div>
                {confidence ? (
                  <p className="text-xs text-muted-foreground">
                    Data-quality est. {confidence.score}/100 ({confidence.label})
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-muted-foreground">{disclaimer}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-mh-text">Pending submissions</h2>
        {pending.filter((p) => p.status === "pending").length === 0 ? (
          <p className="text-sm text-muted-foreground">No pending auditor submissions.</p>
        ) : (
          pending
            .filter((p) => p.status === "pending")
            .map((sub) => (
              <div
                key={sub.id}
                className="space-y-2 rounded-xl border border-border bg-mh-surface p-4"
              >
                <p className="font-medium">{sub.merchantName}</p>
                <p className="text-xs text-muted-foreground">
                  {sub.verifications.length} products · submitted{" "}
                  {new Date(sub.submittedAt).toLocaleString()}
                </p>
                <ul className="text-sm text-muted-foreground">
                  {sub.verifications.slice(0, 3).map((v) => (
                    <li key={v.id}>
                      {v.productName} — ${(v.currentPriceCents / 100).toFixed(2)} ·{" "}
                      {v.stockStatus.replaceAll("_", " ")}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    className="rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
                    onClick={() => approveSubmission(sub.id, "Approved in admin demo")}
                  >
                    Approve & publish
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-xl"
                    onClick={() => rejectSubmission(sub.id, "Rejected in admin demo")}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))
        )}
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-mh-text">Applied changes (history)</h2>
        {approvedHistory.length === 0 ? (
          <p className="text-sm text-muted-foreground">No approved changes yet.</p>
        ) : (
          <ul className="space-y-1 text-sm text-muted-foreground">
            {approvedHistory.slice(0, 10).map((h) => (
              <li key={h.id}>
                {new Date(h.appliedAt).toLocaleString()} — {h.summary}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}