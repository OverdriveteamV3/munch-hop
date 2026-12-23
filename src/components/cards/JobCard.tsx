import { StatusBadge } from "@/components/shared/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import type { AuditJob, DeliveryJob } from "@/types/domain";
import Link from "next/link";

type JobCardProps =
  | { kind: "delivery"; job: DeliveryJob; href: string }
  | { kind: "audit"; job: AuditJob; href: string };

export function JobCard(props: JobCardProps) {
  if (props.kind === "delivery") {
    const { job, href } = props;
    return (
      <Link href={href}>
        <Card className="rounded-xl border-border shadow-sm transition-shadow hover:shadow-md">
          <CardContent className="space-y-2 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-mh-text">Delivery · {job.merchantName}</p>
                <p className="text-xs text-muted-foreground">{job.customerAddress}</p>
              </div>
              <StatusBadge status={job.status} />
            </div>
            <p className="text-sm">
              <span className="font-medium text-mh-primary">${job.payout.toFixed(2)}</span>
              <span className="text-muted-foreground"> · {job.distanceBlocks} blocks</span>
            </p>
          </CardContent>
        </Card>
      </Link>
    );
  }

  const { job, href } = props;
  return (
    <Link href={href}>
      <Card className="rounded-xl border-border shadow-sm transition-shadow hover:shadow-md">
        <CardContent className="space-y-2 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-mh-text">Audit · {job.merchantName}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(job.scheduledAt).toLocaleString()}
              </p>
            </div>
            <StatusBadge status={job.status} />
          </div>
          <p className="text-sm text-muted-foreground">
            {job.itemsToVerify} SKUs · {job.discrepancyCount} discrepancies
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}