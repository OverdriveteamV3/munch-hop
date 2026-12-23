"use client";

import { StatusBadge } from "@/components/shared/StatusBadge";
import { ToastNotification } from "@/components/shared/ToastNotification";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatMoney } from "@/lib/money";
import type { WorkforceDeliveryJob } from "@/types/workforce";
import type { AcceptJobResult } from "@/stores/use-workforce-store";
import { MapPin, Package, Store } from "lucide-react";
import Link from "next/link";

interface DeliveryJobCardProps {
  job: WorkforceDeliveryJob;
  onAccept: (jobId: string, workerId: string) => AcceptJobResult;
  workerId: string;
  showAccept?: boolean;
}

export function DeliveryJobCard({
  job,
  onAccept,
  workerId,
  showAccept,
}: DeliveryJobCardProps) {
  const totalCents = job.basePayCents + job.tipEstimateCents;
  const accepted = job.status !== "available";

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
        <ul className="space-y-1.5 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <Store className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <span className="text-mh-text">Pickup:</span> {job.merchantAddress}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <span className="text-mh-text">Drop-off area:</span>{" "}
              {accepted ? job.customerAddressFull ?? job.dropoffAreaLabel : job.dropoffAreaLabel}
            </span>
          </li>
        </ul>
        <p className="text-sm">
          <span className="font-medium text-mh-text">{job.distanceBlocks} blocks</span>
          <span className="text-muted-foreground"> walk · ~{job.estimatedMinutes} min</span>
        </p>
        <div className="rounded-lg bg-muted/50 p-2 text-sm">
          <p className="flex justify-between">
            <span className="text-muted-foreground">Base pay</span>
            <span>{formatMoney(job.basePayCents)}</span>
          </p>
          {job.tipEstimateCents > 0 ? (
            <p className="flex justify-between">
              <span className="text-muted-foreground">Est. tip</span>
              <span>{formatMoney(job.tipEstimateCents)}</span>
            </p>
          ) : null}
          <p className="mt-1 flex justify-between border-t border-border pt-1 font-semibold text-mh-primary">
            <span>Est. total</span>
            <span>{formatMoney(totalCents)}</span>
          </p>
        </div>
        {job.purchaseRequired ? (
          <p className="flex items-center gap-2 text-xs font-medium text-amber-800">
            <Package className="h-3.5 w-3.5" />
            Purchase required — use workforce purchasing card
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          {showAccept && job.status === "available" ? (
            <Button
              type="button"
              className="h-11 min-h-[44px] flex-1 rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
              onClick={() => {
                const result = onAccept(job.id, workerId);
                if (result.ok) {
                  ToastNotification.success("Job accepted", job.merchantName);
                } else {
                  const msg =
                    result.reason === "taken"
                      ? "Another worker already accepted this job."
                      : result.reason === "busy"
                        ? "Finish your current assignment first."
                        : result.reason === "offline"
                          ? "Go online to accept jobs."
                          : "Complete workforce onboarding first.";
                  ToastNotification.error("Could not accept", msg);
                }
              }}
            >
              Accept job
            </Button>
          ) : (
            <Button
              className="h-11 min-h-[44px] flex-1 rounded-xl"
              render={<Link href={`/workforce/delivery/${job.id}`} />}
            >
              {accepted ? "Open assignment" : "View details"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}