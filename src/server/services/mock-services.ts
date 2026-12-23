import type { PaginationInput, ServiceResult } from "@/server/contracts/common";
import type { AuthPrincipal } from "@/server/security/authorization";
import { redactForAudit } from "@/server/security/redaction";
import type {
  AdministrationService,
  AuditService,
  AuthenticationService,
  BackendServices,
  CustomerService,
  DispatchService,
  FinancialLedgerService,
  InventoryService,
  MerchantService,
  NotificationService,
  OrderService,
  PaymentService,
  PayoutService,
  ProductService,
  PurchasingCardService,
  WorkforceService,
} from "@/server/services/interfaces";

function demoPrincipal(): AuthPrincipal {
  return {
    userId: "00000000-0000-4000-8000-000000000001",
    roles: ["admin"],
    merchantIds: [],
    customerId: "00000000-0000-4000-8000-000000000010",
    workerId: "00000000-0000-4000-8000-000000000020",
  };
}

function ok<T>(data: T): ServiceResult<T> {
  return { data };
}

const mockAuth: AuthenticationService = {
  async verifyAccessToken(token) {
    void token;
    return demoPrincipal();
  },
  async refreshSession(refreshToken) {
    void refreshToken;
    return ok({ accessToken: "mock-access-token" });
  },
};

const mockCustomers: CustomerService = {
  async getProfile(principal) {
    return ok({ customerId: principal.customerId ?? "demo-customer" });
  },
  async listOrders(principal, query) {
    void principal;
    void query;
    return ok({ items: [] });
  },
};

const mockMerchants: MerchantService = {
  async getMerchant(principal, merchantId) {
    void principal;
    return ok({ id: merchantId, displayName: "Demo Merchant" });
  },
  async listStaff(principal, merchantId) {
    void principal;
    void merchantId;
    return ok({ items: [] });
  },
};

const mockProducts: ProductService = {
  async listMerchantProducts(principal, merchantId, query) {
    void principal;
    void merchantId;
    void query;
    return ok({ items: [] });
  },
  async upsertMerchantProduct(principal, input) {
    void principal;
    void input;
    return ok({ id: "00000000-0000-4000-8000-000000000099" });
  },
};

const mockInventory: InventoryService = {
  async getLevels(principal, merchantId) {
    void principal;
    void merchantId;
    return ok({ items: [] });
  },
  async recordEvent(principal, input) {
    void principal;
    void input;
    return ok({ eventId: "demo-inventory-event" });
  },
};

const mockAudits: AuditService = {
  async submitAudit(principal, auditId, items) {
    void principal;
    void auditId;
    void items;
    return ok({ status: "pending_review" });
  },
};

const mockOrders: OrderService = {
  async createOrder(principal, body) {
    void principal;
    void body;
    return ok({ orderId: "00000000-0000-4000-8000-000000000200" });
  },
  async getOrder(principal, orderId) {
    void principal;
    return ok({ id: orderId, status: "confirmed" });
  },
};

const mockDispatch: DispatchService = {
  async rankWorkersForJob(principal, deliveryJobId) {
    void principal;
    void deliveryJobId;
    return ok({ workerIds: [] });
  },
  async assignWorker(principal, deliveryJobId, workerId) {
    void principal;
    void deliveryJobId;
    void workerId;
    return ok({ ok: true });
  },
};

const mockWorkforce: WorkforceService = {
  async listOpenJobs(principal, query: PaginationInput) {
    void principal;
    void query;
    return ok({ items: [] });
  },
  async acceptJobOffer(principal, jobOfferId) {
    void principal;
    void jobOfferId;
    return ok({ deliveryJobId: "00000000-0000-4000-8000-000000000300" });
  },
  async publishLocation(principal, input) {
    void principal;
    void input;
    return ok({ ok: true });
  },
};

const mockPurchasingCards: PurchasingCardService = {
  async requestAuthorization(principal, input) {
    void principal;
    void input;
    return ok({ authorizationId: "mock-auth", approved: true });
  },
  async captureAuthorization(principal, authorizationId, amountCents) {
    void principal;
    void authorizationId;
    void amountCents;
    return ok({ ok: true });
  },
};

const mockPayments: PaymentService = {
  async createPaymentIntent(principal, orderId, idempotencyKey) {
    void principal;
    void orderId;
    void idempotencyKey;
    return ok({
      clientSecret: "mock_pi_secret",
      paymentId: "00000000-0000-4000-8000-000000000400",
    });
  },
  async handleProviderWebhook(rawBody, signatureHeader) {
    void rawBody;
    void signatureHeader;
    return ok({ received: true });
  },
};

const mockLedger: FinancialLedgerService = {
  async postEntry(principal, input) {
    void principal;
    void input;
    return ok({ ledgerEntryId: "00000000-0000-4000-8000-000000000500" });
  },
};

const mockPayouts: PayoutService = {
  async schedulePayout(principal, input) {
    void principal;
    void input;
    return ok({ payoutId: "00000000-0000-4000-8000-000000000600" });
  },
};

const mockNotifications: NotificationService = {
  async enqueue(principal, input) {
    void principal;
    void input;
    return ok({ notificationId: "00000000-0000-4000-8000-000000000700" });
  },
};

const mockAdministration: AdministrationService = {
  async writeActivityLog(input) {
    const safe = redactForAudit(input.metadata ?? {});
    void safe;
    return ok({ activityLogId: "00000000-0000-4000-8000-000000000800" });
  },
};

/** Default backend — UI continues to use client stores; this is the integration seam. */
export function createMockBackendServices(): BackendServices {
  return {
    auth: mockAuth,
    customers: mockCustomers,
    merchants: mockMerchants,
    products: mockProducts,
    inventory: mockInventory,
    audits: mockAudits,
    orders: mockOrders,
    dispatch: mockDispatch,
    workforce: mockWorkforce,
    purchasingCards: mockPurchasingCards,
    payments: mockPayments,
    ledger: mockLedger,
    payouts: mockPayouts,
    notifications: mockNotifications,
    administration: mockAdministration,
  };
}