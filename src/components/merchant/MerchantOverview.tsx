"use client";

import { MetricCard } from "@/components/cards/MetricCard";
import { MerchantOrderBoard } from "@/components/merchant/MerchantOrderBoard";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { useMerchantId } from "@/hooks/use-merchant-id";
import { formatMoney } from "@/lib/money";
import { useInventoryStore } from "@/stores/use-inventory-store";
import { useMerchantStore } from "@/stores/use-merchant-store";
import { useOrdersStore } from "@/stores/use-orders-store";
import { isCancelledStatus, isCompletedStatus } from "@/lib/orders/transitions";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DollarSign, Package, ShoppingBag, Timer } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

const DEMO_TODAY_KEY = "2025-12-23";
import { Button } from "@/components/ui/button";

export function MerchantOverview() {
  const merchantId = useMerchantId();
  const onboarding = useMerchantStore((s) => s.getOnboarding(merchantId));
  const orders = useOrdersStore((s) => s.orders);
  const catalog = useMerchantStore((s) => s.getCatalog(merchantId));
  const getConfidence = useInventoryStore((s) => s.getProductConfidence);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const merchantOrders = useMemo(
    () => orders.filter((o) => o.merchantId === merchantId),
    [orders, merchantId],
  );

  const metrics = useMemo(() => {
    const todaySales = merchantOrders
      .filter((o) => o.createdAt.startsWith(DEMO_TODAY_KEY) && !isCancelledStatus(o.status))
      .reduce((s, o) => s + o.pricing.merchandiseSubtotalCents, 0);
    const delivered = merchantOrders.filter((o) => isCompletedStatus(o.status));
    const pending = merchantOrders.filter(
      (o) => !isCompletedStatus(o.status) && !isCancelledStatus(o.status),
    );
    const totalOrders = merchantOrders.length;
    const aov =
      delivered.length > 0
        ? Math.round(
            delivered.reduce((s, o) => s + o.pricing.totalCents, 0) / delivered.length,
          )
        : 0;
    const scores = catalog
      .filter((p) => !p.archived)
      .map((p) => getConfidence(p.id).score);
    const confidence =
      scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : 0;
    const topProducts = [...catalog]
      .filter((p) => !p.archived)
      .slice(0, 5);
    const chartData = Array.from({ length: 7 }).map((_, i) => {
      const base = new Date(`${DEMO_TODAY_KEY}T12:00:00Z`);
      base.setUTCDate(base.getUTCDate() - (6 - i));
      const key = base.toISOString().slice(0, 10);
      const label = base.toLocaleDateString(undefined, { weekday: "short", timeZone: "UTC" });
      const sales = merchantOrders
        .filter((o) => o.createdAt.startsWith(key) && !isCancelledStatus(o.status))
        .reduce((s, o) => s + o.pricing.merchandiseSubtotalCents, 0);
      return { label, sales: sales / 100 };
    });
    return {
      todaySales,
      totalOrders,
      aov,
      pending: pending.length,
      completed: delivered.length,
      confidence,
      topProducts,
      chartData,
      recent: [...merchantOrders]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 6),
    };
  }, [merchantOrders, catalog, getConfidence]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionIntro
          title={onboarding.businessName}
          description={`${onboarding.category} · ${onboarding.operatingModel.replaceAll("_", " ")} · ${onboarding.approvalStatus.replaceAll("_", " ")}`}
        />
        <Button variant="outline" className="min-h-11" render={<Link href="/merchant/orders" />}>
          Full order board
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Today's sales"
          value={formatMoney(metrics.todaySales)}
          icon={DollarSign}
        />
        <MetricCard title="Total orders" value={String(metrics.totalOrders)} icon={ShoppingBag} />
        <MetricCard title="Average order value" value={formatMoney(metrics.aov)} icon={Package} />
        <MetricCard title="Pending orders" value={String(metrics.pending)} icon={Timer} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 lg:col-span-2">
          <h2 className="mb-3 font-semibold">Sales activity</h2>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => [`$${Number(v).toFixed(2)}`, "Sales"]} />
                <Bar dataKey="sales" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-xl border bg-card p-4">
            <p className="text-sm text-muted-foreground">Inventory confidence</p>
            <p className="text-3xl font-semibold">{metrics.confidence}%</p>
            <p className="text-xs text-muted-foreground">Based on catalog + audit data</p>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <h3 className="mb-2 font-semibold">Top products</h3>
            <ul className="space-y-1 text-sm">
              {metrics.topProducts.map((p) => (
                <li key={p.id} className="flex justify-between gap-2">
                  <span className="truncate">{p.name}</span>
                  <span className="shrink-0 text-muted-foreground">${p.price.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div>
        <h2 className="mb-3 text-lg font-semibold">Live orders</h2>
        <MerchantOrderBoard
          orders={merchantOrders.filter((o) => !isCancelledStatus(o.status))}
          selectedId={selectedOrderId}
          onSelect={setSelectedOrderId}
        />
      </div>
      <div className="rounded-xl border bg-card p-4">
        <h3 className="mb-3 font-semibold">Recent transactions</h3>
        <ul className="divide-y text-sm">
          {metrics.recent.map((o) => (
            <li key={o.id} className="flex items-center justify-between py-2">
              <span>
                {o.id} · {o.delivery.contactName}
              </span>
              <span className="font-medium">{formatMoney(o.pricing.totalCents)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}