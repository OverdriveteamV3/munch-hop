"use client";

import { MetricCard } from "@/components/cards/MetricCard";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  defaultCalculatorInputs,
  runBusinessCalculator,
} from "@/lib/analytics/business-calculator";
import { downloadCsv } from "@/lib/analytics/csv-export";
import {
  computeFinancialResults,
  computePlatformExpenses,
  computePlatformRevenue,
  computeSettlementSplit,
} from "@/lib/analytics/financial-metrics";
import { computeInventoryAnalytics } from "@/lib/analytics/inventory-analytics";
import { computeZoneAnalytics } from "@/lib/analytics/neighborhood-analytics";
import { comparisonRange, rangeForPreset } from "@/lib/analytics/period-filter";
import type { AnalyticsPeriodPreset } from "@/types/financial-analytics";
import { formatMoney } from "@/lib/money";
import { merchants, products } from "@/services/demo";
import { useAdminStore } from "@/stores/use-admin-store";
import { useFinancialStore } from "@/stores/use-financial-store";
import { useInventoryStore } from "@/stores/use-inventory-store";
import { useOrdersStore } from "@/stores/use-orders-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import type { BusinessCalculatorInputs } from "@/types/financial-analytics";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  Calculator,
  DollarSign,
  MapPin,
  Package,
  TrendingUp,
} from "lucide-react";
import { useMemo, useState } from "react";

export function AdminFinancialAnalyticsDashboard() {
  const orders = useOrdersStore((s) => s.orders);
  const ledger = useFinancialStore((s) => s.ledger);
  const transactions = useFinancialStore((s) => s.transactions);
  const merchantProfiles = useAdminStore((s) => s.merchantProfiles);
  const platformSettings = useAdminStore((s) => s.platformSettings);
  const pendingSubmissions = useInventoryStore((s) => s.pendingSubmissions);
  const deliveryJobs = useWorkforceStore((s) => s.deliveryJobs);

  const [preset, setPreset] = useState<AnalyticsPeriodPreset>("30d");
  const [compare, setCompare] = useState(true);
  const [calc, setCalc] = useState<BusinessCalculatorInputs>(() => ({
    ...defaultCalculatorInputs(),
    serviceFeePercent: platformSettings.serviceFeePercent,
    merchantCommissionPercent: platformSettings.merchantCommissionPercent,
    deliveryFeeDollars: platformSettings.deliveryBaseFeeCents / 100,
    courierCompensationDollars: platformSettings.courierBasePayCents / 100,
    auditorExpenseDollars: platformSettings.auditBasePayCents / 100,
  }));

  const range = useMemo(() => rangeForPreset(preset), [preset]);
  const prior = useMemo(() => comparisonRange(range), [range]);

  const revenue = useMemo(
    () =>
      computePlatformRevenue({
        orders,
        range,
        commissionPercent: platformSettings.merchantCommissionPercent,
        activeMerchants: merchants.filter((m) => m.isOpen).length,
        merchantProfiles,
      }),
    [orders, range, platformSettings, merchantProfiles],
  );

  const priorRevenue = useMemo(
    () =>
      computePlatformRevenue({
        orders,
        range: prior,
        commissionPercent: platformSettings.merchantCommissionPercent,
        activeMerchants: merchants.filter((m) => m.isOpen).length,
        merchantProfiles,
      }),
    [orders, prior, platformSettings, merchantProfiles],
  );

  const expenses = useMemo(
    () =>
      computePlatformExpenses({
        orders,
        ledger,
        range,
        fixedOverheadCents: 125_000,
      }),
    [orders, ledger, range],
  );

  const orderCount = orders.filter(
    (o) =>
      new Date(o.createdAt) >= new Date(range.startIso) &&
      new Date(o.createdAt) <= new Date(range.endIso),
  ).length;

  const results = useMemo(
    () => computeFinancialResults(revenue, expenses, orderCount),
    [revenue, expenses, orderCount],
  );

  const settlement = useMemo(
    () =>
      computeSettlementSplit({
        orders,
        range,
        ledger,
        cardTransactions: transactions,
        merchantProfiles,
      }),
    [orders, range, ledger, transactions, merchantProfiles],
  );

  const zones = useMemo(
    () =>
      computeZoneAnalytics({
        orders,
        range,
        merchants,
        deliveryJobs,
        priorRange: prior,
      }),
    [orders, range, deliveryJobs, prior],
  );

  const inventory = useMemo(
    () =>
      computeInventoryAnalytics({
        products,
        pendingSubmissions,
        orders,
      }),
    [pendingSubmissions, orders],
  );

  const calculator = useMemo(() => runBusinessCalculator(calc), [calc]);

  const revDelta =
    priorRevenue.totalPlatformRevenueCents > 0
      ? (
          ((revenue.totalPlatformRevenueCents - priorRevenue.totalPlatformRevenueCents) /
            priorRevenue.totalPlatformRevenueCents) *
          100
        ).toFixed(1)
      : "—";

  function exportFinancialCsv() {
    downloadCsv("munch-hop-financial-analytics.csv", [
      {
        period: range.label,
        gmv_cents: revenue.grossMerchandiseVolumeCents,
        platform_revenue_cents: revenue.totalPlatformRevenueCents,
        expenses_cents: expenses.totalExpensesCents,
        operating_profit_cents: results.estimatedOperatingProfitCents,
        illustrative: "yes",
      },
      ...zones.map((z) => ({
        period: range.label,
        zone: z.zoneName,
        orders: z.orders,
        revenue_cents: z.revenueCents,
        contribution_cents: z.contributionCents,
        illustrative: "yes",
      })),
    ]);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionIntro
          title="Financial analytics & BI"
          description="Platform revenue, variable economics, and neighborhood performance (demo data)."
        />
        <div className="flex flex-wrap items-center gap-2">
          {(["7d", "30d", "90d"] as const).map((p) => (
            <Button
              key={p}
              type="button"
              size="sm"
              variant={preset === p ? "default" : "outline"}
              onClick={() => setPreset(p)}
            >
              {p}
            </Button>
          ))}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={compare}
              onChange={(e) => setCompare(e.target.checked)}
            />
            Compare prior period
          </label>
          <Button type="button" size="sm" variant="secondary" onClick={exportFinancialCsv}>
            Export CSV
          </Button>
        </div>
      </div>

      <Disclaimer />

      <section>
        <h2 className="mb-3 text-lg font-semibold">Revenue metrics</h2>
        <p className="mb-2 text-xs text-muted-foreground">
          GMS is merchandise pass-through — not platform revenue. Tips are pass-through to workers.
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Gross merchandise volume"
            value={formatMoney(revenue.grossMerchandiseVolumeCents)}
            hint="Pass-through"
            icon={DollarSign}
          />
          <MetricCard
            title="Delivery fee revenue"
            value={formatMoney(revenue.deliveryFeeRevenueCents)}
            icon={TrendingUp}
          />
          <MetricCard
            title="Service fee revenue"
            value={formatMoney(revenue.serviceFeeRevenueCents)}
            icon={TrendingUp}
          />
          <MetricCard
            title="Merchant commission"
            value={formatMoney(revenue.merchantCommissionRevenueCents)}
            icon={TrendingUp}
          />
          <MetricCard
            title="Subscriptions (illustrative)"
            value={formatMoney(revenue.merchantSubscriptionRevenueCents)}
            icon={DollarSign}
          />
          <MetricCard
            title="Featured placement (illustrative)"
            value={formatMoney(revenue.featuredPlacementRevenueCents)}
            icon={DollarSign}
          />
          <MetricCard
            title="Total platform revenue"
            value={formatMoney(revenue.totalPlatformRevenueCents)}
            hint={compare ? `vs prior ${revDelta}%` : range.label}
            icon={TrendingUp}
          />
          <MetricCard
            title="Tips (pass-through)"
            value={formatMoney(settlement.tipsPassThroughCents)}
            hint="Not platform revenue"
            icon={DollarSign}
          />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Expense metrics</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Courier compensation"
            value={formatMoney(expenses.courierCompensationCents)}
            icon={DollarSign}
          />
          <MetricCard
            title="Auditor compensation"
            value={formatMoney(expenses.auditorCompensationCents)}
            icon={DollarSign}
          />
          <MetricCard
            title="Payment processing"
            value={formatMoney(expenses.paymentProcessingCents)}
            icon={DollarSign}
          />
          <MetricCard
            title="Card issuing"
            value={formatMoney(expenses.cardIssuingCents)}
            icon={DollarSign}
          />
          <MetricCard
            title="Refund losses"
            value={formatMoney(expenses.refundLossesCents)}
            icon={DollarSign}
          />
          <MetricCard
            title="Promotional discounts"
            value={formatMoney(expenses.promotionalDiscountsCents)}
            icon={DollarSign}
          />
          <MetricCard
            title="Insurance allocation"
            value={formatMoney(expenses.insuranceAllocationCents)}
            icon={DollarSign}
          />
          <MetricCard
            title="Operating overhead"
            value={formatMoney(expenses.operatingOverheadCents)}
            icon={DollarSign}
          />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-4">
          <h3 className="font-semibold">Financial results</h3>
          <ul className="mt-2 space-y-1 text-sm">
            <Row label="Revenue per order" cents={results.revenuePerOrderCents} />
            <Row label="Variable cost per order" cents={results.variableCostPerOrderCents} />
            <Row label="Contribution per order" cents={results.contributionPerOrderCents} />
            <Row label="Total contribution" cents={results.totalContributionCents} />
            <Row label="Operating expenses" cents={results.operatingExpensesCents} />
            <Row
              label="Est. operating profit"
              cents={results.estimatedOperatingProfitCents}
              strong
            />
          </ul>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <h3 className="font-semibold">Merchant settlement treatment</h3>
          <ul className="mt-2 space-y-1 text-sm">
            <Row label="Merchandise pass-through" cents={settlement.merchandisePassThroughCents} />
            <Row label="Assisted card purchases" cents={settlement.assistedPurchasesCents} />
            <Row label="Direct marketplace settlements" cents={settlement.directSettlementsCents} />
          </ul>
        </div>
      </section>

      <section className="rounded-xl border bg-card p-4">
        <div className="mb-3 flex items-center gap-2">
          <Calculator className="size-5" />
          <h3 className="text-lg font-semibold">Interactive business calculator</h3>
        </div>
        <p className="mb-4 text-xs text-amber-800">
          Illustrative projections only — not a forecast or labor-law compliance model.
        </p>
        <div className="grid gap-3 md:grid-cols-3">
          <CalcField
            label="Avg basket ($)"
            value={calc.averageBasketDollars}
            onChange={(v) => setCalc({ ...calc, averageBasketDollars: v })}
          />
          <CalcField
            label="Daily orders"
            value={calc.dailyOrderVolume}
            onChange={(v) => setCalc({ ...calc, dailyOrderVolume: v })}
          />
          <CalcField
            label="Delivery fee ($)"
            value={calc.deliveryFeeDollars}
            onChange={(v) => setCalc({ ...calc, deliveryFeeDollars: v })}
          />
          <CalcField
            label="Service fee %"
            value={calc.serviceFeePercent}
            onChange={(v) => setCalc({ ...calc, serviceFeePercent: v })}
          />
          <CalcField
            label="Commission %"
            value={calc.merchantCommissionPercent}
            onChange={(v) => setCalc({ ...calc, merchantCommissionPercent: v })}
          />
          <CalcField
            label="Commission-eligible %"
            value={calc.commissionEligibleOrderPercent}
            onChange={(v) => setCalc({ ...calc, commissionEligibleOrderPercent: v })}
          />
          <CalcField
            label="Courier $/order"
            value={calc.courierCompensationDollars}
            onChange={(v) => setCalc({ ...calc, courierCompensationDollars: v })}
          />
          <CalcField
            label="Auditor $/mo"
            value={calc.auditorExpenseDollars}
            onChange={(v) => setCalc({ ...calc, auditorExpenseDollars: v })}
          />
          <CalcField
            label="Processing %"
            value={calc.paymentProcessingPercent}
            onChange={(v) => setCalc({ ...calc, paymentProcessingPercent: v })}
          />
          <CalcField
            label="Card issuing $/order"
            value={calc.cardIssuingPerOrderDollars}
            onChange={(v) => setCalc({ ...calc, cardIssuingPerOrderDollars: v })}
          />
          <CalcField
            label="Refund allowance %"
            value={calc.refundAllowancePercent}
            onChange={(v) => setCalc({ ...calc, refundAllowancePercent: v })}
          />
          <CalcField
            label="Fixed ops $/mo"
            value={calc.fixedOperatingCostsDollars}
            onChange={(v) => setCalc({ ...calc, fixedOperatingCostsDollars: v })}
          />
        </div>
        <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <p>
            Daily GMV: <strong>${calculator.dailyMerchandiseVolumeDollars.toFixed(0)}</strong>
          </p>
          <p>
            Monthly GMV:{" "}
            <strong>${calculator.monthlyMerchandiseVolumeDollars.toFixed(0)}</strong>
          </p>
          <p>
            Monthly platform revenue:{" "}
            <strong>${calculator.monthlyPlatformRevenueDollars.toFixed(0)}</strong>
          </p>
          <p>
            Contribution margin:{" "}
            <strong>{calculator.contributionMarginPercent.toFixed(1)}%</strong>
          </p>
          <p>
            Monthly operating profit (est.):{" "}
            <strong>${calculator.monthlyOperatingProfitDollars.toFixed(0)}</strong>
          </p>
          <p>
            Break-even orders/day:{" "}
            <strong>{calculator.breakEvenOrdersPerDay.toFixed(1)}</strong>
          </p>
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-center gap-2">
          <MapPin className="size-5" />
          <h3 className="text-lg font-semibold">Neighborhood analytics</h3>
        </div>
        <div className="h-52 rounded-xl border bg-card p-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={zones}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="zoneName" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="orders" fill="hsl(var(--primary))" name="Orders" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-3 overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[48rem] text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="p-2">Zone</th>
                <th className="p-2">Orders</th>
                <th className="p-2">Platform rev.</th>
                <th className="p-2">Contribution</th>
                <th className="p-2">Merchants</th>
                <th className="p-2">Customers</th>
                <th className="p-2">Utilization</th>
                <th className="p-2">Avg delivery</th>
                <th className="p-2">Repeat %</th>
              </tr>
            </thead>
            <tbody>
              {zones.map((z) => (
                <tr key={z.zoneId} className="border-t">
                  <td className="p-2 capitalize">{z.zoneName}</td>
                  <td className="p-2">{z.orders}</td>
                  <td className="p-2">{formatMoney(z.revenueCents)}</td>
                  <td className="p-2">{formatMoney(z.contributionCents)}</td>
                  <td className="p-2">{z.merchantDensity}</td>
                  <td className="p-2">{z.customerDensity}</td>
                  <td className="p-2">{z.workerUtilizationPercent}%</td>
                  <td className="p-2">{z.avgDeliveryMinutes} min</td>
                  <td className="p-2">{z.repeatPurchaseRatePercent}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-center gap-2">
          <Package className="size-5" />
          <h3 className="text-lg font-semibold">Inventory analytics</h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            title="Product availability"
            value={`${inventory.productAvailabilityPercent}%`}
            icon={Package}
          />
          <MetricCard
            title="Audits / week"
            value={String(inventory.auditFrequencyPerWeek)}
            hint={`Expense ${formatMoney(inventory.auditExpenseCents)}`}
            icon={Package}
          />
          <MetricCard
            title="Out-of-stock rate"
            value={`${inventory.outOfStockFrequencyPercent}%`}
            icon={Package}
          />
          <MetricCard
            title="Price discrepancies"
            value={String(inventory.priceDiscrepancyCount)}
            icon={Package}
          />
        </div>
        <p className="mt-3 text-sm font-medium">Most purchased</p>
        <ul className="text-sm text-muted-foreground">
          {inventory.topPurchased.map((p) => (
            <li key={p.name}>
              {p.name} · {p.quantity} units
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Disclaimer() {
  return (
    <div className="flex gap-2 rounded-xl border border-sky-200 bg-sky-50/80 p-3 text-sm text-sky-950">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" />
      <p>
        All projections and subscription/featured revenue figures are{" "}
        <strong>illustrative demo analytics</strong>. Courier and auditor compensation settings are
        operational assumptions only — they are <strong>not</strong> evidence of compliance with
        local wage or labor regulations.
      </p>
    </div>
  );
}

function Row({
  label,
  cents,
  strong,
}: {
  label: string;
  cents: number;
  strong?: boolean;
}) {
  return (
    <li className={strong ? "font-semibold" : undefined}>
      {label}: {formatMoney(cents)}
    </li>
  );
}

function CalcField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      <Input
        inputMode="decimal"
        value={String(value)}
        onChange={(e) => onChange(Number.parseFloat(e.target.value) || 0)}
        className="h-9"
      />
    </div>
  );
}