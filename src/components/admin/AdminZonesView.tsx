"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { formatMoney } from "@/lib/money";
import { useAdminStore } from "@/stores/use-admin-store";
import type { AdminZoneConfig } from "@/types/admin-platform";
import { useState } from "react";

export function AdminZonesView() {
  const zones = useAdminStore((s) => s.zones);
  const saveZone = useAdminStore((s) => s.saveZone);
  const zone = zones[0];
  if (!zone) {
    return <p className="text-sm text-muted-foreground">No delivery zones configured.</p>;
  }
  return (
    <ZoneEditor
      key={`${zone.id}-${zone.deliveryFeeCents}-${zone.isActive}`}
      zone={zone}
      onSave={saveZone}
    />
  );
}

function ZoneEditor({
  zone,
  onSave,
}: {
  zone: AdminZoneConfig;
  onSave: (z: AdminZoneConfig) => void;
}) {
  const [draft, setDraft] = useState(zone);

  return (
    <div className="space-y-4">
      <SectionIntro title="Delivery zones" description="Service area, fees, and activation (demo)." />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border bg-card p-4">
          <Field label="Neighborhood name">
            <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          </Field>
          <Field label="Service area">
            <Input
              value={draft.serviceAreaLabel}
              onChange={(e) => setDraft({ ...draft, serviceAreaLabel: e.target.value })}
            />
          </Field>
          <Field label="Max walking distance (blocks)">
            <Input
              inputMode="numeric"
              value={String(draft.maxWalkingBlocks)}
              onChange={(e) =>
                setDraft({ ...draft, maxWalkingBlocks: Number.parseInt(e.target.value, 10) || 8 })
              }
            />
          </Field>
          <div className="flex items-center justify-between">
            <span className="text-sm">Eight-block target</span>
            <Switch
              checked={draft.eightBlockTarget}
              onCheckedChange={(v) => setDraft({ ...draft, eightBlockTarget: v })}
            />
          </div>
          <Field label="Operating hours">
            <Input
              value={draft.operatingHours}
              onChange={(e) => setDraft({ ...draft, operatingHours: e.target.value })}
            />
          </Field>
          <Field label="Delivery fee">
            <Input
              value={String(draft.deliveryFeeCents / 100)}
              onChange={(e) => {
                const dollars = Number.parseFloat(e.target.value) || 0;
                setDraft({ ...draft, deliveryFeeCents: Math.round(dollars * 100) });
              }}
            />
          </Field>
          <div className="flex items-center justify-between">
            <span className="text-sm">Zone active</span>
            <Switch
              checked={draft.isActive}
              onCheckedChange={(v) => setDraft({ ...draft, isActive: v })}
            />
          </div>
          <Button type="button" onClick={() => onSave(draft)}>
            Save zone
          </Button>
        </div>
        <div className="rounded-xl border bg-muted/30 p-4 text-sm">
          <p>Active merchants: {draft.activeMerchants}</p>
          <p>Active workers: {draft.activeWorkers}</p>
          <p className="mt-2">Current delivery fee: {formatMoney(draft.deliveryFeeCents)}</p>
          <p className="text-muted-foreground">
            Center {draft.centerLat}, {draft.centerLng}
          </p>
        </div>
      </div>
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