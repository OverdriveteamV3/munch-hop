/** Inventory audit verification types (demo). */

export type StockStatus =
  | "in_stock"
  | "low_stock"
  | "out_of_stock"
  | "discontinued"
  | "unknown";

export type AuditVerificationType =
  | "full_shelf"
  | "price_check"
  | "stock_count"
  | "new_product_onboarding";

export type AuditWorkflowStep =
  | "accepted"
  | "arrived_at_merchant"
  | "location_confirmed"
  | "reviewing_products"
  | "scanning"
  | "awaiting_review";

export type AuditReviewStatus =
  | "none"
  | "pending_admin"
  | "approved"
  | "rejected";

export interface AuditProductAssignment {
  productId: string | null;
  upc: string;
  expectedName: string;
  expectedPriceCents?: number;
}

export interface ProductVerificationDraft {
  id: string;
  auditJobId: string;
  upc: string;
  productId: string | null;
  productName: string;
  brand: string;
  category: string;
  size: string;
  unit: string;
  currentPriceCents: number;
  stockStatus: StockStatus;
  estimatedQuantity: number | null;
  productImageDataUrl?: string;
  shelfImageDataUrl?: string;
  notes: string;
  verifiedAt: string;
  auditorId: string;
  isNewProduct: boolean;
}

export interface AuditSession {
  auditJobId: string;
  workerId: string;
  workflowStep: AuditWorkflowStep;
  locationConfirmed: boolean;
  assignments: AuditProductAssignment[];
  verifications: ProductVerificationDraft[];
  currentAssignmentIndex: number;
  updatedAt: string;
}

export interface PendingInventorySubmission {
  id: string;
  auditJobId: string;
  merchantId: string;
  merchantName: string;
  auditorId: string;
  submittedAt: string;
  status: "pending" | "approved" | "rejected";
  verifications: ProductVerificationDraft[];
  reviewNotes?: string;
}

export interface ApprovedInventoryChange {
  id: string;
  submissionId: string;
  productId: string;
  merchantId: string;
  appliedAt: string;
  summary: string;
}

export interface ProductCatalogOverride {
  productId: string;
  merchantId: string;
  name?: string;
  price?: number;
  inStock?: boolean;
  quantityAvailable?: number;
  lastVerifiedAt?: string;
  confidenceScore?: number;
}

export interface InventoryRecordOverride {
  inventoryId: string;
  productId: string;
  merchantId: string;
  quantityOnHand?: number;
  lastAuditedAt?: string;
}

export interface AuditQueueItem {
  id: string;
  merchantId: string;
  merchantName: string;
  productId: string;
  productName: string;
  reason: "high_demand" | "stale_price" | "stock_issues" | "merchant_onboarding";
  priorityScore: number;
  suggestedVerification: AuditVerificationType;
}

export interface ProductConfidenceInput {
  productId: string;
  lastVerificationAt?: string;
  merchantUpdatedAt?: string;
  successfulPurchases30d: number;
  outOfStockReports30d: number;
  auditApprovalCount: number;
  auditRejectionCount: number;
}

export interface ConfidenceResult {
  score: number;
  label: "low" | "medium" | "high";
  disclaimer: string;
}