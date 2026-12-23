"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { ToastNotification } from "@/components/shared/ToastNotification";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { deliveryZones } from "@/services/demo";
import { useDemoSessionStore } from "@/stores/use-demo-session-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import type {
  TransportationMode,
  WorkforceJobCategory,
  WorkforceOnboarding,
} from "@/types/workforce";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useState } from "react";

const transportOptions: { id: TransportationMode; label: string }[] = [
  { id: "walking", label: "Walking" },
  { id: "bicycle", label: "Bicycle" },
  { id: "e_bike", label: "E-bike" },
];

export function WorkforceOnboardingForm() {
  const router = useRouter();
  const user = useDemoSessionStore((s) => s.currentUser());
  const getOnboarding = useWorkforceStore((s) => s.getOnboarding);
  const saveOnboarding = useWorkforceStore((s) => s.saveOnboarding);
  const submitOnboarding = useWorkforceStore((s) => s.submitOnboarding);
  const [form, setForm] = useState<WorkforceOnboarding>(() => getOnboarding(user.id));

  function patch(partial: Partial<WorkforceOnboarding>) {
    const next = { ...form, ...partial };
    setForm(next);
    saveOnboarding(next);
  }

  function toggleCategory(cat: WorkforceJobCategory) {
    const set = new Set(form.jobCategories);
    if (set.has(cat)) set.delete(cat);
    else set.add(cat);
    patch({ jobCategories: [...set] });
  }

  function toggleZone(zoneId: string) {
    const set = new Set(form.neighborhoodIds);
    if (set.has(zoneId)) set.delete(zoneId);
    else set.add(zoneId);
    patch({ neighborhoodIds: [...set] });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <SectionIntro
        title="Workforce onboarding"
        description="Demo onboarding — no real identity documents are collected."
      />
      <div className="space-y-4 rounded-xl border border-border bg-mh-surface p-4">
        <p className="text-sm font-semibold">Personal information</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="First name" value={form.firstName} onChange={(v) => patch({ firstName: v })} />
          <Field label="Last name" value={form.lastName} onChange={(v) => patch({ lastName: v })} />
          <Field label="Email" value={form.email} onChange={(v) => patch({ email: v })} />
          <Field label="Phone" value={form.phone} onChange={(v) => patch({ phone: v })} />
        </div>
        <div className="space-y-2">
          <Label>Profile photograph (demo)</Label>
          <Input
            type="file"
            accept="image/*"
            className="rounded-xl"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () =>
                patch({ photoDataUrl: reader.result as string });
              reader.readAsDataURL(file);
            }}
          />
          {form.photoDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={form.photoDataUrl}
              alt="Profile preview"
              className="h-24 w-24 rounded-full object-cover"
            />
          ) : null}
        </div>
        <label className="flex min-h-[44px] items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.identityVerificationPlaceholder}
            onChange={(e) =>
              patch({ identityVerificationPlaceholder: e.target.checked })
            }
          />
          Identity verification (placeholder — demo only)
        </label>
        <label className="flex min-h-[44px] items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.phoneVerificationPlaceholder}
            onChange={(e) =>
              patch({ phoneVerificationPlaceholder: e.target.checked })
            }
          />
          Phone verification (placeholder — demo SMS)
        </label>
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-mh-surface p-4">
        <p className="text-sm font-semibold">Transportation</p>
        <div className="flex flex-wrap gap-2">
          {transportOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => patch({ transportation: opt.id })}
              className={cn(
                "min-h-[44px] rounded-xl border px-4 text-sm font-medium",
                form.transportation === opt.id
                  ? "border-mh-primary bg-mh-primary/10 text-mh-primary"
                  : "border-border",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-mh-surface p-4">
        <p className="text-sm font-semibold">Neighborhoods</p>
        {deliveryZones.map((zone) => (
          <label key={zone.id} className="flex min-h-[44px] items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.neighborhoodIds.includes(zone.id)}
              onChange={() => toggleZone(zone.id)}
            />
            {zone.name}
          </label>
        ))}
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-mh-surface p-4">
        <p className="text-sm font-semibold">Job categories</p>
        <p className="text-xs text-muted-foreground">
          Workers can qualify for delivery, audits, or both.
        </p>
        <label className="flex min-h-[44px] items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.jobCategories.includes("delivery")}
            onChange={() => toggleCategory("delivery")}
          />
          Delivery courier
        </label>
        <label className="flex min-h-[44px] items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.jobCategories.includes("audit")}
            onChange={() => toggleCategory("audit")}
          />
          Inventory auditor
        </label>
      </div>

      <label className="flex min-h-[44px] items-start gap-2 rounded-xl border border-border bg-mh-surface p-4 text-sm">
        <input
          type="checkbox"
          className="mt-1"
          checked={form.agreementAccepted}
          onChange={(e) => patch({ agreementAccepted: e.target.checked })}
        />
        I agree to the Munch Hop workforce terms and independent contractor agreement (demo).
      </label>

      <Button
        type="button"
        disabled={!form.agreementAccepted || form.jobCategories.length === 0}
        className="h-11 w-full rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
        onClick={() => {
          submitOnboarding(user.id);
          ToastNotification.success("Onboarding submitted", "Approved instantly in demo mode.");
          router.push("/workforce");
        }}
      >
        Submit for approval
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        Status: {form.approvalStatus.replaceAll("_", " ")}
      </p>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        className="h-11 rounded-xl"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}