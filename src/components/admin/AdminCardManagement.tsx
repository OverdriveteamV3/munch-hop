"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { useFinancialStore } from "@/stores/use-financial-store";
import { useAdminStore } from "@/stores/use-admin-store";
import { DataTable } from "@/components/shared/DataTable";

export function AdminCardManagement() {
  const cards = useFinancialStore((s) => Object.values(s.cards));
  const authorizations = useFinancialStore((s) => s.authorizations);
  const transactions = useFinancialStore((s) => s.transactions);
  const declined = useFinancialStore((s) => s.declinedAttempts);
  const receipts = useFinancialStore((s) => s.receipts);
  const ledger = useFinancialStore((s) => s.ledger);
  const freezeCard = useFinancialStore((s) => s.freezeCard);
  const logActivity = useAdminStore((s) => s.logActivity);

  return (
    <div className="space-y-8">
      <SectionIntro
        title="Purchasing cards"
        description="Demo card program — future Stripe Issuing integration via server-side adapter."
      />

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-mh-text">Cardholders</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {cards.map((card) => (
            <div
              key={card.id}
              className="rounded-xl border border-border bg-mh-surface p-4 text-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{card.cardholderName}</p>
                  <p className="font-mono text-xs text-muted-foreground">{card.maskedPan}</p>
                </div>
                <StatusBadge status={card.status} />
              </div>
              <p className="mt-2">
                Limit {formatMoney(card.periodSpendLimitCents)} · spent{" "}
                {formatMoney(card.periodSpentCents)}
              </p>
              {card.assignmentMerchantName ? (
                <p className="text-xs text-muted-foreground">
                  Assignment: {card.assignmentMerchantName} / {card.assignmentOrderId}
                </p>
              ) : null}
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="mt-2 rounded-xl"
                disabled={card.status === "frozen"}
                onClick={() => {
                  freezeCard(card.id);
                  logActivity("card.freeze", "card", card.id, card.cardholderName);
                }}
              >
                Freeze card
              </Button>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-mh-text">Active authorizations</h2>
        <DataTable
          data={authorizations.slice(0, 10)}
          columns={[
            {
              key: "merchant",
              header: "Merchant",
              cell: (row) => row.merchantName,
            },
            {
              key: "amt",
              header: "Authorized",
              cell: (row) => formatMoney(row.authorizedAmountCents),
            },
            {
              key: "rem",
              header: "Remaining",
              cell: (row) => formatMoney(row.remainingAuthorizedCents),
            },
            {
              key: "st",
              header: "Status",
              cell: (row) => <StatusBadge status={row.status} />,
            },
          ]}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-mh-text">Transactions</h2>
        <DataTable
          data={transactions.slice(0, 10)}
          columns={[
            {
              key: "m",
              header: "Merchant",
              cell: (row) => row.merchantName,
            },
            {
              key: "a",
              header: "Amount",
              cell: (row) => formatMoney(row.amountCents),
            },
            {
              key: "d",
              header: "When",
              cell: (row) => new Date(row.createdAt).toLocaleString(),
            },
          ]}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-mh-text">Declined purchases</h2>
        {declined.length === 0 ? (
          <p className="text-sm text-muted-foreground">No declines recorded.</p>
        ) : (
          <ul className="text-sm text-muted-foreground">
            {declined.slice(0, 8).map((d) => (
              <li key={d.id}>
                {new Date(d.at).toLocaleString()} — {d.reason}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-mh-text">Receipt reconciliation</h2>
        {receipts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No receipts uploaded.</p>
        ) : (
          receipts.slice(0, 5).map((r) => (
            <div key={r.id} className="rounded-lg border border-border p-3 text-sm">
              {r.merchantName} — {formatMoney(r.amountCents)} —{" "}
              <StatusBadge status={r.verificationStatus} />
            </div>
          ))
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-mh-text">Posted ledger (demo, balanced)</h2>
        {ledger.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No posted journals yet — customer checkout and purchase reconcile create entries.
          </p>
        ) : (
          ledger.slice(0, 5).map((j) => (
            <div key={j.id} className="rounded-lg border border-border p-3 text-xs">
              <p className="font-medium">{j.description}</p>
              <pre className="mt-1 overflow-x-auto text-muted-foreground">
                {j.lines
                  .map(
                    (l) =>
                      `${l.account} D:${l.debitCents} C:${l.creditCents}`,
                  )
                  .join("\n")}
              </pre>
            </div>
          ))
        )}
      </section>
    </div>
  );
}