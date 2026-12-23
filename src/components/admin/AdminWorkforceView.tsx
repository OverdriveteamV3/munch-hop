"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { demoUsers } from "@/services/demo";
import { useAdminStore } from "@/stores/use-admin-store";
import { useFinancialStore } from "@/stores/use-financial-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import { useMemo, useState } from "react";

export function AdminWorkforceView() {
  const workerProfiles = useAdminStore((s) => s.workerProfiles);
  const setSuspended = useAdminStore((s) => s.setWorkerSuspended);
  const deliveryJobs = useWorkforceStore((s) => s.deliveryJobs);
  const auditJobs = useWorkforceStore((s) => s.auditJobs);
  const onboardingByUser = useWorkforceStore((s) => s.onboardingByUser);
  const getOnboarding = useWorkforceStore((s) => s.getOnboarding);
  const earnings = useWorkforceStore((s) => s.earnings);
  const cards = useFinancialStore((s) => s.cards);
  const [roleFilter, setRoleFilter] = useState<"all" | "courier" | "auditor">("all");

  const workers = useMemo(() => {
    return demoUsers
      .filter((u) => u.role === "courier" || u.role === "auditor")
      .filter((u) => roleFilter === "all" || u.role === roleFilter)
      .map((u) => {
        const onboarding =
          onboardingByUser[u.id] ?? getOnboarding(u.id);
        const activeDelivery = deliveryJobs.find(
          (j) => j.assignedWorkerId === u.id && j.status !== "delivered",
        );
        const activeAudit = auditJobs.find(
          (j) => j.assignedWorkerId === u.id && j.status === "in_progress",
        );
        const card = Object.values(cards).find((c) => c.workerId === u.id);
        const profile = workerProfiles[u.id];
        const completedDeliveries = deliveryJobs.filter(
          (j) => j.assignedWorkerId === u.id && j.status === "delivered",
        ).length;
        return {
          id: u.id,
          name: `${u.firstName} ${u.lastName}`,
          role: u.role,
          approval: onboarding.approvalStatus,
          verified: profile?.verificationPlaceholder ? "Demo verified" : "Pending",
          assignment: activeDelivery?.orderId ?? activeAudit?.id ?? "—",
          completed: completedDeliveries,
          cardStatus: card?.status ?? "n/a",
          suspended: profile?.suspended ?? false,
        };
      });
  }, [
    roleFilter,
    workerProfiles,
    deliveryJobs,
    auditJobs,
    onboardingByUser,
    getOnboarding,
    cards,
  ]);

  return (
    <div className="space-y-4">
      <SectionIntro title="Workforce" description="Couriers, auditors, assignments, and cards." />
      <div className="flex flex-wrap gap-2">
        {(["all", "courier", "auditor"] as const).map((r) => (
          <Button
            key={r}
            type="button"
            size="sm"
            variant={roleFilter === r ? "default" : "outline"}
            onClick={() => setRoleFilter(r)}
          >
            {r === "all" ? "All" : r}
          </Button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        Pool earnings (demo): {formatMoney(earnings.weekCents)} this week
      </p>
      <DataTable
        data={workers}
        columns={[
          { key: "name", header: "Worker", cell: (r) => r.name },
          { key: "role", header: "Role", cell: (r) => r.role },
          { key: "approval", header: "Approval", cell: (r) => r.approval },
          { key: "verified", header: "Verification", cell: (r) => r.verified },
          { key: "assign", header: "Current job", cell: (r) => r.assignment },
          { key: "done", header: "Completed", cell: (r) => r.completed },
          { key: "card", header: "Card", cell: (r) => r.cardStatus },
          {
            key: "actions",
            header: "",
            cell: (r) => (
              <Button
                type="button"
                size="sm"
                variant={r.suspended ? "secondary" : "destructive"}
                onClick={() => setSuspended(r.id, !r.suspended)}
              >
                {r.suspended ? "Unsuspend" : "Suspend"}
              </Button>
            ),
          },
        ]}
      />
    </div>
  );
}