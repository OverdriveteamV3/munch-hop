/** Demo financial / purchasing card types — integer cents throughout. */

export type PurchasingCardStatus =
  | "not_issued"
  | "inactive"
  | "active"
  | "authorization_pending"
  | "authorized"
  | "frozen"
  | "expired";

export type AuthorizationStatus =
  | "pending"
  | "authorized"
  | "declined"
  | "partially_captured"
  | "captured"
  | "released"
  | "expired";

export type ReceiptVerificationStatus =
  | "pending"
  | "verified"
  | "discrepancy_reported";

export interface WorkerPurchasingCard {
  id: string;
  workerId: string;
  cardholderName: string;
  /** Display only — never a real PAN */
  maskedPan: string;
  lastFour: string;
  status: PurchasingCardStatus;
  periodSpendLimitCents: number;
  periodSpentCents: number;
  assignmentMerchantId?: string;
  assignmentMerchantName?: string;
  assignmentOrderId?: string;
  assignmentJobId?: string;
  authorizationExpiresAt?: string;
  providerLabel: string;
}

export interface PurchaseAuthorization {
  id: string;
  cardId: string;
  workerId: string;
  deliveryJobId: string;
  orderId: string;
  merchantId: string;
  merchantName: string;
  authorizedAmountCents: number;
  capturedAmountCents: number;
  remainingAuthorizedCents: number;
  status: AuthorizationStatus;
  expiresAt: string;
  createdAt: string;
  declineReason?: string;
}

export interface PurchaseTransaction {
  id: string;
  authorizationId: string;
  cardId: string;
  workerId: string;
  merchantName: string;
  amountCents: number;
  createdAt: string;
  receiptId?: string;
  demoLabel: string;
}

export interface PurchaseReceipt {
  id: string;
  transactionId: string;
  authorizationId: string;
  photoDataUrl?: string;
  merchantName: string;
  amountCents: number;
  purchasedAt: string;
  orderReference: string;
  verificationStatus: ReceiptVerificationStatus;
  discrepancyNote?: string;
}

/** Holds are not posted ledger entries until capture/reconcile */
export interface AuthorizationHold {
  id: string;
  authorizationId: string;
  amountCents: number;
  kind: "customer_payment" | "merchant_purchase";
  createdAt: string;
  releasedAt?: string;
}

export type LedgerAccount =
  | "assets:cash"
  | "assets:customer_auth_holds"
  | "assets:merchant_purchase_holds"
  | "liabilities:merchant_payable"
  | "liabilities:worker_earnings"
  | "revenue:platform_fees"
  | "revenue:delivery_fees"
  | "expense:courier_pay"
  | "expense:auditor_pay"
  | "expense:merchant_inventory"
  | "expense:refunds"
  | "expense:payouts";

export interface LedgerLine {
  account: LedgerAccount;
  debitCents: number;
  creditCents: number;
}

export interface LedgerJournalEntry {
  id: string;
  description: string;
  referenceId: string;
  postedAt: string;
  demo: true;
  lines: LedgerLine[];
}