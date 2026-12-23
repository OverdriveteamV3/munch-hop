"use client";

import { JobCard } from "@/components/cards/JobCard";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { auditJobs, deliveryJobs } from "@/services/demo";
import { useDemoSessionStore } from "@/stores/use-demo-session-store";

export function WorkforceJobsClient() {
  const role = useDemoSessionStore((s) => s.demoRole);

  return (
    <div className="space-y-8">
      <SectionIntro
        title="Jobs"
        description="Use the demo role switcher to preview courier deliveries or auditor visits."
      />
      {(role === "courier" || role === "admin") && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-mh-text">Delivery jobs</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {deliveryJobs.map((job) => (
              <JobCard
                key={job.id}
                kind="delivery"
                job={job}
                href={`/workforce/delivery/${job.id}`}
              />
            ))}
          </div>
        </section>
      )}
      {(role === "auditor" || role === "admin") && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-mh-text">Audit jobs</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {auditJobs.map((job) => (
              <JobCard
                key={job.id}
                kind="audit"
                job={job}
                href={`/workforce/audit/${job.id}`}
              />
            ))}
          </div>
        </section>
      )}
      {role !== "courier" && role !== "auditor" && role !== "admin" ? (
        <p className="text-sm text-muted-foreground">
          Switch demo role to Courier or Auditor to see job boards.
        </p>
      ) : null}
    </div>
  );
}