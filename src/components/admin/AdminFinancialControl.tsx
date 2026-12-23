"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { DataTable } from "@/components/shared/DataTable";
import { MetricCard } from "@/components/cards/MetricCard";
import { formatMoney } from "@/lib/money";
import { useFinancialStore } from "@/stores/use-financial-store";
import { useOrdersStore } from "@/stores/use-orders-store";
import { useMemo } from "react";
import { DollarSign, Wallet } from "lucide-react";

export function AdminFinancialControl() {
  const ledger = useFinancialStore((s) => s.ledger);
  const transactions = useFinancialStore((s) => s.transactions);
  const authorizations = useFinancialStore((s) => s.authorizations);
  const holds = useFinancialStore((s) => s.holds);
  const orders = useOrdersStore((s) => s.orders);

  const summary = useMemo(() => {
    const customerPayments = orders.reduce((s, o) => s + o.pricing.totalCents, 0);
    const merchantPurchases = transactions.reduce((s, t) => s + t.amountCents, 0);
    let platformFees = 0;
    let workerPay = 0;
    for (const j of ledger) {
      for (const line of j.lines) {
        if (line.account === "revenue:platform_fees") platformFees += line.creditCents;
        if (line.account === "expense:courier_pay") workerPay += line.debitCents;
        if (line.account === "expense:auditor_pay") workerPay += line.debitCents;
      }
    }
    if (platformFees === 0) platformFees = Math.round(customerPayments * 0.08);
    const tips = orders.reduce((s, o) => s + o.pricing.tipCents, 0);
    return { customerPayments, merchantPurchases, platformFees, workerPay, tips };
  }, [ledger, transactions, orders]);

  return (
    <div className="space-y-6">
      <SectionIntro
        title="Financial control"
        description="Payments, fees, compensation, ledger, and reconciliation (demo)."
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Customer payments"
          value={formatMoney(summary.customerPayments)}
          icon={DollarSign}
        />
        <MetricCard
          title="Merchant purchases"
          value={formatMoney(summary.merchantPurchases)}
          icon={Wallet}
        />
        <MetricCard
          title="Platform fees"
          value={formatMoney(summary.platformFees)}
          icon={DollarSign}
        />
        <MetricCard
          title="Worker compensation"
          value={formatMoney(summary.workerPay)}
          icon={Wallet}
        />
      </div>
      <p className="text-sm text-muted-foreground">
        Tips captured: {formatMoney(summary.tips)} · Holds: {holds.length} · Active auths:{" "}
        {authorizations.filter((a) => a.status === "authorized").length}
      </p>
      <section>
        <h2 className="mb-2 font-semibold">Ledger entries</h2>
        <DataTable
          data={ledger.slice(0, 20)}
          columns={[
            { key: "id", header: "Entry", cell: (e) => e.id },
            { key: "desc", header: "Description", cell: (e) => e.description },
            { key: "ref", header: "Reference", cell: (e) => e.referenceId },
            { key: "at", header: "Posted", cell: (e) => e.postedAt },
          ]}
          emptyMessage="No ledger posts yet — complete checkout or card purchases in demo apps."
        />
      </section>
    </div>
  );
}