"use client";

import { DeliveryJobCard } from "@/components/workforce/DeliveryJobCard";
import { MetricCard } from "@/components/cards/MetricCard";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { MapContainer } from "@/components/shared/MapContainer";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { useDemoSessionStore } from "@/stores/use-demo-session-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import { Bell, Briefcase, Circle, Wallet } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

export function WorkforceHome() {
  const user = useDemoSessionStore((s) => s.currentUser());
  const online = useWorkforceStore((s) => s.online);
  const setOnline = useWorkforceStore((s) => s.setOnline);
  const earnings = useWorkforceStore((s) => s.earnings);
  const deliveryJobs = useWorkforceStore((s) => s.deliveryJobs);
  const auditJobs = useWorkforceStore((s) => s.auditJobs);
  const notifications = useWorkforceStore((s) => s.notifications);
  const completedJobCount = useWorkforceStore((s) => s.completedJobCount);
  const syncJobsFromOrders = useWorkforceStore((s) => s.syncJobsFromOrders);
  const acceptDeliveryJob = useWorkforceStore((s) => s.acceptDeliveryJob);
  const activeDelivery = useWorkforceStore((s) => s.activeDeliveryForWorker(user.id));
  const activeAudit = useWorkforceStore((s) => s.activeAuditForWorker(user.id));
  const onboarding = useWorkforceStore((s) => s.getOnboarding(user.id));

  useEffect(() => {
    syncJobsFromOrders();
  }, [syncJobsFromOrders]);

  const availableDeliveries = deliveryJobs.filter((j) => j.status === "available");
  const availableAudits = auditJobs.filter(
    (j) => j.status === "available" || j.status === "scheduled",
  );
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <SectionIntro
          title="Workforce home"
          description={`Hello, ${user.firstName} · ${onboarding.approvalStatus.replaceAll("_", " ")}`}
        />
        <button
          type="button"
          onClick={() => setOnline(!online)}
          className={cn(
            "inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
            online
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-border bg-muted text-muted-foreground",
          )}
        >
          <Circle className={cn("h-2.5 w-2.5 fill-current", online && "text-emerald-600")} />
          {online ? "Online" : "Offline"}
        </button>
      </div>

      {onboarding.approvalStatus !== "approved" ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-sm">
          <p className="font-medium text-amber-900">Complete onboarding to accept jobs</p>
          <Button
            className="mt-2 rounded-xl"
            size="sm"
            render={<Link href="/workforce/onboarding" />}
          >
            Continue onboarding
          </Button>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Today's earnings"
          value={formatMoney(earnings.todayCents)}
          icon={Wallet}
        />
        <MetricCard
          title="This week"
          value={formatMoney(earnings.weekCents)}
          icon={Wallet}
        />
        <MetricCard
          title="Completed jobs"
          value={String(completedJobCount)}
          icon={Briefcase}
        />
        <MetricCard
          title="Notifications"
          value={String(unread)}
          hint="Unread"
          icon={Bell}
        />
      </div>

      {activeDelivery ? (
        <div className="rounded-xl border border-mh-primary/30 bg-mh-primary/5 p-4">
          <p className="text-sm font-semibold text-mh-text">Active delivery</p>
          <p className="text-sm text-muted-foreground">{activeDelivery.merchantName}</p>
          <Button
            className="mt-2 rounded-xl bg-mh-primary hover:bg-mh-primary-hover"
            render={<Link href={`/workforce/delivery/${activeDelivery.id}`} />}
          >
            Continue delivery
          </Button>
        </div>
      ) : null}

      {activeAudit ? (
        <div className="rounded-xl border border-border bg-mh-surface p-4">
          <p className="text-sm font-semibold text-mh-text">Active audit</p>
          <p className="text-sm text-muted-foreground">{activeAudit.merchantName}</p>
          <Button
            className="mt-2 rounded-xl"
            render={<Link href={`/workforce/audit/${activeAudit.id}`} />}
          >
            Continue audit
          </Button>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-mh-text">Available deliveries</h2>
            <Link href="/workforce/jobs" className="text-xs font-medium text-mh-primary">
              See all
            </Link>
          </div>
          {availableDeliveries.length === 0 ? (
            <p className="text-sm text-muted-foreground">No open deliveries right now.</p>
          ) : (
            <DeliveryJobCard
              job={availableDeliveries[0]}
              workerId={user.id}
              onAccept={acceptDeliveryJob}
              showAccept={online}
            />
          )}
        </section>
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-mh-text">Inventory audits</h2>
            <Link href="/workforce/audits" className="text-xs font-medium text-mh-primary">
              Auditor dashboard
            </Link>
          </div>
          {availableAudits.length === 0 ? (
            <p className="text-sm text-muted-foreground">No audits scheduled.</p>
          ) : (
            <div className="rounded-xl border border-border bg-mh-surface p-4 text-sm">
              <p className="font-semibold">{availableAudits[0].merchantName}</p>
              <p className="text-muted-foreground">
                {availableAudits[0].itemsToVerify} SKUs ·{" "}
                {formatMoney(availableAudits[0].basePayCents)} pay
              </p>
            </div>
          )}
        </section>
      </div>

      <MapContainer title="Neighborhood activity (simulated)" className="min-h-[200px]" />

      <div className="rounded-xl border border-border bg-mh-surface p-4">
        <p className="text-sm font-semibold text-mh-text">Recent notifications</p>
        <ul className="mt-2 space-y-2">
          {notifications.slice(0, 3).map((n) => (
            <li key={n.id} className="text-sm">
              <p className="font-medium">{n.title}</p>
              <p className="text-xs text-muted-foreground">{n.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}