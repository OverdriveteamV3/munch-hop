"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { useDemoSessionStore } from "@/stores/use-demo-session-store";
import { useFinancialStore } from "@/stores/use-financial-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import Link from "next/link";
import { CreditCard } from "lucide-react";

export function PurchasingCardScreen() {
  const user = useDemoSessionStore((s) => s.currentUser());
  const earnings = useWorkforceStore((s) => s.earnings);
  const card = useFinancialStore((s) => s.getCardForWorker(user.id));
  const remaining = useFinancialStore((s) => s.remainingOnCard(card.id));
  const transactions = useFinancialStore((s) =>
    s.transactions.filter((t) => t.workerId === user.id).slice(0, 6),
  );
  const authorizations = useFinancialStore((s) =>
    s.authorizations.filter((a) => a.workerId === user.id),
  );
  const activeAuth = authorizations.find((a) => a.status === "authorized");

  return (
    <div className="space-y-6">
      <SectionIntro
        title="Purchasing card"
        description="Demo virtual card for in-store buying on purchase-required deliveries. Separate from your earnings wallet."
      />

      <div className="relative mx-auto max-w-md overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-lime-500 p-6 text-white shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-white/80">
              Munch Hop
            </p>
            <p className="text-lg font-semibold">Virtual purchasing card</p>
          </div>
          <CreditCard className="h-8 w-8 opacity-90" />
        </div>
        <p className="mt-8 font-mono text-xl tracking-widest">{card.maskedPan}</p>
        <div className="mt-6 flex justify-between text-sm">
          <div>
            <p className="text-white/70">Cardholder</p>
            <p className="font-medium">{card.cardholderName}</p>
          </div>
          <div className="text-right">
            <p className="text-white/70">Status</p>
            <p className="font-medium capitalize">{card.status.replaceAll("_", " ")}</p>
          </div>
        </div>
        <p className="mt-4 text-[10px] text-white/70">{card.providerLabel}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Stat label="Authorized limit" value={formatMoney(card.periodSpendLimitCents)} />
        <Stat label="Remaining" value={formatMoney(remaining)} />
        <Stat label="Assigned merchant" value={card.assignmentMerchantName ?? "—"} />
        <Stat label="Associated order" value={card.assignmentOrderId ?? "—"} />
        <Stat
          label="Authorization expires"
          value={
            card.authorizationExpiresAt
              ? new Date(card.authorizationExpiresAt).toLocaleString()
              : "—"
          }
        />
        <div className="rounded-xl border border-border bg-mh-surface p-3">
          <p className="text-xs text-muted-foreground">Earnings wallet (not spendable on card)</p>
          <p className="text-lg font-semibold text-mh-text">
            {formatMoney(earnings.availableBalanceCents)}
          </p>
        </div>
      </div>

      {activeAuth ? (
        <div className="rounded-xl border border-border bg-mh-surface p-4 text-sm">
          <p className="font-semibold">Active authorization</p>
          <p className="text-muted-foreground">
            {formatMoney(activeAuth.remainingAuthorizedCents)} remaining of{" "}
            {formatMoney(activeAuth.authorizedAmountCents)} · expires{" "}
            {new Date(activeAuth.expiresAt).toLocaleString()}
          </p>
        </div>
      ) : null}

      <section className="space-y-2">
        <p className="text-sm font-semibold text-mh-text">Recent purchases (demo)</p>
        {transactions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No purchases yet.</p>
        ) : (
          <ul className="divide-y divide-border rounded-xl border border-border bg-mh-surface">
            {transactions.map((tx) => (
              <li key={tx.id} className="flex items-center justify-between gap-2 p-3 text-sm">
                <div>
                  <p className="font-medium">{tx.merchantName}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(tx.createdAt).toLocaleString()} · {tx.demoLabel}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatMoney(tx.amountCents)}</p>
                  {tx.receiptId ? (
                    <Button
                      variant="link"
                      className="h-auto p-0 text-xs"
                      render={<Link href={`/workforce/card/receipt/${tx.receiptId}`} />}
                    >
                      View receipt
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-mh-surface p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-semibold text-mh-text">{value}</p>
    </div>
  );
}