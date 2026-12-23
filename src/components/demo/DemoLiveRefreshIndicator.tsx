"use client";

import { useDemoMediaStore } from "@/stores/use-demo-media-store";
import { RefreshCw } from "lucide-react";

export function DemoLiveRefreshIndicator() {
  const lastRefreshedAt = useDemoMediaStore((s) => s.lastRefreshedAt);
  const refresh = useDemoMediaStore((s) => s.refresh);

  const timeLabel =
    lastRefreshedAt === new Date(0).toISOString()
      ? "Syncing…"
      : new Date(lastRefreshedAt).toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        });

  return (
    <button
      type="button"
      onClick={() => refresh()}
      className="inline-flex items-center gap-1.5 rounded-full border border-mh-primary/20 bg-mh-primary-soft px-2.5 py-1 text-[10px] font-semibold text-mh-primary transition-colors hover:bg-mh-primary/10"
      title="Demo: randomizes product photos to simulate live inventory sync"
    >
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mh-primary opacity-40" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-mh-primary" />
      </span>
      Live catalog · {timeLabel}
      <RefreshCw className="h-3 w-3 opacity-70" />
    </button>
  );
}