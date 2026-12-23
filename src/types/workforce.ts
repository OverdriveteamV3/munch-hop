/** Workforce domain types (demo) — earnings in integer cents. */

import type {
  AuditReviewStatus,
  AuditVerificationType,
} from "@/types/inventory-audit";

export type TransportationMode = "walking" | "bicycle" | "e_bike";

export type WorkforceJobCategory = "delivery" | "audit";

export type WorkforceApprovalStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "rejected";

export type DeliveryJobMarketStatus =
  | "available"
  | "assigned"
  | "picked_up"
  | "delivered"
  | "cancelled";

export type DeliveryWorkflowStep =
  | "awaiting_accept"
  | "accepted"
  | "navigate_merchant"
  | "at_merchant"
  | "shopping"
  | "substitution_requested"
  | "purchase_authorized"
  | "purchase_complete"
  | "receipt_uploaded"
  | "pickup_confirmed"
  | "navigate_customer"
  | "at_customer"
  | "proof_of_delivery"
  | "completed";

export interface DeliveryChecklistItem {
  productId: string;
  name: string;
  quantity: number;
  available: boolean | null;
}

export interface WorkforceDeliveryJob {
  id: string;
  orderId: string;
  merchantId: string;
  merchantName: string;
  merchantAddress: string;
  /** Shown before acceptance — no exact customer address */
  dropoffAreaLabel: string;
  customerAddressFull?: string;
  customerInstructions?: string;
  distanceBlocks: number;
  estimatedMinutes: number;
  basePayCents: number;
  tipEstimateCents: number;
  purchaseRequired: boolean;
  status: DeliveryJobMarketStatus;
  workflowStep: DeliveryWorkflowStep;
  assignedWorkerId?: string;
  checklist: DeliveryChecklistItem[];
  receiptUploaded: boolean;
  proofPhotoUploaded: boolean;
  deliveryPin: string;
  deliveryNotes?: string;
  purchasingAuthorized: boolean;
  createdAt: string;
}

export type AuditJobMarketStatus =
  | "available"
  | "scheduled"
  | "in_progress"
  | "pending_review"
  | "completed"
  | "flagged"
  | "cancelled";

export interface WorkforceAuditJob {
  id: string;
  merchantId: string;
  merchantName: string;
  merchantAddress: string;
  neighborhoodLabel: string;
  distanceBlocks: number;
  scheduledAt: string;
  estimatedMinutes: number;
  basePayCents: number;
  verificationType: AuditVerificationType;
  purchaseRequired: boolean;
  status: AuditJobMarketStatus;
  assignedWorkerId?: string;
  itemsToVerify: number;
  discrepancyCount: number;
  reviewStatus: AuditReviewStatus;
  priorityScore: number;
  productIds: string[];
  createdAt: string;
}

export interface WorkforceOnboarding {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  photoDataUrl?: string;
  identityVerificationPlaceholder: boolean;
  phoneVerificationPlaceholder: boolean;
  transportation: TransportationMode;
  neighborhoodIds: string[];
  jobCategories: WorkforceJobCategory[];
  agreementAccepted: boolean;
  approvalStatus: WorkforceApprovalStatus;
  submittedAt?: string;
}

export interface WorkerPurchasingCardState {
  cardId: string;
  lastFour: string;
  spendLimitCents: number;
  spentThisPeriodCents: number;
  reservedForActiveJobCents: number;
  status: "active" | "frozen";
}

export interface EarningsLedgerEntry {
  id: string;
  kind: "delivery" | "audit" | "tip" | "adjustment" | "payout";
  amountCents: number;
  description: string;
  createdAt: string;
  referenceId?: string;
  status: "pending" | "available";
}

export interface WorkerEarningsState {
  availableBalanceCents: number;
  pendingCents: number;
  todayCents: number;
  weekCents: number;
  monthCents: number;
  deliveryIncomeCents: number;
  auditIncomeCents: number;
  tipsCents: number;
  ledger: EarningsLedgerEntry[];
  payouts: {
    id: string;
    amountCents: number;
    status: "pending" | "paid" | "failed";
    periodStart: string;
    periodEnd: string;
    paidAt?: string;
  }[];
}

export interface WorkforceNotification {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}