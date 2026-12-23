"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { ToastNotification } from "@/components/shared/ToastNotification";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatMoney } from "@/lib/money";
import { useFinancialStore } from "@/stores/use-financial-store";
import Link from "next/link";
import { useState } from "react";

interface ReceiptScreenProps {
  receiptId: string;
}

export function ReceiptScreen({ receiptId }: ReceiptScreenProps) {
  const receipt = useFinancialStore((s) => s.receipts.find((r) => r.id === receiptId));
  const reportDiscrepancy = useFinancialStore((s) => s.reportReceiptDiscrepancy);
  const [note, setNote] = useState("");

  if (!receipt) {
    return (
      <SectionIntro title="Receipt not found" description="This demo receipt may have been cleared." />
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <SectionIntro
        title="Purchase receipt"
        description="Demo receipt verification — not a tax document."
        actions={<StatusBadge status={receipt.verificationStatus} />}
      />
      <div className="aspect-[4/3] rounded-xl border border-dashed border-border bg-muted/40 flex items-center justify-center text-sm text-muted-foreground">
        {receipt.photoDataUrl?.startsWith("data:")
          ? // eslint-disable-next-line @next/next/no-img-element
            <img src={receipt.photoDataUrl} alt="Receipt" className="h-full w-full object-cover rounded-xl" />
          : "Receipt photo (demo placeholder)"}
      </div>
      <dl className="grid gap-2 rounded-xl border border-border bg-mh-surface p-4 text-sm">
        <Row label="Merchant" value={receipt.merchantName} />
        <Row label="Amount" value={formatMoney(receipt.amountCents)} />
        <Row
          label="Purchase time"
          value={new Date(receipt.purchasedAt).toLocaleString()}
        />
        <Row label="Order reference" value={receipt.orderReference} />
      </dl>
      <div className="space-y-2">
        <p className="text-sm font-medium">Report discrepancy</p>
        <Input
          className="h-11 rounded-xl"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Describe mismatch (demo)"
        />
        <Button
          type="button"
          variant="outline"
          className="rounded-xl"
          onClick={() => {
            reportDiscrepancy(receiptId, note || "Demo discrepancy");
            ToastNotification.success("Reported", "Admin will review in demo console.");
          }}
        >
          Report discrepancy
        </Button>
      </div>
      <Button variant="ghost" className="rounded-xl" render={<Link href="/workforce/card" />}>
        Back to card
      </Button>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium text-mh-text">{value}</dd>
    </div>
  );
}