"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildDemoDispatchMarkers,
  JACKSON_HEIGHTS_ZONE_BOUNDS,
} from "@/lib/admin/demo-locations";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useAdminStore } from "@/stores/use-admin-store";
import { useOrdersStore } from "@/stores/use-orders-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import { demoUsers } from "@/services/demo";
import type { CustomerOrder } from "@/types/orders";
import type { WorkforceDeliveryJob } from "@/types/workforce";
import { demoMapsProvider } from "@/providers/maps";
import { useMemo, useState } from "react";

const markers = buildDemoDispatchMarkers();

export function AdminDispatchView() {
  const deliveryJobs = useWorkforceStore((s) => s.deliveryJobs);
  const online = useWorkforceStore((s) => s.online);
  const orders = useOrdersStore((s) => s.orders);
  const assignCourier = useAdminStore((s) => s.assignCourierToJob);
  const reassignCourier = useAdminStore((s) => s.reassignCourierOnJob);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [courierPick, setCourierPick] = useState("user-courier-1");

  const unassigned = useMemo(
    () => deliveryJobs.filter((j) => j.status === "available" && !j.assignedWorkerId),
    [deliveryJobs],
  );
  const active = useMemo(
    () => deliveryJobs.filter((j) => j.assignedWorkerId && j.status !== "delivered"),
    [deliveryJobs],
  );
  const couriers = demoUsers.filter((u) => u.role === "courier");

  const selectedJob = deliveryJobs.find((j) => j.id === selectedJobId);
  const selectedOrder = selectedJob
    ? orders.find((o) => o.id === selectedJob.orderId)
    : undefined;

  return (
    <div className="space-y-4">
      <SectionIntro
        title="Live dispatch"
        description={`${demoMapsProvider.providerLabel} · zone boundary · manual assignment (demo).`}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="relative min-h-[22rem] overflow-hidden rounded-xl border bg-muted/40 lg:col-span-2 lg:min-h-[28rem]">
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "linear-gradient(#cbd5e1 1px, transparent 1px), linear-gradient(90deg, #cbd5e1 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />
          <div
            className="absolute rounded-lg border-2 border-dashed border-sky-500/70 bg-sky-500/5"
            style={{
              left: `${JACKSON_HEIGHTS_ZONE_BOUNDS.x}%`,
              top: `${JACKSON_HEIGHTS_ZONE_BOUNDS.y}%`,
              width: `${JACKSON_HEIGHTS_ZONE_BOUNDS.width}%`,
              height: `${JACKSON_HEIGHTS_ZONE_BOUNDS.height}%`,
            }}
            aria-hidden
          />
          <p className="absolute left-4 top-3 text-xs font-medium text-sky-800">
            Jackson Heights · 8-block zone
          </p>
          {markers.map((m) => (
            <button
              key={m.id}
              type="button"
              title={m.label}
              className={cn(
                "absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full border px-2 py-1 text-[0.65rem] font-medium shadow-sm",
                m.kind === "courier" && "border-emerald-300 bg-emerald-50 text-emerald-900",
                m.kind === "auditor" && "border-violet-300 bg-violet-50 text-violet-900",
                m.kind === "merchant" && "border-orange-300 bg-orange-50 text-orange-900",
              )}
              style={{ left: `${m.x}%`, top: `${m.y}%` }}
            >
              <span
                className={cn(
                  "size-2 rounded-full",
                  m.kind === "courier" && "bg-emerald-500",
                  m.kind === "auditor" && "bg-violet-500",
                  m.kind === "merchant" && "bg-orange-500",
                )}
              />
              {m.label}
            </button>
          ))}
          <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
            <line
              x1="42%"
              y1="58%"
              x2="48%"
              y2="52%"
              stroke="#16A34A"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
          </svg>
        </div>
        <div className="space-y-4">
          <div className="rounded-xl border bg-card p-3">
            <p className="text-sm font-semibold">Courier availability</p>
            <p className="text-xs text-muted-foreground">
              Workforce network {online ? "online" : "offline"} · {couriers.length} courier profiles
            </p>
          </div>
          <QueueList
            title="Unassigned queue"
            jobs={unassigned}
            selectedId={selectedJobId}
            onSelect={setSelectedJobId}
          />
          <QueueList
            title="Active deliveries"
            jobs={active}
            selectedId={selectedJobId}
            onSelect={setSelectedJobId}
          />
        </div>
      </div>
      {selectedJob ? (
        <OrderDrawer
          job={selectedJob}
          order={selectedOrder}
          courierPick={courierPick}
          onCourierPick={setCourierPick}
          couriers={couriers}
          onAssign={() => assignCourier(selectedJob.id, courierPick)}
          onReassign={() => reassignCourier(selectedJob.id, courierPick)}
          onClose={() => setSelectedJobId(null)}
        />
      ) : null}
    </div>
  );
}

function QueueList({
  title,
  jobs,
  selectedId,
  onSelect,
}: {
  title: string;
  jobs: WorkforceDeliveryJob[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="rounded-xl border bg-card">
      <p className="border-b px-3 py-2 text-sm font-semibold">{title}</p>
      <ul className="max-h-40 overflow-y-auto text-sm">
        {jobs.length === 0 ? (
          <li className="px-3 py-2 text-muted-foreground">None</li>
        ) : (
          jobs.map((j) => (
            <li key={j.id}>
              <button
                type="button"
                className={cn(
                  "flex w-full flex-col px-3 py-2 text-left hover:bg-muted/50",
                  selectedId === j.id && "bg-muted",
                )}
                onClick={() => onSelect(j.id)}
              >
                <span className="font-medium">{j.orderId}</span>
                <span className="text-xs text-muted-foreground">
                  {j.merchantName} · {j.dropoffAreaLabel}
                </span>
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

function OrderDrawer({
  job,
  order,
  courierPick,
  onCourierPick,
  couriers,
  onAssign,
  onReassign,
  onClose,
}: {
  job: WorkforceDeliveryJob;
  order: CustomerOrder | undefined;
  courierPick: string;
  onCourierPick: (v: string) => void;
  couriers: { id: string; firstName: string; lastName: string }[];
  onAssign: () => void;
  onReassign: () => void;
  onClose: () => void;
}) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold">Order {job.orderId}</h3>
          <p className="text-sm text-muted-foreground">
            {job.merchantName} → {job.dropoffAreaLabel}
          </p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          Close
        </Button>
      </div>
      {order ? (
        <ul className="mt-3 space-y-1 text-sm">
          {order.items.map((i) => (
            <li key={`${i.productId}-${i.name}`}>
              {i.quantity}× {i.name}
            </li>
          ))}
          <li className="font-medium">Total {formatMoney(order.pricing.totalCents)}</li>
        </ul>
      ) : null}
      <div className="mt-4 flex flex-wrap items-end gap-2">
        <div className="min-w-[12rem] flex-1">
          <p className="mb-1 text-xs text-muted-foreground">Courier</p>
          <Select
            value={courierPick}
            onValueChange={(v) => v && onCourierPick(v)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {couriers.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.firstName} {c.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button type="button" onClick={onAssign}>
          Assign
        </Button>
        <Button type="button" variant="secondary" onClick={onReassign}>
          Reassign
        </Button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Assigned: {job.assignedWorkerId ?? "—"} · Step {job.workflowStep}
      </p>
    </div>
  );
}