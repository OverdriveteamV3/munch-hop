"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useMerchantId } from "@/hooks/use-merchant-id";
import { useMerchantStore } from "@/stores/use-merchant-store";
import Link from "next/link";
import { useState } from "react";

export function MerchantSettingsView() {
  const merchantId = useMerchantId();
  const onboarding = useMerchantStore((s) => s.getOnboarding(merchantId));
  const saveOnboarding = useMerchantStore((s) => s.saveOnboarding);
  const settings = useMerchantStore((s) => s.getSettings(merchantId));
  const saveSettings = useMerchantStore((s) => s.saveSettings);
  const staff = useMerchantStore((s) => s.staffByMerchant[merchantId] ?? []);
  const addStaff = useMerchantStore((s) => s.addStaff);
  const removeStaff = useMerchantStore((s) => s.removeStaff);

  const [biz, setBiz] = useState(onboarding);
  const [prefs, setPrefs] = useState(settings);
  const [staffName, setStaffName] = useState("");
  const [staffPin, setStaffPin] = useState("");

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <SectionIntro title="Settings" description="Store profile, staff, and integrations." />
      <section className="space-y-3 rounded-xl border p-4">
        <h2 className="font-semibold">Business information</h2>
        <Field label="Business name">
          <Input
            value={biz.businessName}
            onChange={(e) => setBiz({ ...biz, businessName: e.target.value })}
          />
        </Field>
        <Field label="Address">
          <Input
            value={biz.address}
            onChange={(e) => setBiz({ ...biz, address: e.target.value })}
          />
        </Field>
        <Button type="button" onClick={() => saveOnboarding(biz)}>
          Save business info
        </Button>
        <Button variant="link" className="px-0" render={<Link href="/merchant/onboarding" />}>
          Full onboarding profile
        </Button>
      </section>
      <section className="space-y-3 rounded-xl border p-4">
        <h2 className="font-semibold">Notifications & availability</h2>
        <ToggleRow
          label="Order sound alerts"
          checked={prefs.notificationsSound}
          onChange={(v) => setPrefs({ ...prefs, notificationsSound: v })}
        />
        <ToggleRow
          label="Email summaries"
          checked={prefs.notificationsEmail}
          onChange={(v) => setPrefs({ ...prefs, notificationsEmail: v })}
        />
        <ToggleRow
          label="Store open for orders"
          checked={prefs.storeOpen}
          onChange={(v) => setPrefs({ ...prefs, storeOpen: v })}
        />
        <Button type="button" onClick={() => saveSettings(prefs)}>
          Save notification settings
        </Button>
      </section>
      <section className="space-y-3 rounded-xl border p-4">
        <h2 className="font-semibold">Integration</h2>
        <Field label="Webhook URL (demo)">
          <Input
            value={prefs.integrationWebhookUrl ?? ""}
            onChange={(e) =>
              setPrefs({ ...prefs, integrationWebhookUrl: e.target.value })
            }
            placeholder="https://example.com/munch-hop/webhook"
          />
        </Field>
        <Button type="button" variant="secondary" onClick={() => saveSettings(prefs)}>
          Save integration
        </Button>
      </section>
      <section className="space-y-3 rounded-xl border p-4">
        <h2 className="font-semibold">Staff management</h2>
        <ul className="space-y-2 text-sm">
          {staff.map((s) => (
            <li key={s.id} className="flex items-center justify-between rounded-lg border p-2">
              <span>
                {s.name} · {s.role}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeStaff(merchantId, s.id)}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
        <div className="grid gap-2 sm:grid-cols-2">
          <Input
            placeholder="Name"
            value={staffName}
            onChange={(e) => setStaffName(e.target.value)}
          />
          <Input
            placeholder="PIN"
            value={staffPin}
            onChange={(e) => setStaffPin(e.target.value)}
          />
        </div>
        <Button
          type="button"
          disabled={!staffName.trim()}
          onClick={() => {
            addStaff(merchantId, {
              name: staffName,
              role: "staff",
              pin: staffPin || "0000",
            });
            setStaffName("");
            setStaffPin("");
          }}
        >
          Add staff member
        </Button>
      </section>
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

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border px-3 py-2">
      <span className="text-sm">{label}</span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}