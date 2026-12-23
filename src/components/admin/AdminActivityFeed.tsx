"use client";

import { useAdminStore } from "@/stores/use-admin-store";

export function AdminActivityFeed({ limit = 8 }: { limit?: number }) {
  const log = useAdminStore((s) => s.activityLog).slice(0, limit);

  return (
    <div className="rounded-xl border bg-card">
      <div className="border-b px-4 py-3">
        <h3 className="font-semibold">Activity log</h3>
        <p className="text-xs text-muted-foreground">Recent demo admin actions</p>
      </div>
      <ul className="max-h-64 divide-y overflow-y-auto text-sm">
        {log.map((entry) => (
          <li key={entry.id} className="px-4 py-2.5">
            <p className="font-medium">
              {entry.action}{" "}
              <span className="font-normal text-muted-foreground">
                · {entry.targetType}/{entry.targetId}
              </span>
            </p>
            {entry.detail ? (
              <p className="text-xs text-muted-foreground">{entry.detail}</p>
            ) : null}
            <p className="text-[0.65rem] text-muted-foreground">
              {entry.actorLabel} · {entry.at}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}