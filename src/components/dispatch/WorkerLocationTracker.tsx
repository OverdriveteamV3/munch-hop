"use client";

import { Button } from "@/components/ui/button";
import { demoMapsProvider } from "@/providers/maps";
import { useDispatchStore } from "@/stores/use-dispatch-store";
import { useEffect, useRef } from "react";

interface Props {
  workerId: string;
  jobId: string;
  kind: "delivery" | "audit";
}

export function WorkerLocationTracker({ workerId, jobId, kind }: Props) {
  const permission = useDispatchStore((s) => s.locationPermissionGranted);
  const setPermission = useDispatchStore((s) => s.setLocationPermissionGranted);
  const startSession = useDispatchStore((s) => s.startLocationSession);
  const endSession = useDispatchStore((s) => s.endLocationSession);
  const tick = useDispatchStore((s) => s.tickWorkerLocation);
  const session = useDispatchStore((s) => s.locationSessions[workerId]);
  const unsubscribe = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      unsubscribe.current?.();
      endSession(workerId);
    };
  }, [workerId, endSession]);

  function requestPermission() {
    setPermission(true);
    const started = startSession(workerId, jobId, kind);
    if (!started.ok) return;
    unsubscribe.current?.();
    unsubscribe.current = demoMapsProvider.locationUpdates.subscribe(workerId, (u) => {
      tick(workerId, u.point, u.recordedAt);
    });
  }

  function stopTracking() {
    unsubscribe.current?.();
    unsubscribe.current = null;
    endSession(workerId);
  }

  return (
    <div className="rounded-xl border bg-card p-3 text-sm">
      <p className="font-medium">Location during active session</p>
      <p className="text-xs text-muted-foreground">
        Workers are tracked only while on an authorized job. Simulated updates — not GPS in demo.
      </p>
      {!permission || !session?.active ? (
        <Button type="button" size="sm" className="mt-2" onClick={requestPermission}>
          Allow location for this job
        </Button>
      ) : (
        <div className="mt-2 space-y-1">
          <p className="text-xs">
            Last ping:{" "}
            {session.lastUpdate
              ? `${session.lastUpdate.lat.toFixed(4)}, ${session.lastUpdate.lng.toFixed(4)}`
              : "waiting…"}
          </p>
          <Button type="button" size="sm" variant="secondary" onClick={stopTracking}>
            End tracking
          </Button>
        </div>
      )}
    </div>
  );
}