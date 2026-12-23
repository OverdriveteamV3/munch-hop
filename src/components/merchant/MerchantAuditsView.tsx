"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { Button } from "@/components/ui/button";
import { useMerchantId } from "@/hooks/use-merchant-id";
import { useInventoryStore } from "@/stores/use-inventory-store";
import { useMerchantStore } from "@/stores/use-merchant-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import { useMemo } from "react";

export function MerchantAuditsView() {
  const merchantId = useMerchantId();
  const requestAudit = useMerchantStore((s) => s.requestInventoryAudit);
  const auditRequests = useMerchantStore((s) => s.auditRequests);
  const disputes = useMerchantStore((s) => s.auditDisputes);
  const dispute = useMerchantStore((s) => s.disputeAuditSubmission);
  const auditJobs = useWorkforceStore((s) => s.auditJobs);
  const pending = useInventoryStore((s) => s.pendingSubmissions);
  const approvedHistory = useInventoryStore((s) => s.approvedHistory);

  const active = useMemo(
    () =>
      auditJobs.filter(
        (j) =>
          j.merchantId === merchantId &&
          ["available", "scheduled", "in_progress", "pending_review"].includes(j.status),
      ),
    [auditJobs, merchantId],
  );

  const pendingReview = pending.filter((s) => s.merchantId === merchantId);
  const history = approvedHistory.filter((h) => h.merchantId === merchantId);
  const merchantRequests = auditRequests.filter((r) => r.merchantId === merchantId);

  return (
    <div className="space-y-6">
      <SectionIntro
        title="Audits"
        description="Request verification, review field findings, and track history."
      />
      <Button
        type="button"
        className="min-h-11"
        onClick={() => requestAudit(merchantId, "Quarterly spot check")}
      >
        Request inventory audit
      </Button>
      <AuditSection title="Your requests">
        {merchantRequests.length === 0 ? (
          <p className="text-sm text-muted-foreground">No requests yet.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {merchantRequests.map((r) => (
              <li key={r.id} className="rounded-lg border p-3">
                {r.requestedAt} · {r.status} {r.notes ? `· ${r.notes}` : ""}
              </li>
            ))}
          </ul>
        )}
      </AuditSection>
      <AuditSection title="Active audits">
        <ul className="space-y-2 text-sm">
          {active.map((j) => (
            <li key={j.id} className="rounded-lg border p-3">
              {j.id} · {j.status} · {j.itemsToVerify} items · {j.verificationType}
            </li>
          ))}
        </ul>
      </AuditSection>
      <AuditSection title="Submitted for your review">
        {pendingReview.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing awaiting merchant review.</p>
        ) : (
          <ul className="space-y-3">
            {pendingReview.map((s) => (
              <li key={s.id} className="rounded-lg border p-3 text-sm">
                <p className="font-medium">{s.id} · {s.status}</p>
                <p className="text-muted-foreground">
                  {s.verifications.length} verifications · submitted {s.submittedAt}
                </p>
                {disputes[s.id] ? (
                  <p className="mt-1 text-destructive">Disputed: {disputes[s.id]}</p>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          useInventoryStore.getState().approveSubmission(s.id, "Approved by merchant")
                        }
                      >
                        Approve findings
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          dispute(s.id, "Counts differ from POS — please re-verify aisle 2.")
                        }
                      >
                        Dispute findings
                      </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </AuditSection>
      <AuditSection title="Audit history">
        <ul className="space-y-2 text-sm">
          {history.slice(0, 10).map((h) => (
            <li key={h.id} className="rounded-lg border p-3">
              {h.appliedAt} · {h.summary}
            </li>
          ))}
        </ul>
      </AuditSection>
    </div>
  );
}

function AuditSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}