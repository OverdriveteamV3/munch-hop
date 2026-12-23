"use client";

import { verificationTypeLabel } from "@/lib/inventory/audit-queue";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatMoney } from "@/lib/money";
import type { WorkforceAuditJob } from "@/types/workforce";
import type { AcceptJobResult } from "@/stores/use-workforce-store";
import { ClipboardCheck, MapPin } from "lucide-react";
import Link from "next/link";

interface AuditJobCardProps {
  job: WorkforceAuditJob;
  workerId: string;
  onAccept: (jobId: string, workerId: string) => AcceptJobResult;
  showAccept?: boolean;
}

export function AuditJobCard({
  job,
  workerId,
  onAccept,
  showAccept,
}: AuditJobCardProps) {
  const open =
    job.status === "available" ||
    (job.status === "scheduled" && !job.assignedWorkerId);

  return (
    <Card className="rounded-xl border-border shadow-sm">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-semibold text-mh-text">{job.merchantName}</p>
            <p className="text-xs text-muted-foreground">#{job.id}</p>
          </div>
          <StatusBadge status={job.status} />
        </div>
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
          {job.merchantAddress}
        </p>
        <p className="text-sm">
          <span className="font-medium">{job.distanceBlocks} blocks</span>
          <span className="text-muted-foreground">
            {" "}
            · {job.itemsToVerify} products · ~{job.estimatedMinutes} min
          </span>
        </p>
        <p className="flex items-center gap-2 text-xs font-medium text-violet-800">
          <ClipboardCheck className="h-3.5 w-3.5" />
          {verificationTypeLabel(job.verificationType)}
        </p>
        <p className="text-lg font-semibold text-mh-primary">
          {formatMoney(job.basePayCents)}
        </p>
        {job.purchaseRequired ? (
          <p className="text-xs text-amber-700">Purchase authorization may apply (rare)</p>
        ) : (
          <p className="text-xs text-muted-foreground">
            Purchasing card disabled for standard audits
          </p>
        )}
        <div className="flex gap-2">
          {showAccept && open ? (
            <Button
              type="button"
              className="h-11 min-h-[44px] flex-1 rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
              onClick={() => onAccept(job.id, workerId)}
            >
              Accept assignment
            </Button>
          ) : (
            <Button
              className="h-11 min-h-[44px] flex-1 rounded-xl"
              render={<Link href={`/workforce/audit/${job.id}`} />}
            >
              Open audit
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}