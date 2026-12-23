"use client";

import { MetricCard } from "@/components/cards/MetricCard";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { Button } from "@/components/ui/button";
import { useMerchantId } from "@/hooks/use-merchant-id";
import {
  merchantTransactionRows,
  summarizeMerchantFinancials,
} from "@/lib/merchant/financials";
import { formatMoney } from "@/lib/money";
import { useFinancialStore } from "@/stores/use-financial-store";
import { useMerchantStore } from "@/stores/use-merchant-store";
import { useOrdersStore } from "@/stores/use-orders-store";
import { BarChart3, Download, Wallet } from "lucide-react";
import { useMemo } from "react";

export function MerchantFinancialsView() {
  const merchantId = useMerchantId();
  const onboarding = useMerchantStore((s) => s.getOnboarding(merchantId));
  const orders = useOrdersStore((s) => s.orders);
  const ledger = useFinancialStore((s) => s.ledger);
  const transactions = useFinancialStore((s) => s.transactions);

  const snapshot = useMemo(
    () =>
      summarizeMerchantFinancials({
        merchantId,
        orders,
        ledger,
        cardTransactions: transactions,
        merchantName: onboarding.businessName,
        operatingModel: onboarding.operatingModel,
      }),
    [merchantId, orders, ledger, transactions, onboarding],
  );

  const rows = useMemo(
    () => merchantTransactionRows(orders, merchantId),
    [orders, merchantId],
  );

  function downloadCsv() {
    const header = "date,reference,amount_cents,status,kind\n";
    const body = rows
      .map((r) => `${r.at},${r.id},${r.amountCents},${r.status},${r.kind}`)
      .join("\n");
    const blob = new Blob([header + body], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "merchant-settlement-demo.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const assisted = onboarding.operatingModel === "assisted_shopping";

  return (
    <div className="space-y-6">
      <SectionIntro
        title="Financials"
        description={
          assisted
            ? "Assisted model: in-store card purchases vs marketplace settlements."
            : "Direct integration: marketplace settlements and payouts."
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <MetricCard
          title="Gross merchandise sales"
          value={formatMoney(snapshot.grossMerchandiseCents)}
          icon={BarChart3}
        />
        <MetricCard
          title="Commission (demo 8%)"
          value={formatMoney(snapshot.commissionCents)}
          icon={Wallet}
        />
        <MetricCard title="Refunds" value={formatMoney(snapshot.refundsCents)} icon={Wallet} />
        <MetricCard
          title="Net settlement"
          value={formatMoney(snapshot.netSettlementCents)}
          icon={Wallet}
        />
        <MetricCard
          title="Pending payouts"
          value={formatMoney(snapshot.pendingPayoutCents)}
          icon={Wallet}
        />
        <MetricCard
          title="Completed payouts"
          value={formatMoney(snapshot.completedPayoutCents)}
          icon={Wallet}
        />
      </div>
      {assisted ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border bg-card p-4">
            <p className="text-sm text-muted-foreground">In-store card purchases (courier)</p>
            <p className="text-2xl font-semibold">
              {formatMoney(snapshot.inStoreCardPurchasesCents)}
            </p>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <p className="text-sm text-muted-foreground">Direct marketplace settlements</p>
            <p className="text-2xl font-semibold">
              {formatMoney(snapshot.marketplaceSettlementsCents)}
            </p>
          </div>
        </div>
      ) : null}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Transaction history</h2>
        <Button type="button" variant="outline" className="gap-2 min-h-11" onClick={downloadCsv}>
          <Download className="size-4" />
          Download demo CSV
        </Button>
      </div>
      <ul className="divide-y rounded-xl border text-sm">
        {rows.map((r) => (
          <li key={r.id} className="flex items-center justify-between px-4 py-3">
            <span>
              {r.label} · {r.status.replaceAll("_", " ")}
            </span>
            <span className="font-medium">{formatMoney(r.amountCents)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}