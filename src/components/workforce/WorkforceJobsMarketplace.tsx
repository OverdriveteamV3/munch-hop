"use client";

import { AuditJobCard } from "@/components/workforce/audit/AuditJobCard";
import { DeliveryJobCard } from "@/components/workforce/DeliveryJobCard";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { ToastNotification } from "@/components/shared/ToastNotification";
import { cn } from "@/lib/utils";
import { useDemoSessionStore } from "@/stores/use-demo-session-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

type Tab = "deliveries" | "audits";

export function WorkforceJobsMarketplace() {
  const params = useSearchParams();
  const user = useDemoSessionStore((s) => s.currentUser());
  const role = useDemoSessionStore((s) => s.demoRole);
  const online = useWorkforceStore((s) => s.online);
  const deliveryJobs = useWorkforceStore((s) => s.deliveryJobs);
  const auditJobs = useWorkforceStore((s) => s.auditJobs);
  const acceptDeliveryJob = useWorkforceStore((s) => s.acceptDeliveryJob);
  const acceptAuditJob = useWorkforceStore((s) => s.acceptAuditJob);
  const syncJobsFromOrders = useWorkforceStore((s) => s.syncJobsFromOrders);
  const onboarding = useWorkforceStore((s) => s.getOnboarding(user.id));

  const initialTab = params.get("tab") === "audits" ? "audits" : "deliveries";
  const [tab, setTab] = useState<Tab>(initialTab);

  useEffect(() => {
    syncJobsFromOrders();
  }, [syncJobsFromOrders]);

  const showDeliveries =
    role === "courier" ||
    role === "admin" ||
    onboarding.jobCategories.includes("delivery");
  const showAudits =
    role === "auditor" ||
    role === "admin" ||
    onboarding.jobCategories.includes("audit");

  const openDeliveries = deliveryJobs.filter((j) => j.status === "available");
  const openAudits = auditJobs.filter(
    (j) => j.status === "available" || (j.status === "scheduled" && !j.assignedWorkerId),
  );

  return (
    <div className="space-y-6">
      <SectionIntro
        title="Job marketplace"
        description={
          online
            ? "Browse open deliveries and inventory audits in your neighborhoods."
            : "You are offline — go online from Home to accept new jobs."
        }
      />
      <div className="flex gap-2 rounded-xl border border-border bg-muted/40 p-1">
        {showDeliveries ? (
          <button
            type="button"
            onClick={() => setTab("deliveries")}
            className={cn(
              "min-h-[44px] flex-1 rounded-lg px-3 text-sm font-medium",
              tab === "deliveries"
                ? "bg-mh-surface shadow-sm"
                : "text-muted-foreground",
            )}
          >
            Deliveries
          </button>
        ) : null}
        {showAudits ? (
          <button
            type="button"
            onClick={() => setTab("audits")}
            className={cn(
              "min-h-[44px] flex-1 rounded-lg px-3 text-sm font-medium",
              tab === "audits"
                ? "bg-mh-surface shadow-sm"
                : "text-muted-foreground",
            )}
          >
            Inventory audits
          </button>
        ) : null}
      </div>

      {tab === "deliveries" && showDeliveries ? (
        <div className="grid gap-4 md:grid-cols-2">
          {openDeliveries.length === 0 ? (
            <p className="text-sm text-muted-foreground">No delivery jobs available.</p>
          ) : (
            openDeliveries.map((job) => (
              <DeliveryJobCard
                key={job.id}
                job={job}
                workerId={user.id}
                onAccept={acceptDeliveryJob}
                showAccept={online}
              />
            ))
          )}
        </div>
      ) : null}

      {tab === "audits" && showAudits ? (
        <div className="grid gap-4 md:grid-cols-2">
          {openAudits.length === 0 ? (
            <p className="text-sm text-muted-foreground">No audit jobs available.</p>
          ) : (
            openAudits.map((job) => (
              <AuditJobCard
                key={job.id}
                job={job}
                workerId={user.id}
                onAccept={(id, wid) => {
                  const result = acceptAuditJob(id, wid);
                  if (result.ok) {
                    ToastNotification.success("Audit accepted", job.merchantName);
                  } else {
                    ToastNotification.error(
                      "Could not accept",
                      result.reason === "taken"
                        ? "Another auditor took this job."
                        : "Check onboarding or online status.",
                    );
                  }
                  return result;
                }}
                showAccept={online}
              />
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}