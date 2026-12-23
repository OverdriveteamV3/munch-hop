"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useMerchantId } from "@/hooks/use-merchant-id";
import { useMerchantStore } from "@/stores/use-merchant-store";
import type { MerchantOperatingModel } from "@/types/merchant-ops";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function MerchantOnboardingForm() {
  const merchantId = useMerchantId();
  const onboarding = useMerchantStore((s) => s.getOnboarding(merchantId));
  const saveOnboarding = useMerchantStore((s) => s.saveOnboarding);
  const submitOnboarding = useMerchantStore((s) => s.submitOnboarding);
  const router = useRouter();
  const [draft, setDraft] = useState(onboarding);

  function update<K extends keyof typeof draft>(key: K, value: (typeof draft)[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <SectionIntro
        title="Merchant onboarding"
        description="Tell us about your store. This demo profile powers the merchant operating system."
      />
      <div className="space-y-4 rounded-xl border bg-card p-4 md:p-6">
        <Field label="Business name">
          <Input
            value={draft.businessName}
            onChange={(e) => update("businessName", e.target.value)}
          />
        </Field>
        <Field label="Business category">
          <Input
            value={draft.category}
            onChange={(e) => update("category", e.target.value)}
          />
        </Field>
        <Field label="Business address">
          <Input
            value={draft.address}
            onChange={(e) => update("address", e.target.value)}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Contact name">
            <Input
              value={draft.contactName}
              onChange={(e) => update("contactName", e.target.value)}
            />
          </Field>
          <Field label="Contact phone">
            <Input
              value={draft.contactPhone}
              onChange={(e) => update("contactPhone", e.target.value)}
            />
          </Field>
        </div>
        <Field label="Contact email">
          <Input
            type="email"
            value={draft.contactEmail}
            onChange={(e) => update("contactEmail", e.target.value)}
          />
        </Field>
        <Field label="Operating model">
          <Select
            value={draft.operatingModel}
            onValueChange={(v) =>
              update("operatingModel", v as MerchantOperatingModel)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="assisted_shopping">Assisted shopping</SelectItem>
              <SelectItem value="direct_integration">Direct order integration</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <div className="flex items-center justify-between rounded-lg border p-3">
          <div>
            <p className="font-medium">Delivery available</p>
            <p className="text-sm text-muted-foreground">
              Offer delivery through Munch Hop couriers.
            </p>
          </div>
          <Switch
            checked={draft.deliveryAvailable}
            onCheckedChange={(v) => update("deliveryAvailable", v)}
          />
        </div>
        <div className="flex items-center justify-between rounded-lg border p-3">
          <div>
            <p className="font-medium">Merchant agreement</p>
            <p className="text-sm text-muted-foreground">Demo terms accepted for sandbox.</p>
          </div>
          <Switch
            checked={draft.agreementAccepted}
            onCheckedChange={(v) => update("agreementAccepted", v)}
          />
        </div>
        <p className="text-sm text-muted-foreground">
          Approval status:{" "}
          <span className="font-medium text-foreground">
            {draft.approvalStatus.replaceAll("_", " ")}
          </span>
        </p>
        <nav className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              saveOnboarding(draft);
            }}
          >
            Save draft
          </Button>
          <Button
            type="button"
            onClick={() => {
              saveOnboarding(draft);
              submitOnboarding(merchantId);
              router.push("/merchant");
            }}
            disabled={!draft.agreementAccepted}
          >
            Submit for approval
          </Button>
        </nav>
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
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}