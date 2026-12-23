"use client";

import { nextWorkflowStep } from "@/lib/workforce/delivery-workflow";
import { orderStatusForWorkflowStep } from "@/lib/workforce/order-sync";
import { storageKeys } from "@/lib/storage";
import {
  buildSeedAuditJobs,
  buildSeedDeliveryJobs,
  defaultOnboardingForUser,
  jobFromCustomerOrder,
  seedEarnings,
  seedPurchasingCard,
} from "@/services/workforce/seed-workforce";
import { getMerchantById, getProductsByMerchant } from "@/services/demo";
import { dollarsToCents } from "@/lib/money";
import { defaultDeliveryAddress } from "@/services/demo/jackson-heights-catalog";
import type { CustomerOrder } from "@/types/orders";
import type {
  WorkforceAuditJob,
  WorkforceDeliveryJob,
  WorkforceNotification,
  WorkforceOnboarding,
  WorkerEarningsState,
  WorkerPurchasingCardState,
} from "@/types/workforce";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useOrdersStore } from "@/stores/use-orders-store";
import { useFinancialStore } from "@/stores/use-financial-store";
import { useDispatchStore } from "@/stores/use-dispatch-store";

export type AcceptJobResult =
  | { ok: true }
  | { ok: false; reason: "unavailable" | "taken" | "busy" | "offline" | "not_approved" };

interface WorkforceState {
  online: boolean;
  onboardingByUser: Record<string, WorkforceOnboarding>;
  deliveryJobs: WorkforceDeliveryJob[];
  auditJobs: WorkforceAuditJob[];
  earnings: WorkerEarningsState;
  purchasingCard: WorkerPurchasingCardState;
  notifications: WorkforceNotification[];
  completedJobCount: number;
  setOnline: (online: boolean) => void;
  getOnboarding: (userId: string) => WorkforceOnboarding;
  saveOnboarding: (patch: WorkforceOnboarding) => void;
  submitOnboarding: (userId: string) => void;
  syncJobsFromOrders: () => void;
  upsertDeliveryJobForOrder: (order: CustomerOrder) => void;
  acceptDeliveryJob: (jobId: string, workerId: string) => AcceptJobResult;
  acceptAuditJob: (jobId: string, workerId: string) => AcceptJobResult;
  advanceDeliveryStep: (jobId: string, workerId: string) => void;
  setChecklistItem: (
    jobId: string,
    productId: string,
    available: boolean,
  ) => void;
  requestSubstitution: (jobId: string, productId: string) => void;
  authorizePurchase: (jobId: string, amountCents: number) => boolean;
  uploadReceipt: (jobId: string) => void;
  submitProofOfDelivery: (
    jobId: string,
    input: { pin: string; notes?: string; photoUploaded: boolean },
  ) => { ok: boolean; message?: string };
  creditAuditEarnings: (jobId: string, workerId: string, payCents: number) => void;
  requestWithdrawal: (amountCents: number) => boolean;
  activeDeliveryForWorker: (workerId: string) => WorkforceDeliveryJob | undefined;
  activeAuditForWorker: (workerId: string) => WorkforceAuditJob | undefined;
  createMerchantAuditRequest: (merchantId: string) => WorkforceAuditJob;
  adminForceAssignDelivery: (jobId: string, workerId: string) => void;
  adminReassignDelivery: (jobId: string, workerId: string) => void;
}

function syncOrder(orderId: string, step: WorkforceDeliveryJob["workflowStep"]) {
  const target = orderStatusForWorkflowStep(step);
  if (!target) return;
  const orders = useOrdersStore.getState();
  const order = orders.getOrder(orderId);
  if (!order || order.status === target) return;
  orders.syncToStatus(orderId, target);
}

function pushNotification(
  list: WorkforceNotification[],
  title: string,
  body: string,
): WorkforceNotification[] {
  return [
    {
      id: `ntf-${Date.now()}`,
      title,
      body,
      createdAt: new Date().toISOString(),
      read: false,
    },
    ...list,
  ];
}

export const useWorkforceStore = create<WorkforceState>()(
  persist(
    (set, get) => ({
      online: true,
      onboardingByUser: {},
      deliveryJobs: buildSeedDeliveryJobs(),
      auditJobs: buildSeedAuditJobs(),
      earnings: seedEarnings(),
      purchasingCard: seedPurchasingCard("user-courier-1"),
      notifications: [
        {
          id: "ntf-welcome",
          title: "Welcome to Munch Hop Workforce",
          body: "Go online to see jobs in Jackson Heights.",
          createdAt: new Date().toISOString(),
          read: false,
        },
      ],
      completedJobCount: 12,
      setOnline: (online) => set({ online }),
      getOnboarding: (userId) => {
        const existing = get().onboardingByUser[userId];
        if (existing) return existing;
        let fresh = defaultOnboardingForUser(userId);
        if (userId === "user-courier-1") {
          fresh = {
            ...fresh,
            firstName: "Jordan",
            lastName: "Lee",
            email: "jordan@munchhop.demo",
            phone: "+1 (212) 555-0198",
            jobCategories: ["delivery"],
            agreementAccepted: true,
            approvalStatus: "approved",
            identityVerificationPlaceholder: true,
            phoneVerificationPlaceholder: true,
            submittedAt: "2025-12-01T00:00:00Z",
          };
        }
        if (userId === "user-admin-1") {
          fresh = {
            ...fresh,
            jobCategories: ["delivery", "audit"],
            agreementAccepted: true,
            approvalStatus: "approved",
            submittedAt: "2025-12-01T00:00:00Z",
          };
        }
        if (userId === "user-auditor-1") {
          fresh = {
            ...fresh,
            firstName: "Sam",
            lastName: "Nguyen",
            email: "sam@munchhop.demo",
            jobCategories: ["audit"],
            agreementAccepted: true,
            approvalStatus: "approved",
            identityVerificationPlaceholder: true,
            phoneVerificationPlaceholder: true,
            submittedAt: "2025-12-01T00:00:00Z",
          };
        }
        set({
          onboardingByUser: { ...get().onboardingByUser, [userId]: fresh },
        });
        return fresh;
      },
      saveOnboarding: (patch) =>
        set({
          onboardingByUser: {
            ...get().onboardingByUser,
            [patch.userId]: patch,
          },
        }),
      submitOnboarding: (userId) => {
        const current = get().getOnboarding(userId);
        if (!current.agreementAccepted) return;
        set({
          onboardingByUser: {
            ...get().onboardingByUser,
            [userId]: {
              ...current,
              approvalStatus: "approved",
              submittedAt: new Date().toISOString(),
            },
          },
          notifications: pushNotification(
            get().notifications,
            "Onboarding approved (demo)",
            "You can accept delivery and audit jobs.",
          ),
        });
      },
      syncJobsFromOrders: () => {
        const orders = useOrdersStore.getState().orders;
        for (const order of orders) {
          get().upsertDeliveryJobForOrder(order);
        }
      },
      upsertDeliveryJobForOrder: (order) => {
        if (order.status === "cancelled" || order.status === "delivered") return;
        const existing = get().deliveryJobs.find((j) => j.orderId === order.id);
        if (existing) return;
        const job = jobFromCustomerOrder(order);
        set({
          deliveryJobs: [job, ...get().deliveryJobs],
          notifications: pushNotification(
            get().notifications,
            "New delivery job",
            `${order.merchantName} · ${job.dropoffAreaLabel}`,
          ),
        });
        useDispatchStore.getState().publishDeliveryJob(job.id, order.id, order.merchantId);
      },
      acceptDeliveryJob: (jobId, workerId) => {
        const now = new Date().toISOString();
        useDispatchStore.getState().expireStaleOffers(now);
        const lock = useDispatchStore.getState().tryLockJob(jobId, workerId, now);
        if (!lock.ok) {
          const reason =
            lock.reason === "taken" ? "taken" : ("unavailable" as const);
          return { ok: false, reason };
        }
        if (!get().online) return { ok: false, reason: "offline" };
        const onboarding = get().getOnboarding(workerId);
        if (
          onboarding.approvalStatus !== "approved" ||
          !onboarding.jobCategories.includes("delivery")
        ) {
          return { ok: false, reason: "not_approved" };
        }
        const active = get().activeDeliveryForWorker(workerId);
        if (active && active.id !== jobId && active.workflowStep !== "completed") {
          return { ok: false, reason: "busy" };
        }
        const jobs = get().deliveryJobs;
        const job = jobs.find((j) => j.id === jobId);
        if (!job) return { ok: false, reason: "unavailable" };
        if (job.status !== "available" || job.assignedWorkerId) {
          return { ok: false, reason: "taken" };
        }
        const order = useOrdersStore.getState().getOrder(job.orderId);
        const updated: WorkforceDeliveryJob = {
          ...job,
          status: "assigned",
          assignedWorkerId: workerId,
          workflowStep: "accepted",
          customerAddressFull:
            order?.delivery.streetAddress ?? job.customerAddressFull,
          customerInstructions: order?.delivery.instructions,
        };
        set({
          deliveryJobs: jobs.map((j) => (j.id === jobId ? updated : j)),
          notifications: pushNotification(
            get().notifications,
            "Delivery accepted",
            job.merchantName,
          ),
        });
        syncOrder(job.orderId, "accepted");
        const confirmed = useDispatchStore.getState().confirmJobAcceptance(
          jobId,
          workerId,
          now,
        );
        if (!confirmed.ok) {
          return { ok: false, reason: "unavailable" };
        }
        return { ok: true };
      },
      acceptAuditJob: (jobId, workerId) => {
        if (!get().online) return { ok: false, reason: "offline" };
        const onboarding = get().getOnboarding(workerId);
        if (
          onboarding.approvalStatus !== "approved" ||
          !onboarding.jobCategories.includes("audit")
        ) {
          return { ok: false, reason: "not_approved" };
        }
        const job = get().auditJobs.find((j) => j.id === jobId);
        if (!job) return { ok: false, reason: "unavailable" };
        if (
          job.status !== "available" &&
          job.status !== "scheduled"
        ) {
          return { ok: false, reason: "taken" };
        }
        if (job.assignedWorkerId && job.assignedWorkerId !== workerId) {
          return { ok: false, reason: "taken" };
        }
        set({
          auditJobs: get().auditJobs.map((j) =>
            j.id === jobId
              ? { ...j, status: "in_progress", assignedWorkerId: workerId }
              : j,
          ),
        });
        void import("@/stores/use-inventory-store").then(({ useInventoryStore }) => {
          useInventoryStore.getState().ensureAuditSession(jobId, workerId);
        });
        return { ok: true };
      },
      creditAuditEarnings: (jobId, _workerId, payCents) => {
        const earnings = get().earnings;
        set({
          earnings: {
            ...earnings,
            availableBalanceCents: earnings.availableBalanceCents + payCents,
            pendingCents: Math.max(0, earnings.pendingCents - payCents),
            todayCents: earnings.todayCents + payCents,
            weekCents: earnings.weekCents + payCents,
            monthCents: earnings.monthCents + payCents,
            auditIncomeCents: earnings.auditIncomeCents + payCents,
            ledger: [
              {
                id: `earn-audit-${Date.now()}`,
                kind: "audit",
                amountCents: payCents,
                description: `Audit approved ${jobId}`,
                createdAt: new Date().toISOString(),
                referenceId: jobId,
                status: "available",
              },
              ...earnings.ledger,
            ],
          },
          completedJobCount: get().completedJobCount + 1,
        });
      },
      advanceDeliveryStep: (jobId, workerId) => {
        const job = get().deliveryJobs.find((j) => j.id === jobId);
        if (!job || job.assignedWorkerId !== workerId) return;
        const next = nextWorkflowStep(job.workflowStep, {
          purchaseRequired: job.purchaseRequired,
        });
        if (!next) return;
        const workflowStep = next;
        const patch: WorkforceDeliveryJob = {
          ...job,
          workflowStep,
          status:
            workflowStep === "completed"
              ? "delivered"
              : workflowStep === "pickup_confirmed" ||
                  workflowStep === "navigate_customer" ||
                  workflowStep === "at_customer" ||
                  workflowStep === "proof_of_delivery"
                ? "picked_up"
                : job.status,
        };
        set({
          deliveryJobs: get().deliveryJobs.map((j) =>
            j.id === jobId ? patch : j,
          ),
        });
        syncOrder(job.orderId, workflowStep);
      },
      setChecklistItem: (jobId, productId, available) => {
        set({
          deliveryJobs: get().deliveryJobs.map((j) =>
            j.id !== jobId
              ? j
              : {
                  ...j,
                  checklist: j.checklist.map((c) =>
                    c.productId === productId ? { ...c, available } : c,
                  ),
                },
          ),
        });
      },
      requestSubstitution: (jobId, productId) => {
        const job = get().deliveryJobs.find((j) => j.id === jobId);
        if (!job) return;
        set({
          deliveryJobs: get().deliveryJobs.map((j) =>
            j.id === jobId
              ? { ...j, workflowStep: "substitution_requested" }
              : j,
          ),
        });
        useOrdersStore.getState().injectSubstitutionDemo(job.orderId);
        void productId;
      },
      authorizePurchase: (jobId, amountCents) => {
        const job = get().deliveryJobs.find((j) => j.id === jobId);
        if (!job?.assignedWorkerId) return false;
        const result = useFinancialStore
          .getState()
          .requestPurchaseAuthorization(job.assignedWorkerId, job, amountCents);
        if (!result.ok) return false;
        const card = useFinancialStore.getState().getCardForWorker(job.assignedWorkerId);
        set({
          purchasingCard: {
            cardId: card.id,
            lastFour: card.lastFour,
            spendLimitCents: card.periodSpendLimitCents,
            spentThisPeriodCents: card.periodSpentCents,
            reservedForActiveJobCents: amountCents,
            status: card.status === "frozen" ? "frozen" : "active",
          },
          deliveryJobs: get().deliveryJobs.map((j) =>
            j.id === jobId
              ? { ...j, purchasingAuthorized: true, workflowStep: "purchase_authorized" }
              : j,
          ),
        });
        return true;
      },
      uploadReceipt: (jobId) => {
        const job = get().deliveryJobs.find((j) => j.id === jobId);
        const auth = job
          ? useFinancialStore.getState().getActiveAuthorizationForJob(jobId)
          : undefined;
        const txs = useFinancialStore.getState().transactions;
        const tx = auth ? txs.find((t) => t.authorizationId === auth.id) : undefined;
        if (tx) {
          useFinancialStore.getState().saveReceipt(tx.id, {
            amountCents: tx.amountCents,
            photoDataUrl: "demo-receipt-placeholder",
          });
        }
        set({
          deliveryJobs: get().deliveryJobs.map((j) =>
            j.id === jobId
              ? { ...j, receiptUploaded: true, workflowStep: "receipt_uploaded" }
              : j,
          ),
        });
      },
      submitProofOfDelivery: (jobId, input) => {
        const job = get().deliveryJobs.find((j) => j.id === jobId);
        if (!job) return { ok: false, message: "Job not found" };
        if (!input.photoUploaded) {
          return { ok: false, message: "Add a delivery photo (demo)" };
        }
        if (input.pin.trim() !== job.deliveryPin) {
          return { ok: false, message: "Incorrect delivery PIN (demo)" };
        }
        const tipCents = job.tipEstimateCents;
        const totalPay = job.basePayCents + tipCents;
        const earnings = get().earnings;
        const entry = {
          id: `earn-${Date.now()}`,
          kind: "delivery" as const,
          amountCents: totalPay,
          description: `Delivery ${job.orderId}`,
          createdAt: new Date().toISOString(),
          referenceId: job.id,
          status: "available" as const,
        };
        const auth = useFinancialStore.getState().getActiveAuthorizationForJob(jobId);
        if (auth) {
          useFinancialStore.getState().reconcileAuthorization(auth.id);
        }
        set({
          deliveryJobs: get().deliveryJobs.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  workflowStep: "completed",
                  status: "delivered",
                  proofPhotoUploaded: true,
                  deliveryNotes: input.notes,
                }
              : j,
          ),
          earnings: {
            ...earnings,
            availableBalanceCents: earnings.availableBalanceCents + totalPay,
            todayCents: earnings.todayCents + totalPay,
            weekCents: earnings.weekCents + totalPay,
            monthCents: earnings.monthCents + totalPay,
            deliveryIncomeCents: earnings.deliveryIncomeCents + job.basePayCents,
            tipsCents: earnings.tipsCents + tipCents,
            ledger: [entry, ...earnings.ledger],
          },
          purchasingCard: (() => {
            const wid = job.assignedWorkerId;
            if (!wid) return seedPurchasingCard("user-courier-1");
            const fin = useFinancialStore.getState().getCardForWorker(wid);
            return {
              cardId: fin.id,
              lastFour: fin.lastFour,
              spendLimitCents: fin.periodSpendLimitCents,
              spentThisPeriodCents: fin.periodSpentCents,
              reservedForActiveJobCents: 0,
              status: fin.status === "frozen" ? "frozen" : "active",
            };
          })(),
          completedJobCount: get().completedJobCount + 1,
        });
        useFinancialStore.getState().postCourierCompensation(job.orderId, totalPay);
        syncOrder(job.orderId, "completed");
        return { ok: true };
      },
      requestWithdrawal: (amountCents) => {
        const earnings = get().earnings;
        if (amountCents <= 0 || amountCents > earnings.availableBalanceCents) {
          return false;
        }
        set({
          earnings: {
            ...earnings,
            availableBalanceCents: earnings.availableBalanceCents - amountCents,
            pendingCents: earnings.pendingCents + amountCents,
            payouts: [
              {
                id: `pay-${Date.now()}`,
                amountCents,
                status: "pending",
                periodStart: new Date().toISOString(),
                periodEnd: new Date().toISOString(),
              },
              ...earnings.payouts,
            ],
          },
          notifications: pushNotification(
            get().notifications,
            "Withdrawal requested (demo)",
            "Funds typically arrive in 2–3 business days in production.",
          ),
        });
        return true;
      },
      activeDeliveryForWorker: (workerId) =>
        get().deliveryJobs.find(
          (j) =>
            j.assignedWorkerId === workerId &&
            j.workflowStep !== "completed" &&
            j.status !== "delivered" &&
            j.status !== "cancelled",
        ),
      activeAuditForWorker: (workerId) =>
        get().auditJobs.find(
          (j) =>
            j.assignedWorkerId === workerId &&
            j.status === "in_progress",
        ),
      adminForceAssignDelivery: (jobId, workerId) => {
        const job = get().deliveryJobs.find((j) => j.id === jobId);
        if (!job) return;
        const order = useOrdersStore.getState().getOrder(job.orderId);
        const updated: WorkforceDeliveryJob = {
          ...job,
          status: "assigned",
          assignedWorkerId: workerId,
          workflowStep: "accepted",
          customerAddressFull:
            order?.delivery.streetAddress ?? job.customerAddressFull,
          customerInstructions: order?.delivery.instructions,
        };
        set({
          deliveryJobs: get().deliveryJobs.map((j) => (j.id === jobId ? updated : j)),
        });
        syncOrder(job.orderId, "accepted");
      },
      adminReassignDelivery: (jobId, workerId) => {
        useDispatchStore.getState().reassignAssignment(jobId, new Date().toISOString());
        get().adminForceAssignDelivery(jobId, workerId);
        useDispatchStore.getState().confirmJobAcceptance(
          jobId,
          workerId,
          new Date().toISOString(),
        );
      },
      createMerchantAuditRequest: (merchantId) => {
        const merchant = getMerchantById(merchantId);
        const products = getProductsByMerchant(merchantId).slice(0, 8);
        const now = new Date().toISOString();
        const job: WorkforceAuditJob = {
          id: `audit-merchant-${Date.now()}`,
          merchantId,
          merchantName: merchant?.name ?? "Merchant",
          merchantAddress: merchant?.address ?? defaultDeliveryAddress,
          neighborhoodLabel: "Jackson Heights",
          distanceBlocks: merchant?.distanceBlocks ?? 3,
          scheduledAt: now,
          estimatedMinutes: 40,
          basePayCents: dollarsToCents(32),
          verificationType: "stock_count",
          purchaseRequired: false,
          status: "available",
          itemsToVerify: products.length,
          discrepancyCount: 0,
          reviewStatus: "none",
          priorityScore: 72,
          productIds: products.map((p) => p.id),
          createdAt: now,
        };
        set({
          auditJobs: [job, ...get().auditJobs],
          notifications: pushNotification(
            get().notifications,
            "Merchant requested audit",
            `${job.merchantName} inventory verification queued.`,
          ),
        });
        return job;
      },
    }),
    {
      name: storageKeys.workforce,
      merge: (persisted, current) => {
        const saved = persisted as Partial<WorkforceState> | undefined;
        const deliveryById = new Map(
          (saved?.deliveryJobs ?? []).map((j) => [j.id, j]),
        );
        for (const seed of buildSeedDeliveryJobs()) {
          if (!deliveryById.has(seed.id)) deliveryById.set(seed.id, seed);
        }
        const auditById = new Map((saved?.auditJobs ?? []).map((j) => [j.id, j]));
        for (const seed of buildSeedAuditJobs()) {
          const prev = auditById.get(seed.id);
          auditById.set(seed.id, prev ? { ...seed, ...prev, productIds: prev.productIds?.length ? prev.productIds : seed.productIds } : seed);
        }
        return {
          ...current,
          ...saved,
          deliveryJobs: [...deliveryById.values()],
          auditJobs: [...auditById.values()],
        };
      },
    },
  ),
);