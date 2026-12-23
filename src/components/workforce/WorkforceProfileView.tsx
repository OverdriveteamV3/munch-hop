"use client";

import { SectionIntro } from "@/components/pages/SectionIntro";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { useDemoSessionStore } from "@/stores/use-demo-session-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import Link from "next/link";

export function WorkforceProfileView() {
  const user = useDemoSessionStore((s) => s.currentUser());
  const onboarding = useWorkforceStore((s) => s.getOnboarding(user.id));
  const online = useWorkforceStore((s) => s.online);
  const setOnline = useWorkforceStore((s) => s.setOnline);

  return (
    <div className="space-y-6">
      <SectionIntro
        title="Profile"
        description={`${user.firstName} ${user.lastName} · ${user.email}`}
        actions={<StatusBadge status={onboarding.approvalStatus} />}
      />
      <div className="grid gap-4 rounded-xl border border-border bg-mh-surface p-4 text-sm md:grid-cols-2">
        <div>
          <p className="text-muted-foreground">Phone</p>
          <p className="font-medium">{onboarding.phone}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Transportation</p>
          <p className="font-medium capitalize">
            {onboarding.transportation.replaceAll("_", " ")}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Job categories</p>
          <p className="font-medium capitalize">
            {onboarding.jobCategories.join(", ") || "—"}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Availability</p>
          <p className="font-medium">{online ? "Online" : "Offline"}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          className="rounded-xl"
          render={<Link href="/workforce/onboarding" />}
        >
          Edit onboarding
        </Button>
        <Button
          type="button"
          variant="outline"
          className="rounded-xl"
          onClick={() => setOnline(!online)}
        >
          Go {online ? "offline" : "online"}
        </Button>
      </div>
      {onboarding.photoDataUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={onboarding.photoDataUrl}
          alt="Profile"
          className="h-28 w-28 rounded-full border border-border object-cover"
        />
      ) : null}
    </div>
  );
}