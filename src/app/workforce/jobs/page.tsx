import { WorkforceJobsMarketplace } from "@/components/workforce/WorkforceJobsMarketplace";
import { Suspense } from "react";

export default function WorkforceJobsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading jobs…</p>}>
      <WorkforceJobsMarketplace />
    </Suspense>
  );
}