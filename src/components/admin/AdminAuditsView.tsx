"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { DataTable } from "@/components/shared/DataTable";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import { useInventoryStore } from "@/stores/use-inventory-store";
import { useAdminStore } from "@/stores/use-admin-store";

export function AdminAuditsView() {
  const auditJobs = useWorkforceStore((s) => s.auditJobs);
  const pending = useInventoryStore((s) => s.pendingSubmissions);
  const logActivity = useAdminStore((s) => s.logActivity);

  return (
    <div className="space-y-6">
      <SectionIntro title="Audits" description="Field jobs and submission pipeline." />
      <DataTable
        data={auditJobs.slice(0, 25)}
        columns={[
          { key: "id", header: "Job", cell: (j) => j.id },
          { key: "merchant", header: "Merchant", cell: (j) => j.merchantName },
          { key: "status", header: "Status", cell: (j) => j.status },
          { key: "items", header: "Items", cell: (j) => j.itemsToVerify },
          {
            key: "worker",
            header: "Worker",
            cell: (j) => j.assignedWorkerId ?? "—",
          },
        ]}
      />
      <section>
        <h2 className="mb-2 font-semibold">Pending admin review</h2>
        <DataTable
          data={pending}
          columns={[
            { key: "id", header: "Submission", cell: (s) => s.id },
            { key: "merchant", header: "Merchant", cell: (s) => s.merchantName },
            { key: "status", header: "Status", cell: (s) => s.status },
            {
              key: "items",
              header: "Verifications",
              cell: (s) => s.verifications.length,
            },
          ]}
          emptyMessage="No pending submissions"
        />
        <button
          type="button"
          className="mt-2 text-sm text-primary underline"
          onClick={() => logActivity("audits.refresh", "audits", "list")}
        >
          Log view refresh (demo)
        </button>
      </section>
    </div>
  );
}