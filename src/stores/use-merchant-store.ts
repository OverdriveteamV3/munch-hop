"use client";

import { dollarsToCents } from "@/lib/money";
import { storageKeys } from "@/lib/storage";
import {
  catalogFromDemoProducts,
  defaultOnboardingForMerchant,
  defaultSettingsForMerchant,
  defaultStaffForMerchant,
} from "@/services/merchant/seed-merchant";
import type {
  MerchantAuditRequest,
  MerchantCatalogProduct,
  MerchantOnboarding,
  MerchantProductModifier,
  MerchantSettings,
  MerchantStaffMember,
} from "@/types/merchant-ops";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useOrdersStore } from "@/stores/use-orders-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";

interface MerchantState {
  onboardingByMerchant: Record<string, MerchantOnboarding>;
  settingsByMerchant: Record<string, MerchantSettings>;
  catalogByMerchant: Record<string, MerchantCatalogProduct[]>;
  staffByMerchant: Record<string, MerchantStaffMember[]>;
  auditRequests: MerchantAuditRequest[];
  notifiedOrderIds: string[];
  auditDisputes: Record<string, string>;
  csvImportPreview: { fileName: string; rows: string[][] } | null;
  getOnboarding: (merchantId: string) => MerchantOnboarding;
  saveOnboarding: (patch: MerchantOnboarding) => void;
  submitOnboarding: (merchantId: string) => void;
  getSettings: (merchantId: string) => MerchantSettings;
  saveSettings: (patch: MerchantSettings) => void;
  getCatalog: (merchantId: string) => MerchantCatalogProduct[];
  upsertProduct: (product: MerchantCatalogProduct) => void;
  archiveProduct: (merchantId: string, productId: string) => void;
  addProduct: (
    merchantId: string,
    input: Omit<MerchantCatalogProduct, "id" | "merchantId" | "archived">,
  ) => string;
  markOrderNotified: (orderId: string) => void;
  acceptOrder: (orderId: string) => void;
  rejectOrder: (orderId: string) => void;
  markOrderPreparing: (orderId: string) => void;
  markOrderReady: (orderId: string) => void;
  requestInventoryAudit: (merchantId: string, notes?: string) => string;
  disputeAuditSubmission: (submissionId: string, note: string) => void;
  setCsvImportPreview: (preview: MerchantState["csvImportPreview"]) => void;
  bulkSetStock: (merchantId: string, productIds: string[], inStock: boolean) => void;
  addStaff: (merchantId: string, member: Omit<MerchantStaffMember, "id">) => void;
  removeStaff: (merchantId: string, staffId: string) => void;
}

function seedMerchantBundle(merchantId: string) {
  return {
    onboarding: defaultOnboardingForMerchant(merchantId),
    settings: defaultSettingsForMerchant(merchantId),
    catalog: catalogFromDemoProducts(merchantId),
    staff: defaultStaffForMerchant(merchantId),
  };
}

export const useMerchantStore = create<MerchantState>()(
  persist(
    (set, get) => ({
      onboardingByMerchant: {
        "merchant-junction-pizza": seedMerchantBundle("merchant-junction-pizza").onboarding,
        "merchant-roosevelt-bodega": seedMerchantBundle("merchant-roosevelt-bodega").onboarding,
      },
      settingsByMerchant: {
        "merchant-junction-pizza": seedMerchantBundle("merchant-junction-pizza").settings,
        "merchant-roosevelt-bodega": seedMerchantBundle("merchant-roosevelt-bodega").settings,
      },
      catalogByMerchant: {
        "merchant-junction-pizza": seedMerchantBundle("merchant-junction-pizza").catalog,
        "merchant-roosevelt-bodega": seedMerchantBundle("merchant-roosevelt-bodega").catalog,
      },
      staffByMerchant: {
        "merchant-junction-pizza": seedMerchantBundle("merchant-junction-pizza").staff,
        "merchant-roosevelt-bodega": seedMerchantBundle("merchant-roosevelt-bodega").staff,
      },
      auditRequests: [],
      notifiedOrderIds: [],
      auditDisputes: {},
      csvImportPreview: null,
      getOnboarding: (merchantId) => {
        const existing = get().onboardingByMerchant[merchantId];
        if (existing) return existing;
        const fresh = defaultOnboardingForMerchant(merchantId);
        set({
          onboardingByMerchant: { ...get().onboardingByMerchant, [merchantId]: fresh },
        });
        return fresh;
      },
      saveOnboarding: (patch) =>
        set({
          onboardingByMerchant: {
            ...get().onboardingByMerchant,
            [patch.merchantId]: patch,
          },
        }),
      submitOnboarding: (merchantId) => {
        const current = get().getOnboarding(merchantId);
        set({
          onboardingByMerchant: {
            ...get().onboardingByMerchant,
            [merchantId]: {
              ...current,
              agreementAccepted: true,
              approvalStatus: "pending",
            },
          },
        });
      },
      getSettings: (merchantId) => {
        const existing = get().settingsByMerchant[merchantId];
        if (existing) return existing;
        const fresh = defaultSettingsForMerchant(merchantId);
        set({
          settingsByMerchant: { ...get().settingsByMerchant, [merchantId]: fresh },
        });
        return fresh;
      },
      saveSettings: (patch) =>
        set({
          settingsByMerchant: {
            ...get().settingsByMerchant,
            [patch.merchantId]: patch,
          },
        }),
      getCatalog: (merchantId) => {
        const existing = get().catalogByMerchant[merchantId];
        if (existing?.length) return existing;
        const catalog = catalogFromDemoProducts(merchantId);
        set({
          catalogByMerchant: { ...get().catalogByMerchant, [merchantId]: catalog },
        });
        return catalog;
      },
      upsertProduct: (product) => {
        const list = get().getCatalog(product.merchantId);
        const next = list.some((p) => p.id === product.id)
          ? list.map((p) => (p.id === product.id ? product : p))
          : [product, ...list];
        set({
          catalogByMerchant: {
            ...get().catalogByMerchant,
            [product.merchantId]: next,
          },
        });
      },
      archiveProduct: (merchantId, productId) => {
        const list = get().getCatalog(merchantId).map((p) =>
          p.id === productId ? { ...p, archived: true, available: false } : p,
        );
        set({
          catalogByMerchant: { ...get().catalogByMerchant, [merchantId]: list },
        });
      },
      addProduct: (merchantId, input) => {
        const id = `prod-merchant-${Date.now()}`;
        const product: MerchantCatalogProduct = {
          ...input,
          id,
          merchantId,
          archived: false,
          modifiers: input.modifiers ?? [],
        };
        get().upsertProduct(product);
        return id;
      },
      markOrderNotified: (orderId) => {
        if (get().notifiedOrderIds.includes(orderId)) return;
        set({ notifiedOrderIds: [...get().notifiedOrderIds, orderId] });
      },
      acceptOrder: (orderId) => {
        const orders = useOrdersStore.getState();
        orders.syncToStatus(orderId, "confirmed");
        orders.syncToStatus(orderId, "finding_courier");
        const order = orders.getOrder(orderId);
        if (order) {
          useWorkforceStore.getState().upsertDeliveryJobForOrder(order);
        }
      },
      rejectOrder: (orderId) => {
        useOrdersStore.getState().syncToStatus(orderId, "cancelled");
      },
      markOrderPreparing: (orderId) => {
        useOrdersStore.getState().syncToStatus(orderId, "shopping_or_preparing");
      },
      markOrderReady: (orderId) => {
        useOrdersStore.getState().syncToStatus(orderId, "purchase_completed");
      },
      requestInventoryAudit: (merchantId, notes) => {
        const job = useWorkforceStore.getState().createMerchantAuditRequest(merchantId);
        const request: MerchantAuditRequest = {
          id: `mar-${job.id}`,
          merchantId,
          requestedAt: job.createdAt,
          status: "requested",
          notes,
        };
        set({ auditRequests: [request, ...get().auditRequests] });
        return job.id;
      },
      disputeAuditSubmission: (submissionId, note) => {
        set({
          auditDisputes: { ...get().auditDisputes, [submissionId]: note },
        });
      },
      setCsvImportPreview: (preview) => set({ csvImportPreview: preview }),
      bulkSetStock: (merchantId, productIds, inStock) => {
        const list = get().getCatalog(merchantId).map((p) =>
          productIds.includes(p.id) ? { ...p, inStock } : p,
        );
        set({
          catalogByMerchant: { ...get().catalogByMerchant, [merchantId]: list },
        });
        for (const id of productIds) {
          const p = list.find((x) => x.id === id);
          if (p) {
            get().upsertProduct(p);
          }
        }
      },
      addStaff: (merchantId, member) => {
        const id = `staff-${Date.now()}`;
        set({
          staffByMerchant: {
            ...get().staffByMerchant,
            [merchantId]: [
              ...(get().staffByMerchant[merchantId] ?? []),
              { ...member, id },
            ],
          },
        });
      },
      removeStaff: (merchantId, staffId) => {
        set({
          staffByMerchant: {
            ...get().staffByMerchant,
            [merchantId]: (get().staffByMerchant[merchantId] ?? []).filter(
              (s) => s.id !== staffId,
            ),
          },
        });
      },
    }),
    {
      name: storageKeys.merchant,
      merge: (persisted, current) => {
        const saved = persisted as Partial<MerchantState> | undefined;
        const onboardingByMerchant = { ...current.onboardingByMerchant };
        for (const id of ["merchant-junction-pizza", "merchant-roosevelt-bodega"]) {
          if (!onboardingByMerchant[id]) {
            onboardingByMerchant[id] = defaultOnboardingForMerchant(id);
          }
        }
        return { ...current, ...saved, onboardingByMerchant };
      },
    },
  ),
);

export function emptyModifier(): MerchantProductModifier {
  return { id: `mod-${Date.now()}`, name: "", priceCents: 0 };
}

export function priceCentsForCatalogProduct(product: MerchantCatalogProduct): number {
  return dollarsToCents(product.price);
}