import { buildPrioritizedAuditQueue } from "@/lib/inventory/audit-queue";
import { dollarsToCents } from "@/lib/money";
import { dropoffAreaFromAddress, generateDeliveryPin } from "@/lib/workforce/order-sync";
import { deliveryJobs as legacyDeliveryJobs, auditJobs as legacyAuditJobs } from "@/services/demo/demo-data";
import { defaultDeliveryAddress, jacksonHeightsMerchants } from "@/services/demo/jackson-heights-catalog";
import { getMerchantById, getProductsByMerchant } from "@/services/demo";
import type { CustomerOrder } from "@/types/orders";
import type {
  AuditJobMarketStatus,
  WorkforceAuditJob,
  WorkforceDeliveryJob,
  WorkforceOnboarding,
  WorkerEarningsState,
  WorkerPurchasingCardState,
} from "@/types/workforce";

const ZONE_ID = "zone-jackson-heights";

export function defaultOnboardingForUser(userId: string): WorkforceOnboarding {
  return {
    userId,
    firstName: "Demo",
    lastName: "Worker",
    email: "worker@munchhop.demo",
    phone: "+1 (212) 555-0100",
    identityVerificationPlaceholder: false,
    phoneVerificationPlaceholder: false,
    transportation: "walking",
    neighborhoodIds: [ZONE_ID],
    jobCategories: ["delivery", "audit"],
    agreementAccepted: false,
    approvalStatus: "draft",
  };
}

export function seedPurchasingCard(_userId: string): WorkerPurchasingCardState {
  return {
    cardId: "card-401",
    lastFour: "4821",
    spendLimitCents: dollarsToCents(500),
    spentThisPeriodCents: dollarsToCents(142.35),
    reservedForActiveJobCents: 0,
    status: "active",
  };
}

export function seedEarnings(): WorkerEarningsState {
  return {
    availableBalanceCents: dollarsToCents(86.2),
    pendingCents: dollarsToCents(24.5),
    todayCents: dollarsToCents(18.75),
    weekCents: dollarsToCents(142.8),
    monthCents: dollarsToCents(412.6),
    deliveryIncomeCents: dollarsToCents(328.4),
    auditIncomeCents: dollarsToCents(84.2),
    tipsCents: dollarsToCents(46.5),
    ledger: [
      {
        id: "earn-1",
        kind: "delivery",
        amountCents: dollarsToCents(6.5),
        description: "Delivery ord-1001 base pay",
        createdAt: "2025-12-22T19:05:00Z",
        referenceId: "job-del-201",
        status: "pending",
      },
    ],
    payouts: [
      {
        id: "pay-601",
        amountCents: dollarsToCents(128.4),
        status: "paid",
        periodStart: "2025-12-13T00:00:00Z",
        periodEnd: "2025-12-19T23:59:59Z",
        paidAt: "2025-12-20T09:00:00Z",
      },
      {
        id: "pay-602",
        amountCents: dollarsToCents(94.75),
        status: "pending",
        periodStart: "2025-12-20T00:00:00Z",
        periodEnd: "2025-12-26T23:59:59Z",
      },
    ],
  };
}

export function jobFromCustomerOrder(order: CustomerOrder): WorkforceDeliveryJob {
  const merchant = getMerchantById(order.merchantId);
  const address = order.delivery.streetAddress;
  const tipEstimate = order.pricing.tipCents;
  const basePay = Math.max(400, Math.round(order.pricing.deliveryFeeCents * 0.85));
  return {
    id: `job-del-${order.id}`,
    orderId: order.id,
    merchantId: order.merchantId,
    merchantName: order.merchantName,
    merchantAddress: order.merchantAddress,
    dropoffAreaLabel: dropoffAreaFromAddress(address),
    distanceBlocks: merchant?.distanceBlocks ?? 3,
    estimatedMinutes: merchant
      ? Math.round((merchant.deliveryEtaMin + merchant.deliveryEtaMax) / 2)
      : 28,
    basePayCents: basePay,
    tipEstimateCents: tipEstimate,
    purchaseRequired: order.pricing.merchandiseSubtotalCents > dollarsToCents(25),
    status: "available",
    workflowStep: "awaiting_accept",
    checklist: order.items.map((i) => ({
      productId: i.productId,
      name: i.name,
      quantity: i.quantity,
      available: null,
    })),
    receiptUploaded: false,
    proofPhotoUploaded: false,
    deliveryPin: generateDeliveryPin(),
    purchasingAuthorized: false,
    createdAt: order.createdAt,
  };
}

export function buildSeedDeliveryJobs(): WorkforceDeliveryJob[] {
  const jobs: WorkforceDeliveryJob[] = legacyDeliveryJobs.map((legacy) => {
    const merchant = jacksonHeightsMerchants.find((m) => m.name === legacy.merchantName);
    const assigned =
      legacy.status === "assigned" ? "user-courier-1" : undefined;
    const workflowStep: WorkforceDeliveryJob["workflowStep"] =
      legacy.status === "assigned"
        ? "navigate_merchant"
        : legacy.status === "picked_up"
          ? "navigate_customer"
          : legacy.status === "delivered"
            ? "completed"
            : "awaiting_accept";

    return {
      id: legacy.id,
      orderId: legacy.orderId,
      merchantId: merchant?.id ?? "merchant-unknown",
      merchantName: legacy.merchantName,
      merchantAddress: merchant?.address ?? "Jackson Heights",
      dropoffAreaLabel: dropoffAreaFromAddress(legacy.customerAddress),
      customerAddressFull:
        legacy.status === "assigned" || legacy.status === "picked_up"
          ? legacy.customerAddress
          : undefined,
      distanceBlocks: legacy.distanceBlocks,
      estimatedMinutes: 25,
      basePayCents: dollarsToCents(legacy.payout),
      tipEstimateCents: legacy.id === "job-del-201" ? dollarsToCents(3) : dollarsToCents(2),
      purchaseRequired: legacy.id === "job-del-202",
      status:
        legacy.status === "available"
          ? "available"
          : legacy.status === "delivered"
            ? "delivered"
            : "assigned",
      workflowStep,
      assignedWorkerId: assigned,
      checklist: [
        {
          productId: "line-1",
          name: legacy.id === "job-del-201" ? "Cheese Slice" : "Pan dulce assortment",
          quantity: legacy.id === "job-del-201" ? 2 : 1,
          available: legacy.status === "assigned" ? true : null,
        },
      ],
      receiptUploaded: false,
      proofPhotoUploaded: false,
      deliveryPin: legacy.id === "job-del-201" ? "4821" : generateDeliveryPin(),
      purchasingAuthorized: legacy.id === "job-del-201",
      createdAt: legacy.createdAt,
    };
  });

  const active = jobs.find((j) => j.orderId === "ord-1001");
  if (active) {
    active.customerInstructions = "Contactless — leave at door";
  }
  return jobs;
}

export function buildSeedAuditJobs(): WorkforceAuditJob[] {
  const queue = buildPrioritizedAuditQueue();
  const legacyMapped = legacyAuditJobs.map((legacy) => {
    const merchant = getMerchantById(legacy.merchantId);
    const products = getProductsByMerchant(legacy.merchantId).slice(0, 6);
    const isAvailable = legacy.status === "scheduled";
    const queueHit = queue.find((q) => q.merchantId === legacy.merchantId);
    return {
      id: legacy.id,
      merchantId: legacy.merchantId,
      merchantName: legacy.merchantName,
      merchantAddress: merchant?.address ?? defaultDeliveryAddress,
      neighborhoodLabel: "Jackson Heights",
      distanceBlocks: merchant?.distanceBlocks ?? 4,
      scheduledAt: legacy.scheduledAt,
      estimatedMinutes: 45,
      basePayCents: dollarsToCents(28),
      verificationType: queueHit?.suggestedVerification ?? "full_shelf",
      purchaseRequired: false,
      status: (isAvailable
        ? "available"
        : legacy.status === "completed"
          ? "completed"
          : "scheduled") satisfies AuditJobMarketStatus,
      assignedWorkerId: undefined,
      itemsToVerify: legacy.itemsToVerify,
      discrepancyCount: legacy.discrepancyCount,
      reviewStatus: legacy.status === "completed" ? "approved" : "none",
      priorityScore: queueHit?.priorityScore ?? 50,
      productIds: products.map((p) => p.id),
      createdAt: legacy.scheduledAt,
    };
  });

  const extraFromQueue: WorkforceAuditJob[] = queue.slice(0, 4).map((item, i) => ({
    id: `job-aud-q-${i + 1}`,
    merchantId: item.merchantId,
    merchantName: item.merchantName,
    merchantAddress: getMerchantById(item.merchantId)?.address ?? defaultDeliveryAddress,
    neighborhoodLabel: "Jackson Heights",
    distanceBlocks: getMerchantById(item.merchantId)?.distanceBlocks ?? 3,
    scheduledAt: new Date(Date.now() + (i + 1) * 3600_000).toISOString(),
    estimatedMinutes: 35,
    basePayCents: dollarsToCents(22),
    verificationType: item.suggestedVerification,
    purchaseRequired: false,
    status: "available" as const,
    itemsToVerify: 5,
    discrepancyCount: 0,
    reviewStatus: "none" as const,
    priorityScore: item.priorityScore,
    productIds: [item.productId],
    createdAt: new Date().toISOString(),
  }));

  return [...legacyMapped, ...extraFromQueue] as WorkforceAuditJob[];
}