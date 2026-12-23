"use client";

import { AuditProgressPanel } from "@/components/workforce/audit/AuditProgressPanel";
import { AuditJobCard } from "@/components/workforce/audit/AuditJobCard";
import { ProductScanner } from "@/components/workforce/audit/ProductScanner";
import { ProductVerificationForm } from "@/components/workforce/audit/ProductVerificationForm";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { ToastNotification } from "@/components/shared/ToastNotification";
import { Button } from "@/components/ui/button";
import { verificationTypeLabel } from "@/lib/inventory/audit-queue";
import { useDemoSessionStore } from "@/stores/use-demo-session-store";
import { useInventoryStore } from "@/stores/use-inventory-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

interface ActiveAuditWorkflowProps {
  jobId: string;
}

export function ActiveAuditWorkflow({ jobId }: ActiveAuditWorkflowProps) {
  const user = useDemoSessionStore((s) => s.currentUser());
  const job = useWorkforceStore((s) => s.auditJobs.find((j) => j.id === jobId));
  const acceptAuditJob = useWorkforceStore((s) => s.acceptAuditJob);
  const ensureSession = useInventoryStore((s) => s.ensureAuditSession);
  const sessions = useInventoryStore((s) => s.sessions);
  const confirmLocation = useInventoryStore((s) => s.confirmAuditLocation);
  const setStep = useInventoryStore((s) => s.setAuditWorkflowStep);
  const lookupByUpc = useInventoryStore((s) => s.lookupByUpc);
  const saveVerification = useInventoryStore((s) => s.saveVerificationDraft);
  const submitForReview = useInventoryStore((s) => s.submitAuditForReview);

  const [scannerOpen, setScannerOpen] = useState(false);
  const [pendingUpc, setPendingUpc] = useState<string | null>(null);

  const session = sessions[jobId];

  useEffect(() => {
    if (job?.assignedWorkerId === user.id) {
      ensureSession(jobId, user.id);
    }
  }, [job, jobId, user.id, ensureSession]);

  const matched = useMemo(() => {
    if (!pendingUpc || !job) return null;
    return lookupByUpc(job.merchantId, pendingUpc);
  }, [pendingUpc, job, lookupByUpc]);

  if (!job) {
    return <SectionIntro title="Audit not found" description="This assignment was removed." />;
  }

  const open =
    job.status === "available" ||
    (job.status === "scheduled" && !job.assignedWorkerId);

  if (open) {
    return (
      <div className="space-y-4">
        <SectionIntro title="Audit assignment" description={verificationTypeLabel(job.verificationType)} />
        <AuditJobCard
          job={job}
          workerId={user.id}
          onAccept={(id, wid) => {
            const result = acceptAuditJob(id, wid);
            if (result.ok) ToastNotification.success("Audit accepted", job.merchantName);
            else ToastNotification.error("Could not accept", result.reason);
            return result;
          }}
          showAccept
        />
      </div>
    );
  }

  if (job.assignedWorkerId && job.assignedWorkerId !== user.id) {
    return (
      <SectionIntro title="Unavailable" description="Another auditor accepted this job." />
    );
  }

  if (!session) {
    return <p className="text-sm text-muted-foreground">Loading audit session…</p>;
  }

  const awaitingAdmin = job.status === "pending_review" || session.workflowStep === "awaiting_review";

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:gap-6 lg:space-y-0">
      <div className="space-y-4">
        <SectionIntro
          title={job.merchantName}
          description={`${job.merchantAddress} · ${job.distanceBlocks} blocks`}
        />
        {!job.purchaseRequired ? (
          <p className="rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
            Purchasing authorization is disabled for this audit.
          </p>
        ) : null}

        {session.workflowStep === "accepted" ? (
          <Button
            type="button"
            className="h-11 w-full rounded-xl"
            onClick={() => setStep(jobId, "arrived_at_merchant")}
          >
            1. Confirm arrival at merchant
          </Button>
        ) : null}

        {session.workflowStep === "arrived_at_merchant" ? (
          <Button
            type="button"
            className="h-11 w-full rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
            onClick={() => confirmLocation(jobId)}
          >
            2. Confirm authorized location
          </Button>
        ) : null}

        {(session.workflowStep === "reviewing_products" ||
          session.workflowStep === "scanning") && !awaitingAdmin ? (
          <>
            <div className="rounded-xl border border-border bg-mh-surface p-4">
              <p className="mb-2 text-sm font-semibold">Assigned products</p>
              <ul className="space-y-2 text-sm">
                {session.assignments.map((a, i) => {
                  const done = session.verifications.some((v) => v.upc === a.upc);
                  return (
                    <li
                      key={`${a.upc}-${i}`}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className={done ? "text-muted-foreground line-through" : ""}>
                        {a.expectedName}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="rounded-lg"
                        onClick={() => {
                          setPendingUpc(a.upc);
                          setScannerOpen(true);
                        }}
                      >
                        Scan
                      </Button>
                    </li>
                  );
                })}
              </ul>
            </div>
            <Button
              type="button"
              className="h-11 w-full rounded-xl"
              onClick={() => setScannerOpen(true)}
            >
              Open scanner
            </Button>
          </>
        ) : null}

        {awaitingAdmin ? (
          <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-4 text-sm">
            <p className="font-semibold text-violet-900">Awaiting administrative review</p>
            <p className="mt-1 text-muted-foreground">
              Submissions are not live in the marketplace until approved.
            </p>
          </div>
        ) : null}

        {pendingUpc && !scannerOpen ? (
          <ProductVerificationForm
            auditJobId={jobId}
            auditorId={user.id}
            upc={pendingUpc}
            matchedProduct={matched?.product ?? null}
            onCancel={() => setPendingUpc(null)}
            onSave={(draft) => {
              saveVerification(jobId, draft);
              setPendingUpc(null);
              ToastNotification.success("Saved", "Verification stored locally.");
            }}
          />
        ) : null}

        <Button variant="outline" className="rounded-xl" render={<Link href="/workforce/audits" />}>
          Auditor dashboard
        </Button>
      </div>

      <aside className="space-y-4">
        <AuditProgressPanel
          session={session}
          submitDisabled={awaitingAdmin}
          onSubmit={() => {
            if (submitForReview(jobId, user.id)) {
              ToastNotification.success(
                "Submitted",
                "Admin will review before catalog updates.",
              );
            } else {
              ToastNotification.error("Cannot submit", "Complete at least one verification.");
            }
          }}
        />
      </aside>

      <ProductScanner
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScan={(upc) => {
          setScannerOpen(false);
          setPendingUpc(upc);
          ToastNotification.info("Scan captured", upc);
        }}
      />
    </div>
  );
}