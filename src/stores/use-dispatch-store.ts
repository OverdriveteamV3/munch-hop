"use client";

import { isOfferExpired, nextAssignmentState } from "@/lib/dispatch/assignment-fsm";
import { rankEligibleWorkers } from "@/lib/dispatch/rank-workers";
import { geoForMerchant, geoForWorker } from "@/services/dispatch/geo-seed";
import { getMapsProvider } from "@/providers/maps";
import { storageKeys } from "@/lib/storage";
import { getMerchantById, demoUsers } from "@/services/demo";
import type {
  DeliveryAssignmentRecord,
  FoodTruckLocation,
  WorkerLocationSession,
  ZoneDispatchConfig,
} from "@/types/dispatch-engine";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import { useMerchantStore } from "@/stores/use-merchant-store";

const OFFER_TTL_MS = 3 * 60_000;

interface DispatchState {
  zones: ZoneDispatchConfig[];
  assignments: Record<string, DeliveryAssignmentRecord>;
  foodTrucks: Record<string, FoodTruckLocation>;
  locationSessions: Record<string, WorkerLocationSession>;
  locationPermissionGranted: boolean;
  mapsBackend: "mock" | "google" | "mapbox";
  setLocationPermissionGranted: (granted: boolean) => void;
  getZone: (zoneId: string) => ZoneDispatchConfig | undefined;
  saveZone: (zone: ZoneDispatchConfig) => void;
  publishDeliveryJob: (jobId: string, orderId: string, merchantId: string) => void;
  expireStaleOffers: (nowIso: string) => void;
  tryLockJob: (jobId: string, workerId: string, nowIso: string) => { ok: boolean; reason?: string };
  confirmJobAcceptance: (
    jobId: string,
    workerId: string,
    nowIso: string,
  ) => { ok: boolean; reason?: string };
  cancelAssignment: (jobId: string, nowIso: string) => void;
  reassignAssignment: (jobId: string, nowIso: string) => void;
  getAssignment: (jobId: string) => DeliveryAssignmentRecord | undefined;
  updateFoodTruck: (record: FoodTruckLocation) => void;
  startLocationSession: (
    workerId: string,
    jobId: string,
    kind: WorkerLocationSession["kind"],
  ) => { ok: boolean; reason?: string };
  endLocationSession: (workerId: string) => void;
  tickWorkerLocation: (
    workerId: string,
    point: { lat: number; lng: number },
    recordedAt: string,
  ) => void;
}

function seedZones(): ZoneDispatchConfig[] {
  return [
    {
      zoneId: "zone-jackson-heights",
      name: "Jackson Heights",
      maxWalkingRouteBlocks: 8,
      estimatedDeliveryMinutes: 26,
      isActive: true,
      assignedMerchantIds: [],
      assignedWorkerIds: ["user-courier-1", "user-auditor-1"],
      boundaryPreviewLabel: "Simulated 8-block walking envelope (not equal distance).",
    },
  ];
}

function seedFoodTrucks(): Record<string, FoodTruckLocation> {
  return {
    "merchant-alma-taco-truck": {
      merchantId: "merchant-alma-taco-truck",
      currentPoint: { lat: 40.7551, lng: -73.8849 },
      scheduleLabel: "Roosevelt & 80th · lunch rush",
      lastVerifiedAt: "2025-12-23T11:30:00Z",
      expiresAt: "2025-12-23T20:00:00Z",
      available: true,
    },
  };
}

export const useDispatchStore = create<DispatchState>()(
  persist(
    (set, get) => ({
      zones: seedZones(),
      assignments: {},
      foodTrucks: seedFoodTrucks(),
      locationSessions: {},
      locationPermissionGranted: false,
      mapsBackend: "mock",
      setLocationPermissionGranted: (granted) => set({ locationPermissionGranted: granted }),
      getZone: (zoneId) => get().zones.find((z) => z.zoneId === zoneId),
      saveZone: (zone) =>
        set({
          zones: get().zones.map((z) => (z.zoneId === zone.zoneId ? zone : z)),
        }),
      publishDeliveryJob: (jobId, orderId, merchantId) => {
        const now = new Date().toISOString();
        const wf = useWorkforceStore.getState();
        const merchant = getMerchantById(merchantId);
        const truck = get().foodTrucks[merchantId];
        const merchantPoint = truck?.available
          ? truck.currentPoint
          : geoForMerchant(merchantId, merchant?.address ?? "");
        const candidates = demoUsers
          .filter((u) => u.role === "courier")
          .map((u) => {
            const onboarding = wf.getOnboarding(u.id);
            const active = wf.activeDeliveryForWorker(u.id);
            return {
              workerId: u.id,
              online: wf.online,
              approvedForDelivery:
                onboarding.approvalStatus === "approved" &&
                onboarding.jobCategories.includes("delivery"),
              transportation: onboarding.transportation,
              workerPoint: geoForWorker(u.id),
              merchantPoint,
              hasActiveJob: Boolean(active && active.workflowStep !== "completed"),
              estimatedCompletionMinutes: active ? 18 : 0,
              zoneEligible: get()
                .zones.find((z) => z.zoneId === "zone-jackson-heights")
                ?.assignedWorkerIds.includes(u.id) ?? true,
            };
          });
        const ranked = rankEligibleWorkers(candidates);
        const expiresAt = new Date(Date.now() + OFFER_TTL_MS).toISOString();
        const record: DeliveryAssignmentRecord = {
          jobId,
          orderId,
          merchantId,
          state: "offered",
          offeredWorkerIds: ranked.map((r) => r.workerId),
          offerExpiresAt: expiresAt,
          rankedWorkerIds: ranked.map((r) => r.workerId),
          createdAt: now,
          updatedAt: now,
        };
        set({ assignments: { ...get().assignments, [jobId]: record } });
        useWorkforceStore.setState({
          notifications: [
            {
              id: `ntf-offer-${jobId}`,
              title: "Delivery job available",
              body: `${merchant?.name ?? "Merchant"} · walking-first zone`,
              createdAt: now,
              read: false,
            },
            ...useWorkforceStore.getState().notifications,
          ],
        });
      },
      expireStaleOffers: (nowIso) => {
        const next: Record<string, DeliveryAssignmentRecord> = { ...get().assignments };
        for (const [id, rec] of Object.entries(next)) {
          if (rec.state !== "offered" && rec.state !== "locked") continue;
          if (isOfferExpired({ expiresAt: rec.offerExpiresAt, nowIso }, nowIso)) {
            const state = nextAssignmentState(rec.state, { type: "expire" }) ?? "expired";
            next[id] = { ...rec, state, updatedAt: nowIso };
          }
        }
        set({ assignments: next });
      },
      tryLockJob: (jobId, workerId, nowIso) => {
        get().expireStaleOffers(nowIso);
        const rec = get().assignments[jobId];
        if (!rec) {
          return { ok: true };
        }
        if (rec.state === "accepted") {
          return rec.assignedWorkerId === workerId
            ? { ok: true }
            : { ok: false, reason: "taken" };
        }
        if (rec.state === "expired" || rec.state === "cancelled") {
          return { ok: false, reason: "unavailable" };
        }
        const lockState =
          nextAssignmentState(rec.state, { type: "lock", workerId }) ??
          (rec.state === "available" ? "locked" : null);
        if (!lockState) return { ok: false, reason: "unavailable" };
        if (
          rec.offeredWorkerIds.length > 0 &&
          !rec.offeredWorkerIds.includes(workerId) &&
          rec.state === "offered"
        ) {
          return { ok: false, reason: "unavailable" };
        }
        set({
          assignments: {
            ...get().assignments,
            [jobId]: {
              ...rec,
              state: lockState,
              lockedWorkerId: workerId,
              updatedAt: nowIso,
            },
          },
        });
        return { ok: true };
      },
      confirmJobAcceptance: (jobId, workerId, nowIso) => {
        const rec = get().assignments[jobId];
        if (!rec) return { ok: true };
        if (rec.lockedWorkerId && rec.lockedWorkerId !== workerId) {
          return { ok: false, reason: "taken" };
        }
        const next = nextAssignmentState(rec.state, {
          type: "confirm_accept",
          workerId,
        });
        if (!next) return { ok: false, reason: "unavailable" };
        set({
          assignments: {
            ...get().assignments,
            [jobId]: {
              ...rec,
              state: next,
              assignedWorkerId: workerId,
              updatedAt: nowIso,
            },
          },
        });
        return { ok: true };
      },
      cancelAssignment: (jobId, nowIso) => {
        const rec = get().assignments[jobId];
        if (!rec) return;
        const next = nextAssignmentState(rec.state, { type: "cancel" }) ?? "cancelled";
        set({
          assignments: {
            ...get().assignments,
            [jobId]: { ...rec, state: next, updatedAt: nowIso },
          },
        });
      },
      reassignAssignment: (jobId, nowIso) => {
        const rec = get().assignments[jobId];
        if (!rec) return;
        const next = nextAssignmentState(rec.state, { type: "reassign" }) ?? "available";
        set({
          assignments: {
            ...get().assignments,
            [jobId]: {
              ...rec,
              state: next,
              lockedWorkerId: undefined,
              assignedWorkerId: undefined,
              updatedAt: nowIso,
            },
          },
        });
        get().publishDeliveryJob(jobId, rec.orderId, rec.merchantId);
      },
      getAssignment: (jobId) => get().assignments[jobId],
      updateFoodTruck: (record) =>
        set({ foodTrucks: { ...get().foodTrucks, [record.merchantId]: record } }),
      startLocationSession: (workerId, jobId, kind) => {
        if (!get().locationPermissionGranted) {
          return { ok: false, reason: "permission_required" };
        }
        const consentAt = new Date().toISOString();
        set({
          locationSessions: {
            ...get().locationSessions,
            [workerId]: { workerId, jobId, kind, active: true, consentAt },
          },
        });
        return { ok: true };
      },
      endLocationSession: (workerId) => {
        const session = get().locationSessions[workerId];
        if (!session) return;
        set({
          locationSessions: {
            ...get().locationSessions,
            [workerId]: { ...session, active: false },
          },
        });
      },
      tickWorkerLocation: (workerId, point, recordedAt) => {
        const session = get().locationSessions[workerId];
        if (!session?.active) return;
        set({
          locationSessions: {
            ...get().locationSessions,
            [workerId]: {
              ...session,
              lastUpdate: { ...point, recordedAt, simulated: true },
            },
          },
        });
      },
    }),
    { name: storageKeys.dispatch },
  ),
);

export async function evaluateCheckoutEligibility(input: {
  customerAddress: string;
  merchantId: string;
  zoneId: string;
}) {
  const merchant = getMerchantById(input.merchantId);
  if (!merchant) {
    return { eligible: false, userMessage: "Unknown merchant." };
  }
  const zone = useDispatchStore.getState().getZone(input.zoneId);
  const settings = useMerchantStore.getState().getSettings(input.merchantId);
  const onboarding = useMerchantStore.getState().getOnboarding(input.merchantId);
  const truck = useDispatchStore.getState().foodTrucks[input.merchantId];
  const maps = getMapsProvider(useDispatchStore.getState().mapsBackend);
  const { checkDeliveryEligibility } = await import("@/lib/dispatch/eligibility");
  return checkDeliveryEligibility({
    customerAddress: input.customerAddress,
    merchantId: input.merchantId,
    merchantAddress: merchant.address,
    merchantOpen: merchant.isOpen,
    merchantStoreOpen: settings.storeOpen,
    zoneActive: zone?.isActive ?? true,
    maxWalkingRouteBlocks: zone?.maxWalkingRouteBlocks ?? 8,
    onlineCouriers: useWorkforceStore.getState().online ? 1 : 0,
    nowIso: new Date().toISOString(),
    merchantHoursOpen: onboarding.approvalStatus !== "suspended",
    maps,
    merchantPoint: truck?.available ? truck.currentPoint : undefined,
  });
}