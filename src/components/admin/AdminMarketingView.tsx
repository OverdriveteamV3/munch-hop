"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { Button } from "@/components/ui/button";
import { useAdminStore } from "@/stores/use-admin-store";

export function AdminMarketingView() {
  const logActivity = useAdminStore((s) => s.logActivity);

  return (
    <div className="space-y-4">
      <SectionIntro
        title="Marketing"
        description="Campaign placeholders — no live sends in demo."
      />
      <div className="grid gap-4 md:grid-cols-2">
        <CampaignCard
          title="Neighborhood push"
          body="Notify Jackson Heights customers about new merchants."
          onLaunch={() => logActivity("marketing.push", "campaign", "jh-new-merchants")}
        />
        <CampaignCard
          title="Courier incentive"
          body="Bonus pay banner for Friday peak hours."
          onLaunch={() => logActivity("marketing.incentive", "campaign", "courier-friday")}
        />
      </div>
    </div>
  );
}

function CampaignCard({
  title,
  body,
  onLaunch,
}: {
  title: string;
  body: string;
  onLaunch: () => void;
}) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
      <Button type="button" className="mt-3" size="sm" onClick={onLaunch}>
        Schedule (demo)
      </Button>
    </div>
  );
}