import type { DeliveryAssignmentState } from "@/lib/dispatch/assignment-fsm";
import type { GeoPoint } from "@/types/maps-providers";

export interface FoodTruckLocation {
  merchantId: string;
  currentPoint: GeoPoint;
  scheduleLabel: string;
  lastVerifiedAt: string;
  expiresAt: string;
  available: boolean;
}

export interface ZoneDispatchConfig {
  zoneId: string;
  name: string;
  maxWalkingRouteBlocks: number;
  estimatedDeliveryMinutes: number;
  isActive: boolean;
  assignedMerchantIds: string[];
  assignedWorkerIds: string[];
  boundaryPreviewLabel: string;
}

export interface DeliveryAssignmentRecord {
  jobId: string;
  orderId: string;
  merchantId: string;
  state: DeliveryAssignmentState;
  offeredWorkerIds: string[];
  lockedWorkerId?: string;
  assignedWorkerId?: string;
  offerExpiresAt?: string;
  rankedWorkerIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkerLocationSession {
  workerId: string;
  jobId: string;
  kind: "delivery" | "audit";
  active: boolean;
  consentAt: string;
  lastUpdate?: GeoPoint & { recordedAt: string; simulated: boolean };
}