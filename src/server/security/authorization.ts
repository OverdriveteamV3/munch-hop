/**
 * Server-side RBAC and tenancy guards (design contract).
 * API handlers must call these before mutating state.
 */

export type PrincipalRole =
  | "customer"
  | "courier"
  | "auditor"
  | "merchant"
  | "admin";

export interface AuthPrincipal {
  userId: string;
  roles: PrincipalRole[];
  /** Populated for merchant staff */
  merchantIds: string[];
  customerId?: string;
  workerId?: string;
}

export class AuthorizationError extends Error {
  readonly status = 403;
  constructor(message: string) {
    super(message);
    this.name = "AuthorizationError";
  }
}

export function requireRole(
  principal: AuthPrincipal,
  allowed: PrincipalRole[],
): void {
  if (!principal.roles.some((r) => allowed.includes(r))) {
    throw new AuthorizationError("Insufficient role");
  }
}

export function requireMerchantTenant(
  principal: AuthPrincipal,
  merchantId: string,
): void {
  if (principal.roles.includes("admin")) return;
  if (!principal.merchantIds.includes(merchantId)) {
    throw new AuthorizationError("Merchant tenant mismatch");
  }
}

export function requireCustomerOrderOwnership(
  principal: AuthPrincipal,
  customerId: string,
): void {
  if (principal.roles.includes("admin")) return;
  if (principal.customerId !== customerId) {
    throw new AuthorizationError("Order not owned by customer");
  }
}

export function requireWorkerAssignment(
  principal: AuthPrincipal,
  assignedWorkerId: string | null | undefined,
): void {
  if (principal.roles.includes("admin")) return;
  if (!principal.workerId || principal.workerId !== assignedWorkerId) {
    throw new AuthorizationError("Worker not assigned to job");
  }
}