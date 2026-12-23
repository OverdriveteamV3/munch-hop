"use client";

import { calculateInventoryConfidence } from "@/lib/inventory/confidence";
import { upcForProduct, normalizeUpc } from "@/lib/inventory/upc";
import { dollarsToCents } from "@/lib/money";
import { storageKeys } from "@/lib/storage";
import {
  getProductById,
  getProductsByMerchant,
  inventory as demoInventory,
  products as demoProducts,
} from "@/services/demo";
import type {
  ApprovedInventoryChange,
  AuditSession,
  InventoryRecordOverride,
  PendingInventorySubmission,
  ProductCatalogOverride,
  ProductVerificationDraft,
  StockStatus,
} from "@/types/inventory-audit";
import type { Product } from "@/types/domain";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useWorkforceStore } from "@/stores/use-workforce-store";

interface InventoryState {
  sessions: Record<string, AuditSession>;
  pendingSubmissions: PendingInventorySubmission[];
  approvedHistory: ApprovedInventoryChange[];
  productOverrides: Record<string, ProductCatalogOverride>;
  inventoryOverrides: Record<string, InventoryRecordOverride>;
  auditorStats: Record<
    string,
    { verified: number; submitted: number; approved: number; rejected: number }
  >;
  ensureAuditSession: (auditJobId: string, workerId: string) => AuditSession | null;
  setAuditWorkflowStep: (
    auditJobId: string,
    step: AuditSession["workflowStep"],
  ) => void;
  confirmAuditLocation: (auditJobId: string) => void;
  setCurrentAssignmentIndex: (auditJobId: string, index: number) => void;
  lookupByUpc: (merchantId: string, upc: string) => {
    product: Product | null;
    assignmentIndex: number | null;
  };
  saveVerificationDraft: (
    auditJobId: string,
    draft: Omit<ProductVerificationDraft, "id" | "auditJobId" | "verifiedAt">,
  ) => void;
  submitAuditForReview: (auditJobId: string, workerId: string) => boolean;
  approveSubmission: (submissionId: string, reviewNotes?: string) => void;
  rejectSubmission: (submissionId: string, reviewNotes?: string) => void;
  getMarketplaceProductsForMerchant: (merchantId: string) => Product[];
  getProductConfidence: (productId: string) => ReturnType<typeof calculateInventoryConfidence>;
  getAuditorMetrics: (workerId: string) => {
    verified: number;
    approvalRate: number;
    earningsCents: number;
  };
}

function productIndex(productId: string): number {
  return demoProducts.findIndex((p) => p.id === productId);
}

function mergeProduct(base: Product, override?: ProductCatalogOverride): Product {
  if (!override) return base;
  return {
    ...base,
    name: override.name ?? base.name,
    price: override.price ?? base.price,
    inStock: override.inStock ?? base.inStock,
    quantityAvailable: override.quantityAvailable ?? base.quantityAvailable,
  };
}

export const useInventoryStore = create<InventoryState>()(
  persist(
    (set, get) => ({
      sessions: {},
      pendingSubmissions: [],
      approvedHistory: [],
      productOverrides: {},
      inventoryOverrides: {},
      auditorStats: {},
      ensureAuditSession: (auditJobId, workerId) => {
        const job = useWorkforceStore
          .getState()
          .auditJobs.find((j) => j.id === auditJobId);
        if (!job) return null;
        const existing = get().sessions[auditJobId];
        if (existing) return existing;
        const merchantProducts = getProductsByMerchant(job.merchantId);
        const assignments =
          job.productIds.length > 0
            ? job.productIds.map((productId) => {
                const product = getProductById(productId);
                const idx = productIndex(productId);
                return {
                  productId,
                  upc: product ? upcForProduct(product, idx) : "000000000000",
                  expectedName: product?.name ?? "Unknown",
                  expectedPriceCents: product
                    ? dollarsToCents(product.price)
                    : undefined,
                };
              })
            : merchantProducts.slice(0, Math.min(job.itemsToVerify, 8)).map((p, i) => ({
                productId: p.id,
                upc: upcForProduct(p, productIndex(p.id) + i),
                expectedName: p.name,
                expectedPriceCents: dollarsToCents(p.price),
              }));

        const session: AuditSession = {
          auditJobId,
          workerId,
          workflowStep: "accepted",
          locationConfirmed: false,
          assignments,
          verifications: [],
          currentAssignmentIndex: 0,
          updatedAt: new Date().toISOString(),
        };
        set({ sessions: { ...get().sessions, [auditJobId]: session } });
        return session;
      },
      setAuditWorkflowStep: (auditJobId, step) => {
        const session = get().sessions[auditJobId];
        if (!session) return;
        set({
          sessions: {
            ...get().sessions,
            [auditJobId]: { ...session, workflowStep: step, updatedAt: new Date().toISOString() },
          },
        });
      },
      confirmAuditLocation: (auditJobId) => {
        const session = get().sessions[auditJobId];
        if (!session) return;
        set({
          sessions: {
            ...get().sessions,
            [auditJobId]: {
              ...session,
              locationConfirmed: true,
              workflowStep: "reviewing_products",
              updatedAt: new Date().toISOString(),
            },
          },
        });
      },
      setCurrentAssignmentIndex: (auditJobId, index) => {
        const session = get().sessions[auditJobId];
        if (!session) return;
        set({
          sessions: {
            ...get().sessions,
            [auditJobId]: {
              ...session,
              currentAssignmentIndex: index,
              workflowStep: "scanning",
              updatedAt: new Date().toISOString(),
            },
          },
        });
      },
      lookupByUpc: (merchantId, rawUpc) => {
        const upc = normalizeUpc(rawUpc);
        for (const session of Object.values(get().sessions)) {
          const assignIdx = session.assignments.findIndex(
            (a) => normalizeUpc(a.upc) === upc,
          );
          if (assignIdx >= 0) {
            const assignment = session.assignments[assignIdx];
            if (assignment.productId) {
              const product = get()
                .getMarketplaceProductsForMerchant(merchantId)
                .find((p) => p.id === assignment.productId);
              if (product) return { product, assignmentIndex: assignIdx };
            }
          }
        }
        const products = get().getMarketplaceProductsForMerchant(merchantId);
        for (const p of products) {
          const idx = productIndex(p.id);
          const candidate = normalizeUpc(upcForProduct(p, idx));
          if (candidate === upc) return { product: p, assignmentIndex: null };
        }
        return { product: null, assignmentIndex: null };
      },
      saveVerificationDraft: (auditJobId, draft) => {
        const session = get().sessions[auditJobId];
        if (!session) return;
        const record: ProductVerificationDraft = {
          ...draft,
          id: `ver-${Date.now()}`,
          auditJobId,
          verifiedAt: new Date().toISOString(),
        };
        const verifications = [
          ...session.verifications.filter((v) => v.upc !== record.upc),
          record,
        ];
        const stats = { ...get().auditorStats };
        const workerStats = stats[draft.auditorId] ?? {
          verified: 0,
          submitted: 0,
          approved: 0,
          rejected: 0,
        };
        workerStats.verified += 1;
        stats[draft.auditorId] = workerStats;

        set({
          sessions: {
            ...get().sessions,
            [auditJobId]: {
              ...session,
              verifications,
              workflowStep: "reviewing_products",
              updatedAt: new Date().toISOString(),
            },
          },
          auditorStats: stats,
        });
      },
      submitAuditForReview: (auditJobId, workerId) => {
        const session = get().sessions[auditJobId];
        const job = useWorkforceStore.getState().auditJobs.find((j) => j.id === auditJobId);
        if (!session || !job || session.workerId !== workerId) return false;
        if (session.verifications.length === 0) return false;

        const submission: PendingInventorySubmission = {
          id: `sub-${Date.now()}`,
          auditJobId,
          merchantId: job.merchantId,
          merchantName: job.merchantName,
          auditorId: workerId,
          submittedAt: new Date().toISOString(),
          status: "pending",
          verifications: session.verifications,
        };

        const stats = { ...get().auditorStats };
        const workerStats = stats[workerId] ?? {
          verified: 0,
          submitted: 0,
          approved: 0,
          rejected: 0,
        };
        workerStats.submitted += 1;
        stats[workerId] = workerStats;

        set({
          pendingSubmissions: [submission, ...get().pendingSubmissions],
          sessions: {
            ...get().sessions,
            [auditJobId]: {
              ...session,
              workflowStep: "awaiting_review",
              updatedAt: new Date().toISOString(),
            },
          },
          auditorStats: stats,
        });

        useWorkforceStore.setState({
          auditJobs: useWorkforceStore.getState().auditJobs.map((j) =>
            j.id === auditJobId
              ? {
                  ...j,
                  status: "pending_review",
                  reviewStatus: "pending_admin",
                  discrepancyCount: session.verifications.filter(
                    (v) => v.stockStatus === "out_of_stock",
                  ).length,
                }
              : j,
          ),
        });
        return true;
      },
      approveSubmission: (submissionId, reviewNotes) => {
        const submission = get().pendingSubmissions.find((s) => s.id === submissionId);
        if (!submission || submission.status !== "pending") return;

        const productOverrides = { ...get().productOverrides };
        const inventoryOverrides = { ...get().inventoryOverrides };
        const approvedHistory = [...get().approvedHistory];

        for (const ver of submission.verifications) {
          const productId =
            ver.productId ??
            `prod-new-${ver.upc.slice(-6)}-${submission.merchantId.slice(-4)}`;
          const inStock = !["out_of_stock", "discontinued"].includes(ver.stockStatus);
          const confidence = calculateInventoryConfidence({
            productId,
            lastVerificationAt: ver.verifiedAt,
            successfulPurchases30d: 4,
            outOfStockReports30d: ver.stockStatus === "out_of_stock" ? 2 : 0,
            auditApprovalCount: 1,
            auditRejectionCount: 0,
          });

          productOverrides[productId] = {
            productId,
            merchantId: submission.merchantId,
            name: ver.productName,
            price: ver.currentPriceCents / 100,
            inStock,
            quantityAvailable: ver.estimatedQuantity ?? undefined,
            lastVerifiedAt: ver.verifiedAt,
            confidenceScore: confidence.score,
          };

          const inv = demoInventory.find(
            (i) => i.productId === productId && i.merchantId === submission.merchantId,
          );
          const inventoryId = inv?.id ?? `inv-${productId}`;
          inventoryOverrides[inventoryId] = {
            inventoryId,
            productId,
            merchantId: submission.merchantId,
            quantityOnHand: ver.estimatedQuantity ?? inv?.quantityOnHand ?? 0,
            lastAuditedAt: ver.verifiedAt,
          };

          approvedHistory.push({
            id: `chg-${Date.now()}-${productId}`,
            submissionId,
            productId,
            merchantId: submission.merchantId,
            appliedAt: new Date().toISOString(),
            summary: `${ver.productName} · ${ver.stockStatus} · $${(ver.currentPriceCents / 100).toFixed(2)}`,
          });
        }

        const stats = { ...get().auditorStats };
        const workerStats = stats[submission.auditorId] ?? {
          verified: 0,
          submitted: 0,
          approved: 0,
          rejected: 0,
        };
        workerStats.approved += 1;
        stats[submission.auditorId] = workerStats;

        set({
          pendingSubmissions: get().pendingSubmissions.map((s) =>
            s.id === submissionId
              ? { ...s, status: "approved", reviewNotes }
              : s,
          ),
          productOverrides,
          inventoryOverrides,
          approvedHistory,
          auditorStats: stats,
        });

        const job = useWorkforceStore
          .getState()
          .auditJobs.find((j) => j.id === submission.auditJobId);
        if (job) {
          useWorkforceStore
            .getState()
            .creditAuditEarnings(submission.auditJobId, submission.auditorId, job.basePayCents);
          useWorkforceStore.setState({
            auditJobs: useWorkforceStore.getState().auditJobs.map((j) =>
              j.id === submission.auditJobId
                ? { ...j, status: "completed", reviewStatus: "approved" }
                : j,
            ),
          });
        }
      },
      rejectSubmission: (submissionId, reviewNotes) => {
        const submission = get().pendingSubmissions.find((s) => s.id === submissionId);
        if (!submission) return;
        const stats = { ...get().auditorStats };
        const workerStats = stats[submission.auditorId] ?? {
          verified: 0,
          submitted: 0,
          approved: 0,
          rejected: 0,
        };
        workerStats.rejected += 1;
        stats[submission.auditorId] = workerStats;

        set({
          pendingSubmissions: get().pendingSubmissions.map((s) =>
            s.id === submissionId ? { ...s, status: "rejected", reviewNotes } : s,
          ),
          auditorStats: stats,
        });

        useWorkforceStore.setState({
          auditJobs: useWorkforceStore.getState().auditJobs.map((j) =>
            j.id === submission.auditJobId
              ? { ...j, status: "flagged", reviewStatus: "rejected" }
              : j,
          ),
        });
      },
      getMarketplaceProductsForMerchant: (merchantId) => {
        const base = getProductsByMerchant(merchantId);
        const overrides = get().productOverrides;
        return base.map((p) => mergeProduct(p, overrides[p.id]));
      },
      getProductConfidence: (productId) => {
        const override = get().productOverrides[productId];
        return calculateInventoryConfidence({
          productId,
          lastVerificationAt: override?.lastVerifiedAt,
          successfulPurchases30d: 3,
          outOfStockReports30d: override?.inStock === false ? 2 : 0,
          auditApprovalCount: 2,
          auditRejectionCount: 0,
        });
      },
      getAuditorMetrics: (workerId) => {
        const stats = get().auditorStats[workerId] ?? {
          verified: 0,
          submitted: 0,
          approved: 0,
          rejected: 0,
        };
        const total = stats.approved + stats.rejected;
        const approvalRate = total > 0 ? stats.approved / total : 1;
        const earnings = useWorkforceStore.getState().earnings;
        return {
          verified: stats.verified,
          approvalRate,
          earningsCents: earnings.auditIncomeCents,
        };
      },
    }),
    { name: storageKeys.inventory },
  ),
);

export function stockStatusLabel(status: StockStatus): string {
  return status.replaceAll("_", " ");
}