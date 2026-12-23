import type { PaginationInput, ServiceResult } from "@/server/contracts/common";
import type { AuthPrincipal } from "@/server/security/authorization";

/** Module service contracts — implemented by mock (default) or AWS-backed adapters later. */

export interface AuthenticationService {
  verifyAccessToken(token: string): Promise<AuthPrincipal | null>;
  refreshSession(refreshToken: string): Promise<ServiceResult<{ accessToken: string }>>;
}

export interface CustomerService {
  getProfile(principal: AuthPrincipal): Promise<ServiceResult<{ customerId: string }>>;
  listOrders(
    principal: AuthPrincipal,
    query: PaginationInput & { status?: string },
  ): Promise<ServiceResult<{ items: unknown[]; nextCursor?: string }>>;
}

export interface MerchantService {
  getMerchant(
    principal: AuthPrincipal,
    merchantId: string,
  ): Promise<ServiceResult<Record<string, unknown>>>;
  listStaff(
    principal: AuthPrincipal,
    merchantId: string,
  ): Promise<ServiceResult<{ items: unknown[] }>>;
}

export interface ProductService {
  listMerchantProducts(
    principal: AuthPrincipal,
    merchantId: string,
    query: PaginationInput,
  ): Promise<ServiceResult<{ items: unknown[] }>>;
  upsertMerchantProduct(
    principal: AuthPrincipal,
    input: Record<string, unknown>,
  ): Promise<ServiceResult<{ id: string }>>;
}

export interface InventoryService {
  getLevels(
    principal: AuthPrincipal,
    merchantId: string,
  ): Promise<ServiceResult<{ items: unknown[] }>>;
  recordEvent(
    principal: AuthPrincipal,
    input: Record<string, unknown>,
  ): Promise<ServiceResult<{ eventId: string }>>;
}

export interface AuditService {
  submitAudit(
    principal: AuthPrincipal,
    auditId: string,
    items: unknown[],
  ): Promise<ServiceResult<{ status: string }>>;
}

export interface OrderService {
  createOrder(
    principal: AuthPrincipal,
    body: Record<string, unknown>,
  ): Promise<ServiceResult<{ orderId: string }>>;
  getOrder(
    principal: AuthPrincipal,
    orderId: string,
  ): Promise<ServiceResult<Record<string, unknown>>>;
}

export interface DispatchService {
  rankWorkersForJob(
    principal: AuthPrincipal,
    deliveryJobId: string,
  ): Promise<ServiceResult<{ workerIds: string[] }>>;
  assignWorker(
    principal: AuthPrincipal,
    deliveryJobId: string,
    workerId: string,
  ): Promise<ServiceResult<{ ok: true }>>;
}

export interface WorkforceService {
  listOpenJobs(
    principal: AuthPrincipal,
    query: PaginationInput,
  ): Promise<ServiceResult<{ items: unknown[] }>>;
  acceptJobOffer(
    principal: AuthPrincipal,
    jobOfferId: string,
  ): Promise<ServiceResult<{ deliveryJobId: string }>>;
  publishLocation(
    principal: AuthPrincipal,
    input: { lat: number; lng: number; recordedAt: string },
  ): Promise<ServiceResult<{ ok: true }>>;
}

export interface PurchasingCardService {
  requestAuthorization(
    principal: AuthPrincipal,
    input: Record<string, unknown>,
  ): Promise<ServiceResult<Record<string, unknown>>>;
  captureAuthorization(
    principal: AuthPrincipal,
    authorizationId: string,
    amountCents: number,
  ): Promise<ServiceResult<{ ok: boolean }>>;
}

export interface PaymentService {
  createPaymentIntent(
    principal: AuthPrincipal,
    orderId: string,
    idempotencyKey: string,
  ): Promise<ServiceResult<{ clientSecret: string; paymentId: string }>>;
  handleProviderWebhook(
    rawBody: string,
    signatureHeader: string,
  ): Promise<ServiceResult<{ received: true }>>;
}

export interface FinancialLedgerService {
  postEntry(
    principal: AuthPrincipal,
    input: Record<string, unknown>,
  ): Promise<ServiceResult<{ ledgerEntryId: string }>>;
}

export interface PayoutService {
  schedulePayout(
    principal: AuthPrincipal,
    input: Record<string, unknown>,
  ): Promise<ServiceResult<{ payoutId: string }>>;
}

export interface NotificationService {
  enqueue(
    principal: AuthPrincipal | null,
    input: { userId: string; templateCode: string; payload: Record<string, unknown> },
  ): Promise<ServiceResult<{ notificationId: string }>>;
}

export interface AdministrationService {
  writeActivityLog(input: {
    actorUserId?: string;
    action: string;
    entityType: string;
    entityId?: string;
    merchantId?: string;
    metadata?: Record<string, unknown>;
  }): Promise<ServiceResult<{ activityLogId: string }>>;
}

export interface BackendServices {
  auth: AuthenticationService;
  customers: CustomerService;
  merchants: MerchantService;
  products: ProductService;
  inventory: InventoryService;
  audits: AuditService;
  orders: OrderService;
  dispatch: DispatchService;
  workforce: WorkforceService;
  purchasingCards: PurchasingCardService;
  payments: PaymentService;
  ledger: FinancialLedgerService;
  payouts: PayoutService;
  notifications: NotificationService;
  administration: AdministrationService;
}