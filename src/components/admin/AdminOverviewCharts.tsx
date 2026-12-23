"use client";

import { MetricCard } from "@/components/cards/MetricCard";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, Store, Truck, Users } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const orderTrend = [
  { day: "Mon", orders: 42 },
  { day: "Tue", orders: 51 },
  { day: "Wed", orders: 47 },
  { day: "Thu", orders: 58 },
  { day: "Fri", orders: 66 },
  { day: "Sat", orders: 72 },
  { day: "Sun", orders: 61 },
];

export function AdminOverviewCharts() {
  return (
    <div className="space-y-6">
      <SectionIntro
        title="Admin overview"
        description="Platform-wide dispatch and health metrics (demo data)."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Active orders" value="38" hint="Last hour" icon={Package} trend="+6.2%" />
        <MetricCard title="Couriers online" value="14" hint="West Village zone" icon={Truck} />
        <MetricCard title="Merchants open" value="27" hint="In zone" icon={Store} />
        <MetricCard title="Support queue" value="3" hint="Needs response" icon={Users} />
      </div>
      <Card className="rounded-xl border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Orders this week</CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={orderTrend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#E5E7EB" strokeDasharray="4 4" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#6B7280" />
              <YAxis tick={{ fontSize: 12 }} stroke="#6B7280" />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="orders"
                stroke="#16A34A"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}