export type DeliveryAssignmentState =
  | "available"
  | "offered"
  | "locked"
  | "accepted"
  | "expired"
  | "cancelled";

export interface AssignmentContext {
  nowIso?: string;
  expiresAt?: string;
  lockedWorkerId?: string;
  assignedWorkerId?: string;
}

export type AssignmentTransition =
  | { type: "offer"; offeredWorkerIds: string[]; expiresAt: string }
  | { type: "lock"; workerId: string }
  | { type: "confirm_accept"; workerId: string }
  | { type: "expire" }
  | { type: "cancel" }
  | { type: "reassign" };

const transitions: Record<
  DeliveryAssignmentState,
  Partial<Record<AssignmentTransition["type"], DeliveryAssignmentState>>
> = {
  available: {
    offer: "offered",
    lock: "locked",
    cancel: "cancelled",
  },
  offered: {
    lock: "locked",
    expire: "expired",
    cancel: "cancelled",
  },
  locked: {
    confirm_accept: "accepted",
    expire: "expired",
    cancel: "cancelled",
    reassign: "available",
  },
  accepted: {
    cancel: "cancelled",
    reassign: "available",
  },
  expired: {
    offer: "offered",
    cancel: "cancelled",
  },
  cancelled: {},
};

export function canTransitionAssignment(
  from: DeliveryAssignmentState,
  event: AssignmentTransition,
): boolean {
  const next = transitions[from]?.[event.type];
  if (!next) return false;
  if (event.type === "expire" && from === "offered") {
    return true;
  }
  if (event.type === "lock" && from === "offered") {
    return true;
  }
  if (event.type === "confirm_accept" && from === "locked") {
    return event.workerId.length > 0;
  }
  return true;
}

export function nextAssignmentState(
  from: DeliveryAssignmentState,
  event: AssignmentTransition,
): DeliveryAssignmentState | null {
  if (!canTransitionAssignment(from, event)) return null;
  return transitions[from]?.[event.type] ?? null;
}

export function isOfferExpired(ctx: AssignmentContext, nowIso: string): boolean {
  if (!ctx.expiresAt) return false;
  return new Date(nowIso).getTime() > new Date(ctx.expiresAt).getTime();
}