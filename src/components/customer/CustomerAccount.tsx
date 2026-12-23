"use client";

import { DemoRoleSwitcher } from "@/components/layout/DemoRoleSwitcher";
import { SectionIntro } from "@/components/pages/SectionIntro";
import { useDemoSessionStore } from "@/stores/use-demo-session-store";
import { useFavoritesStore } from "@/stores/use-favorites-store";
import { Card, CardContent } from "@/components/ui/card";

export function CustomerAccount() {
  const user = useDemoSessionStore((s) => s.currentUser());
  const favoriteCount = useFavoritesStore((s) => s.merchantIds.length);

  return (
    <div className="space-y-6">
      <SectionIntro
        title="Account"
        description="Profile details from the active demo role (not secure authentication)."
      />
      <Card className="rounded-xl border-border shadow-sm">
        <CardContent className="space-y-3 p-4 text-sm">
          <CardRow label="Name" value={`${user.firstName} ${user.lastName}`} />
          <CardRow label="Email" value={user.email} />
          <CardRow label="Phone" value={user.phone} />
          <CardRow label="Role" value={user.role} />
          <CardRow label="Saved stores" value={String(favoriteCount)} />
        </CardContent>
      </Card>
      <div className="lg:hidden">
        <DemoRoleSwitcher />
      </div>
    </div>
  );
}

function CardRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border pb-3 last:border-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-mh-text">{value}</span>
    </div>
  );
}