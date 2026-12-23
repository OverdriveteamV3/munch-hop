"use client";

import { Button } from "@/components/ui/button";
import type { AuditSession } from "@/types/inventory-audit";

interface AuditProgressPanelProps {
  session: AuditSession;
  onSubmit: () => void;
  submitDisabled?: boolean;
}

export function AuditProgressPanel({
  session,
  onSubmit,
  submitDisabled,
}: AuditProgressPanelProps) {
  const total = session.assignments.length;
  const completed = session.verifications.length;
  const remaining = Math.max(0, total - completed);
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="rounded-xl border border-border bg-mh-surface p-4">
      <p className="text-sm font-semibold text-mh-text">Audit progress</p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-mh-primary transition-all" style={{ width: `${pct}%` }} />
      </div>
      <ul className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
        <li>
          <p className="font-semibold text-mh-text">{total}</p>
          <p className="text-muted-foreground">Assigned</p>
        </li>
        <li>
          <p className="font-semibold text-emerald-700">{completed}</p>
          <p className="text-muted-foreground">Completed</p>
        </li>
        <li>
          <p className="font-semibold text-amber-700">{remaining}</p>
          <p className="text-muted-foreground">Remaining</p>
        </li>
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">
        Progress saves automatically — resume anytime.
      </p>
      <Button
        type="button"
        className="mt-3 h-11 w-full rounded-xl"
        disabled={submitDisabled || completed === 0}
        onClick={onSubmit}
      >
        Submit for administrative review
      </Button>
    </div>
  );
}