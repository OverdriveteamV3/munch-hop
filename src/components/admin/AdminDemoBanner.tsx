"use client";

import { ShieldAlert } from "lucide-react";

export function AdminDemoBanner() {
  return (
    <div
      role="note"
      className="mb-6 flex gap-3 rounded-xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-sm text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100"
    >
      <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>
        <span className="font-semibold">Demo administration console.</span> Role switching and
        actions here are for product walkthroughs only — not secure production access control.
        Administrative actions are recorded in the shared activity log.
      </p>
    </div>
  );
}