"use client";

import { AuditJobCard } from "@/components/workforce/audit/AuditJobCard";
import { MetricCard } from "@/components/cards/MetricCard";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { formatMoney } from "@/lib/money";
import { useDemoSessionStore } from "@/stores/use-demo-session-store";
import { useInventoryStore } from "@/stores/use-inventory-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import { CheckCircle2, ClipboardList, Wallet } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useState } from "react";

type Tab = "available" | "active" | "completed";

export function AuditorDashboard() {
  const user = useDemoSessionStore((s) => s.currentUser());
  const auditJobs = useWorkforceStore((s) => s.auditJobs);
  const acceptAuditJob = useWorkforceStore((s) => s.acceptAuditJob);
  const online = useWorkforceStore((s) => s.online);
  const metrics = useInventoryStore((s) => s.getAuditorMetrics(user.id));
  const [tab, setTab] = useState<Tab>("available");

  const available = auditJobs.filter(
    (j) => j.status === "available" || (j.status === "scheduled" && !j.assignedWorkerId),
  );
  const active = auditJobs.filter(
    (j) =>
      j.assignedWorkerId === user.id &&
      (j.status === "in_progress" || j.status === "pending_review"),
  );
  const completed = auditJobs.filter(
    (j) =>
      j.assignedWorkerId === user.id &&
      (j.status === "completed" || j.status === "flagged"),
  );

  const list =
    tab === "available" ? available : tab === "active" ? active : completed;

  return (
    <div className="space-y-6">
      <SectionIntro
        title="Auditor dashboard"
        description="Verify shelf price and stock at participating neighborhood stores."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Products verified" value={String(metrics.verified)} icon={ClipboardList} />
        <MetricCard
          title="Audit earnings"
          value={formatMoney(metrics.earningsCents)}
          icon={Wallet}
        />
        <MetricCard
          title="Approval rate"
          value={`${Math.round(metrics.approvalRate * 100)}%`}
          icon={CheckCircle2}
        />
        <MetricCard title="Active audits" value={String(active.length)} icon={ClipboardList} />
      </div>

      <div className="flex gap-2 rounded-xl border border-border bg-muted/40 p-1">
        {(
          [
            ["available", "Available"],
            ["active", "Active"],
            ["completed", "Completed"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "min-h-[44px] flex-1 rounded-lg px-3 text-sm font-medium",
              tab === id ? "bg-mh-surface shadow-sm" : "text-muted-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {list.length === 0 ? (
          <p className="text-sm text-muted-foreground">No audits in this tab.</p>
        ) : (
          list.map((job) => (
            <AuditJobCard
              key={job.id}
              job={job}
              workerId={user.id}
              onAccept={acceptAuditJob}
              showAccept={tab === "available" && online}
            />
          ))
        )}
      </div>
      <Link href="/workforce/jobs?tab=audits" className="text-sm font-medium text-mh-primary">
        Browse full job marketplace →
      </Link>
    </div>
  );
}