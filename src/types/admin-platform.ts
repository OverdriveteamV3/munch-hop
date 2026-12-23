export type SupportTicketCategory =
  | "customer"
  | "merchant"
  | "worker"
  | "order_dispute";

export type SupportTicketStatus = "open" | "in_progress" | "resolved";

export interface SupportTicketNote {
  at: string;
  body: string;
  internal: boolean;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: SupportTicketCategory;
  status: SupportTicketStatus;
  assignee?: string;
  relatedOrderId?: string;
  notes: SupportTicketNote[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminActivityEntry {
  id: string;
  at: string;
  actorLabel: string;
  action: string;
  targetType: string;
  targetId: string;
  detail?: string;
}

export interface PlatformSettings {
  brandName: string;
  primaryColor: string;
  serviceFeePercent: number;
  merchantCommissionPercent: number;
  minOrderCents: number;
  deliveryBaseFeeCents: number;
  courierBasePayCents: number;
  auditBasePayCents: number;
  /** Demo-only role labels — not production RBAC */
  rolePermissionNotes: string;
}

export interface AdminZoneConfig {
  id: string;
  name: string;
  serviceAreaLabel: string;
  maxWalkingBlocks: number;
  eightBlockTarget: boolean;
  operatingHours: string;
  deliveryFeeCents: number;
  isActive: boolean;
  centerLat: number;
  centerLng: number;
  activeMerchants: number;
  activeWorkers: number;
}

export interface MerchantAdminProfile {
  merchantId: string;
  approvalStatus: "pending" | "approved" | "suspended";
  operatingModel?: "assisted_shopping" | "direct_integration";
  commissionPercent: number;
}

export interface WorkerAdminProfile {
  workerId: string;
  suspended: boolean;
  verificationPlaceholder: boolean;
}

export type DispatchMarkerKind = "courier" | "auditor" | "merchant";

export interface DispatchMapMarker {
  id: string;
  kind: DispatchMarkerKind;
  label: string;
  entityId: string;
  /** Percent within map canvas */
  x: number;
  y: number;
}