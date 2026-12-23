import { cn } from "@/lib/utils";
import type { OrderLifecycleStatus } from "@/types/orders";
import { Bike, MapPin, Store } from "lucide-react";

const PROGRESS: Partial<Record<OrderLifecycleStatus, number>> = {
  payment_authorized: 0.05,
  confirmed: 0.12,
  finding_courier: 0.2,
  courier_assigned: 0.3,
  courier_at_merchant: 0.45,
  shopping_or_preparing: 0.55,
  substitution_requested: 0.55,
  purchase_completed: 0.65,
  out_for_delivery: 0.85,
  delivered: 1,
};

interface SimulatedDeliveryMapProps {
  status: OrderLifecycleStatus;
  merchantName: string;
  className?: string;
}

export function SimulatedDeliveryMap({
  status,
  merchantName,
  className,
}: SimulatedDeliveryMapProps) {
  const t = PROGRESS[status] ?? 0.1;
  const courierLeft = 18 + t * 58;
  const courierTop = 72 - t * 44;

  return (
    <div
      className={cn(
        "relative min-h-[280px] overflow-hidden rounded-2xl border border-dashed border-amber-400/60 bg-gradient-to-br from-slate-100 via-emerald-50/40 to-sky-50",
        className,
      )}
    >
      <div className="absolute left-3 top-3 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-medium text-amber-900">
        Simulated map · not live GPS
      </div>
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path
          d="M 22 78 Q 50 40 78 22"
          fill="none"
          stroke="rgb(22 163 74)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          opacity={0.7}
        />
      </svg>
      <Marker
        className="left-[14%] top-[72%]"
        icon={<Store className="h-4 w-4 text-emerald-700" />}
        label={merchantName}
        sub="Merchant"
      />
      <Marker
        className="right-[14%] top-[18%]"
        icon={<MapPin className="h-4 w-4 text-sky-700" />}
        label="Your address"
        sub="Delivery"
        align="right"
      />
      <div
        className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
        style={{ left: `${courierLeft}%`, top: `${courierTop}%` }}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-mh-primary text-white shadow-lg">
          <Bike className="h-5 w-5" />
        </div>
        <span className="mt-1 rounded-md bg-white/90 px-2 py-0.5 text-[10px] font-medium shadow">
          Courier (demo)
        </span>
      </div>
    </div>
  );
}

function Marker({
  className,
  icon,
  label,
  sub,
  align = "left",
}: {
  className?: string;
  icon: React.ReactNode;
  label: string;
  sub: string;
  align?: "left" | "right";
}) {
  return (
    <div className={cn("absolute z-10 flex flex-col gap-1", className)}>
      <div className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white shadow">
        {icon}
      </div>
      <div className={cn("max-w-[120px] text-[11px]", align === "right" && "text-right")}>
        <p className="font-semibold text-mh-text">{label}</p>
        <p className="text-muted-foreground">{sub}</p>
      </div>
    </div>
  );
}