"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { JACKSON_HEIGHTS_ZONE_BOUNDS } from "@/lib/admin/demo-locations";
import { useDispatchStore } from "@/stores/use-dispatch-store";
import { merchants, demoUsers } from "@/services/demo";
import type { ZoneDispatchConfig } from "@/types/dispatch-engine";
import { useState } from "react";

export function AdminZoneDispatchEditor() {
  const zones = useDispatchStore((s) => s.zones);
  const saveZone = useDispatchStore((s) => s.saveZone);
  const foodTrucks = useDispatchStore((s) => s.foodTrucks);
  const updateFoodTruck = useDispatchStore((s) => s.updateFoodTruck);
  const zone = zones[0];
  const [draft, setDraft] = useState<ZoneDispatchConfig | null>(zone ?? null);
  const truck = foodTrucks["merchant-alma-taco-truck"];

  if (!draft) return null;

  return (
    <div className="space-y-6">
      <SectionIntro
        title="Zone dispatch editor"
        description="Simulated map preview — walking-first ~8 street blocks (variable distance)."
      />
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="relative min-h-64 overflow-hidden rounded-xl border bg-muted/50">
          <p className="absolute left-3 top-3 z-10 text-xs font-medium">
            SIMULATED MAP — not a live provider
          </p>
          <div
            className="absolute rounded-lg border-2 border-dashed border-primary/60 bg-primary/5"
            style={{
              left: `${JACKSON_HEIGHTS_ZONE_BOUNDS.x}%`,
              top: `${JACKSON_HEIGHTS_ZONE_BOUNDS.y}%`,
              width: `${JACKSON_HEIGHTS_ZONE_BOUNDS.width}%`,
              height: `${JACKSON_HEIGHTS_ZONE_BOUNDS.height}%`,
            }}
          />
          {truck ? (
            <span
              className="absolute rounded-full border border-amber-400 bg-amber-100 px-2 py-0.5 text-[0.65rem]"
              style={{ left: "52%", top: "48%" }}
            >
              Food truck (live pin)
            </span>
          ) : null}
        </div>
        <div className="space-y-3 rounded-xl border bg-card p-4">
          <Field label="Max walking-route blocks">
            <Input
              inputMode="numeric"
              value={String(draft.maxWalkingRouteBlocks)}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  maxWalkingRouteBlocks: Number.parseInt(e.target.value, 10) || 8,
                })
              }
            />
          </Field>
          <Field label="Estimated delivery duration (minutes)">
            <Input
              inputMode="numeric"
              value={String(draft.estimatedDeliveryMinutes)}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  estimatedDeliveryMinutes: Number.parseInt(e.target.value, 10) || 26,
                })
              }
            />
          </Field>
          <div className="flex items-center justify-between">
            <span className="text-sm">Zone active</span>
            <Switch
              checked={draft.isActive}
              onCheckedChange={(v) => setDraft({ ...draft, isActive: v })}
            />
          </div>
          <p className="text-xs text-muted-foreground">{draft.boundaryPreviewLabel}</p>
          <Button type="button" onClick={() => saveZone(draft)}>
            Save dispatch zone
          </Button>
        </div>
      </div>
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border p-3 text-sm">
          <p className="mb-2 font-semibold">Merchants in zone</p>
          <ul className="max-h-40 space-y-1 overflow-y-auto">
            {merchants.slice(0, 12).map((m) => (
              <li key={m.id}>{m.name}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border p-3 text-sm">
          <p className="mb-2 font-semibold">Workforce assignment</p>
          <ul>
            {demoUsers
              .filter((u) => u.role === "courier" || u.role === "auditor")
              .map((u) => (
                <li key={u.id}>
                  {u.firstName} {u.lastName} · {u.role}
                </li>
              ))}
          </ul>
        </div>
      </section>
      {truck ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 text-sm">
          <p className="font-semibold">Food truck: Alma Taco Truck</p>
          <p>Schedule: {truck.scheduleLabel}</p>
          <p>Expires: {truck.expiresAt}</p>
          <div className="mt-2 flex items-center gap-2">
            <Switch
              checked={truck.available}
              onCheckedChange={(v) =>
                updateFoodTruck({
                  ...truck,
                  available: v,
                  lastVerifiedAt: new Date().toISOString(),
                })
              }
            />
            <span>Available at current pin</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="font-medium">{label}</span>
      {children}
    </label>
  );
}