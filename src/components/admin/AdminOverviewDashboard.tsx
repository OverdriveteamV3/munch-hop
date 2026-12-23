"use client";

import { AdminActivityFeed } from "@/components/admin/AdminActivityFeed";
import { MetricCard } from "@/components/cards/MetricCard";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  avgDeliveryTimeSeries,
  computeAdminKpis,
  merchantPerformanceSeries,
  neighborhoodPerformanceSeries,
  ordersOverTimeSeries,
  revenueOverTimeSeries,
  workforceUtilizationSeries,
} from "@/lib/admin/metrics";
import { formatMoney } from "@/lib/money";
import { useFinancialStore } from "@/stores/use-financial-store";
import { useOrdersStore } from "@/stores/use-orders-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import { merchants } from "@/services/demo";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  DollarSign,
  Percent,
  Package,
  Store,
  Truck,
  ClipboardCheck,
  RotateCcw,
} from "lucide-react";
import { useMemo } from "react";

export function AdminOverviewDashboard() {
  const orders = useOrdersStore((s) => s.orders);
  const ledger = useFinancialStore((s) => s.ledger);
  const deliveryJobs = useWorkforceStore((s) => s.deliveryJobs);
  const auditJobs = useWorkforceStore((s) => s.auditJobs);
  const online = useWorkforceStore((s) => s.online);

  const kpis = useMemo(
    () =>
      computeAdminKpis({
        orders,
        ledger,
        deliveryJobs,
        auditJobs,
        workforceOnline: online,
        openMerchants: merchants.filter((m) => m.isOpen).length,
      }),
    [orders, ledger, deliveryJobs, auditJobs, online],
  );

  const charts = useMemo(
    () => ({
      orders: ordersOverTimeSeries(orders),
      revenue: revenueOverTimeSeries(orders),
      merchants: merchantPerformanceSeries(orders),
      neighborhoods: neighborhoodPerformanceSeries(),
      deliveryTime: avgDeliveryTimeSeries(),
      utilization: workforceUtilizationSeries(deliveryJobs),
    }),
    [orders, deliveryJobs],
  );

  return (
    <div className="space-y-6">
      <SectionIntro
        title="Platform overview"
        description="GMV, margin, workforce utilization, and neighborhood health (demo aggregates)."
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard title="GMV" value={formatMoney(kpis.gmvCents)} icon={DollarSign} />
        <MetricCard
          title="Platform revenue"
          value={formatMoney(kpis.platformRevenueCents)}
          icon={DollarSign}
        />
        <MetricCard
          title="Est. contribution margin"
          value={formatMoney(kpis.contributionMarginCents)}
          icon={Percent}
        />
        <MetricCard title="Active orders" value={String(kpis.activeOrders)} icon={Package} />
        <MetricCard
          title="Completed orders"
          value={String(kpis.completedOrders)}
          icon={Package}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard title="Active merchants" value={String(kpis.activeMerchants)} icon={Store} />
        <MetricCard title="Online couriers" value={String(kpis.onlineCouriers)} icon={Truck} />
        <MetricCard title="Online auditors" value={String(kpis.onlineAuditors)} icon={Truck} />
        <MetricCard title="Pending audits" value={String(kpis.pendingAudits)} icon={ClipboardCheck} />
        <MetricCard
          title="Refund rate"
          value={`${kpis.refundRatePercent}%`}
          icon={RotateCcw}
        />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <ChartCard title="Orders over time">
          <LineChart data={charts.orders}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="day" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Line type="monotone" dataKey="orders" stroke="hsl(var(--primary))" strokeWidth={2} />
          </LineChart>
        </ChartCard>
        <ChartCard title="Revenue over time ($)">
          <BarChart data={charts.revenue}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="day" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartCard>
        <ChartCard title="Merchant performance (GMV $)">
          <BarChart data={charts.merchants} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis type="number" tick={{ fontSize: 11 }} />
            <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 10 }} />
            <Tooltip />
            <Bar dataKey="gmv" fill="#16A34A" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ChartCard>
        <ChartCard title="Neighborhood performance">
          <BarChart data={charts.neighborhoods}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="zone" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="orders" fill="#0EA5E9" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartCard>
        <ChartCard title="Average delivery time (min)">
          <LineChart data={charts.deliveryTime}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="day" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Line type="monotone" dataKey="minutes" stroke="#F59E0B" strokeWidth={2} />
          </LineChart>
        </ChartCard>
        <ChartCard title="Workforce utilization %">
          <LineChart data={charts.utilization}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="day" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Line type="monotone" dataKey="utilization" stroke="#8B5CF6" strokeWidth={2} />
          </LineChart>
        </ChartCard>
      </div>
      <AdminActivityFeed limit={6} />
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactElement;
}) {
  return (
    <Card className="rounded-xl shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}