import { timelineSteps } from "@/lib/orders/transitions";
import { cn } from "@/lib/utils";
import type { OrderLifecycleStatus } from "@/types/orders";
import { Check } from "lucide-react";

const DISPLAY_STEPS = timelineSteps.filter(
  (s) => s.status !== "substitution_requested",
);

function stepIndex(status: OrderLifecycleStatus): number {
  if (status === "substitution_requested") {
    return DISPLAY_STEPS.findIndex((s) => s.status === "shopping_or_preparing");
  }
  const idx = DISPLAY_STEPS.findIndex((s) => s.status === status);
  if (idx >= 0) return idx;
  if (status === "cancelled" || status === "refund_pending" || status === "refunded") {
    return -1;
  }
  return 0;
}

interface OrderProgressTimelineProps {
  status: OrderLifecycleStatus;
}

export function OrderProgressTimeline({ status }: OrderProgressTimelineProps) {
  const current = stepIndex(status);
  const terminal =
    status === "cancelled" || status === "refund_pending" || status === "refunded";

  return (
    <ol className="space-y-0">
      {DISPLAY_STEPS.map((step, i) => {
        const done = !terminal && current > i;
        const active = !terminal && current === i;
        return (
          <li key={step.status} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                  done && "border-mh-primary bg-mh-primary text-white",
                  active && "border-mh-primary bg-mh-primary/10 text-mh-primary",
                  !done && !active && "border-border bg-muted text-muted-foreground",
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              {i < DISPLAY_STEPS.length - 1 ? (
                <span
                  className={cn(
                    "my-1 min-h-[16px] w-px flex-1",
                    done ? "bg-mh-primary" : "bg-border",
                  )}
                />
              ) : null}
            </div>
            <div className="pb-4 pt-0.5">
              <p
                className={cn(
                  "text-sm font-medium",
                  active ? "text-mh-text" : "text-muted-foreground",
                )}
              >
                {step.label}
              </p>
              {active && status === "substitution_requested" ? (
                <p className="text-xs text-amber-700">Substitution needs your response</p>
              ) : null}
            </div>
          </li>
        );
      })}
      {terminal ? (
        <li className="ml-10 text-sm font-medium capitalize text-red-700">
          {status.replaceAll("_", " ")}
        </li>
      ) : null}
    </ol>
  );
}