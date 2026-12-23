"use client";

import { AdminActivityFeed } from "@/components/admin/AdminActivityFeed";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdminStore } from "@/stores/use-admin-store";
import { useState } from "react";

export function AdminSettingsView() {
  const settings = useAdminStore((s) => s.platformSettings);
  const savePlatformSettings = useAdminStore((s) => s.savePlatformSettings);
  const [draft, setDraft] = useState(settings);

  return (
    <div className="space-y-6">
      <SectionIntro
        title="Platform settings"
        description="Branding, pricing, compensation rules (demo configuration only)."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border bg-card p-4">
          <Field label="Brand name">
            <Input
              value={draft.brandName}
              onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
            />
          </Field>
          <Field label="Primary color">
            <Input
              value={draft.primaryColor}
              onChange={(e) => setDraft({ ...draft, primaryColor: e.target.value })}
            />
          </Field>
          <Field label="Service fee %">
            <Input
              inputMode="decimal"
              value={String(draft.serviceFeePercent)}
              onChange={(e) =>
                setDraft({ ...draft, serviceFeePercent: Number.parseFloat(e.target.value) || 0 })
              }
            />
          </Field>
          <Field label="Merchant commission %">
            <Input
              inputMode="decimal"
              value={String(draft.merchantCommissionPercent)}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  merchantCommissionPercent: Number.parseFloat(e.target.value) || 0,
                })
              }
            />
          </Field>
          <Field label="Minimum order ($)">
            <Input
              inputMode="decimal"
              value={String(draft.minOrderCents / 100)}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  minOrderCents: Math.round((Number.parseFloat(e.target.value) || 0) * 100),
                })
              }
            />
          </Field>
          <Button type="button" onClick={() => savePlatformSettings(draft)}>
            Save platform settings
          </Button>
        </div>
        <div className="space-y-3 rounded-xl border bg-card p-4 text-sm">
          <p className="font-semibold">Compensation rules (demo)</p>
          <p>Delivery base: ${(draft.courierBasePayCents / 100).toFixed(2)}</p>
          <p>Audit base: ${(draft.auditBasePayCents / 100).toFixed(2)}</p>
          <p className="mt-4 font-semibold">Role permissions</p>
          <p className="text-muted-foreground">{draft.rolePermissionNotes}</p>
        </div>
      </div>
      <AdminActivityFeed limit={10} />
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
    <div className="space-y-1">
      <Label>{label}</Label>
      {children}
    </div>
  );
}