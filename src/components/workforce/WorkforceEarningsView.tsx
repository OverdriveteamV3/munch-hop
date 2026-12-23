"use client";

import { MetricCard } from "@/components/cards/MetricCard";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { DataTable } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ToastNotification } from "@/components/shared/ToastNotification";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import { Banknote, TrendingUp, Wallet } from "lucide-react";

export function WorkforceEarningsView() {
  const earnings = useWorkforceStore((s) => s.earnings);
  const requestWithdrawal = useWorkforceStore((s) => s.requestWithdrawal);

  return (
    <div className="space-y-6">
      <SectionIntro
        title="Earnings wallet"
        description="Compensation you can withdraw (demo). Purchasing authorization funds on the Card tab cannot be withdrawn."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <MetricCard
          title="Available balance"
          value={formatMoney(earnings.availableBalanceCents)}
          icon={Wallet}
        />
        <MetricCard
          title="Pending"
          value={formatMoney(earnings.pendingCents)}
          icon={TrendingUp}
        />
        <MetricCard
          title="Today"
          value={formatMoney(earnings.todayCents)}
          icon={Banknote}
        />
        <MetricCard title="This week" value={formatMoney(earnings.weekCents)} icon={Wallet} />
        <MetricCard title="This month" value={formatMoney(earnings.monthCents)} icon={Wallet} />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-border bg-mh-surface p-4 text-sm">
          <p className="text-muted-foreground">Delivery income</p>
          <p className="text-lg font-semibold">{formatMoney(earnings.deliveryIncomeCents)}</p>
        </div>
        <div className="rounded-xl border border-border bg-mh-surface p-4 text-sm">
          <p className="text-muted-foreground">Audit income</p>
          <p className="text-lg font-semibold">{formatMoney(earnings.auditIncomeCents)}</p>
        </div>
        <div className="rounded-xl border border-border bg-mh-surface p-4 text-sm">
          <p className="text-muted-foreground">Tips</p>
          <p className="text-lg font-semibold">{formatMoney(earnings.tipsCents)}</p>
        </div>
      </div>
      <Button
        type="button"
        className="h-11 rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
        onClick={() => {
          const amount = Math.min(earnings.availableBalanceCents, 5000);
          if (requestWithdrawal(amount)) {
            ToastNotification.success(
              "Withdrawal requested (demo)",
              formatMoney(amount),
            );
          }
        }}
      >
        Request demo withdrawal
      </Button>
      <DataTable
        columns={[
          {
            key: "period",
            header: "Payout period",
            cell: (row) => (
              <span className="text-sm">
                {new Date(row.periodStart).toLocaleDateString()} –{" "}
                {new Date(row.periodEnd).toLocaleDateString()}
              </span>
            ),
          },
          {
            key: "amount",
            header: "Amount",
            cell: (row) => (
              <span className="font-medium">{formatMoney(row.amountCents)}</span>
            ),
          },
          {
            key: "status",
            header: "Status",
            cell: (row) => <StatusBadge status={row.status} />,
          },
        ]}
        data={earnings.payouts}
      />
    </div>
  );
}