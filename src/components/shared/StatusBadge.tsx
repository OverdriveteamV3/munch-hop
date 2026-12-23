import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type {
  AuditJobStatus,
  DeliveryJobStatus,
  OrderStatus,
} from "@/types/domain";

type Status = OrderStatus | DeliveryJobStatus | AuditJobStatus | string;

const styles: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  confirmed: "bg-blue-50 text-blue-700",
  preparing: "bg-amber-50 text-amber-700",
  ready: "bg-purple-50 text-purple-700",
  out_for_delivery: "bg-sky-50 text-sky-700",
  delivered: "bg-mh-primary-soft text-mh-primary-deep",
  cancelled: "bg-red-50 text-red-700",
  available: "bg-mh-primary-soft text-mh-primary-deep",
  assigned: "bg-sky-50 text-sky-700",
  picked_up: "bg-purple-50 text-purple-700",
  scheduled: "bg-muted text-muted-foreground",
  in_progress: "bg-amber-50 text-amber-700",
  completed: "bg-emerald-50 text-emerald-700",
  flagged: "bg-red-50 text-red-700",
  authorized: "bg-emerald-50 text-emerald-700",
  authorization_pending: "bg-amber-50 text-amber-700",
  inactive: "bg-muted text-muted-foreground",
  not_issued: "bg-muted text-muted-foreground",
  expired: "bg-red-50 text-red-700",
  frozen: "bg-sky-50 text-sky-700",
  declined: "bg-red-50 text-red-700",
  partially_captured: "bg-purple-50 text-purple-700",
  captured: "bg-emerald-50 text-emerald-700",
  released: "bg-muted text-muted-foreground",
  verified: "bg-emerald-50 text-emerald-700",
  discrepancy_reported: "bg-red-50 text-red-700",
};

function labelFor(status: string) {
  return status.replaceAll("_", " ");
}

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent capitalize",
        styles[status] ?? "bg-muted text-muted-foreground",
        className,
      )}
    >
      {labelFor(status)}
    </Badge>
  );
}