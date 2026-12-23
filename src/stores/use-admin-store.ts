"use client";

import { storageKeys } from "@/lib/storage";
import {
  seedMerchantProfiles,
  seedPlatformSettings,
  seedSupportTickets,
  seedWorkerProfiles,
  seedZoneConfigs,
} from "@/services/admin/seed-admin";
import type {
  AdminActivityEntry,
  AdminZoneConfig,
  MerchantAdminProfile,
  PlatformSettings,
  SupportTicket,
  SupportTicketStatus,
  WorkerAdminProfile,
} from "@/types/admin-platform";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useOrdersStore } from "@/stores/use-orders-store";
import { useWorkforceStore } from "@/stores/use-workforce-store";
import { useMerchantStore } from "@/stores/use-merchant-store";
import { useDispatchStore } from "@/stores/use-dispatch-store";

interface AdminState {
  activityLog: AdminActivityEntry[];
  supportTickets: SupportTicket[];
  platformSettings: PlatformSettings;
  zones: AdminZoneConfig[];
  merchantProfiles: Record<string, MerchantAdminProfile>;
  workerProfiles: Record<string, WorkerAdminProfile>;
  logActivity: (
    action: string,
    targetType: string,
    targetId: string,
    detail?: string,
  ) => void;
  updateTicketStatus: (ticketId: string, status: SupportTicketStatus) => void;
  assignTicket: (ticketId: string, assignee: string) => void;
  addTicketNote: (ticketId: string, body: string, internal: boolean) => void;
  savePlatformSettings: (patch: PlatformSettings) => void;
  saveZone: (zone: AdminZoneConfig) => void;
  setMerchantApproval: (
    merchantId: string,
    approvalStatus: MerchantAdminProfile["approvalStatus"],
  ) => void;
  setMerchantCommission: (merchantId: string, commissionPercent: number) => void;
  setWorkerSuspended: (workerId: string, suspended: boolean) => void;
  assignCourierToJob: (jobId: string, workerId: string) => void;
  reassignCourierOnJob: (jobId: string, workerId: string) => void;
  simulateRefund: (orderId: string) => void;
  cancelOrderAdmin: (orderId: string) => void;
}

function activityId() {
  return `act-${Date.now()}`;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set, get) => ({
      activityLog: [
        {
          id: "act-seed",
          at: "2025-12-23T09:00:00Z",
          actorLabel: "Demo Admin",
          action: "platform.session",
          targetType: "admin",
          targetId: "user-admin-1",
          detail: "Administration console opened (demo).",
        },
      ],
      supportTickets: seedSupportTickets(),
      platformSettings: seedPlatformSettings(),
      zones: seedZoneConfigs(),
      merchantProfiles: seedMerchantProfiles(),
      workerProfiles: seedWorkerProfiles(),
      logActivity: (action, targetType, targetId, detail) => {
        const entry: AdminActivityEntry = {
          id: activityId(),
          at: new Date().toISOString(),
          actorLabel: "Demo Admin",
          action,
          targetType,
          targetId,
          detail,
        };
        set({ activityLog: [entry, ...get().activityLog].slice(0, 200) });
      },
      updateTicketStatus: (ticketId, status) => {
        set({
          supportTickets: get().supportTickets.map((t) =>
            t.id === ticketId
              ? { ...t, status, updatedAt: new Date().toISOString() }
              : t,
          ),
        });
        get().logActivity("support.status", "ticket", ticketId, status);
      },
      assignTicket: (ticketId, assignee) => {
        set({
          supportTickets: get().supportTickets.map((t) =>
            t.id === ticketId
              ? {
                  ...t,
                  assignee,
                  status: "in_progress",
                  updatedAt: new Date().toISOString(),
                }
              : t,
          ),
        });
        get().logActivity("support.assign", "ticket", ticketId, assignee);
      },
      addTicketNote: (ticketId, body, internal) => {
        const at = new Date().toISOString();
        set({
          supportTickets: get().supportTickets.map((t) =>
            t.id === ticketId
              ? {
                  ...t,
                  notes: [...t.notes, { at, body, internal }],
                  updatedAt: at,
                }
              : t,
          ),
        });
        get().logActivity("support.note", "ticket", ticketId, internal ? "internal" : "public");
      },
      savePlatformSettings: (patch) => {
        set({ platformSettings: patch });
        get().logActivity("settings.platform", "settings", "platform", patch.brandName);
      },
      saveZone: (zone) => {
        set({
          zones: get().zones.map((z) => (z.id === zone.id ? zone : z)),
        });
        get().logActivity("zone.update", "zone", zone.id, zone.name);
      },
      setMerchantApproval: (merchantId, approvalStatus) => {
        const prev = get().merchantProfiles[merchantId];
        const profile: MerchantAdminProfile = {
          merchantId,
          commissionPercent: prev?.commissionPercent ?? 8,
          operatingModel: prev?.operatingModel,
          approvalStatus,
        };
        set({
          merchantProfiles: { ...get().merchantProfiles, [merchantId]: profile },
        });
        const onboarding = useMerchantStore.getState().getOnboarding(merchantId);
        useMerchantStore.getState().saveOnboarding({
          ...onboarding,
          approvalStatus:
            approvalStatus === "suspended"
              ? "suspended"
              : approvalStatus === "approved"
                ? "approved"
                : "pending",
        });
        get().logActivity("merchant.approval", "merchant", merchantId, approvalStatus);
      },
      setMerchantCommission: (merchantId, commissionPercent) => {
        const prev = get().merchantProfiles[merchantId];
        if (!prev) return;
        set({
          merchantProfiles: {
            ...get().merchantProfiles,
            [merchantId]: { ...prev, commissionPercent },
          },
        });
        get().logActivity(
          "merchant.commission",
          "merchant",
          merchantId,
          `${commissionPercent}%`,
        );
      },
      setWorkerSuspended: (workerId, suspended) => {
        const prev = get().workerProfiles[workerId] ?? {
          workerId,
          suspended: false,
          verificationPlaceholder: true,
        };
        set({
          workerProfiles: {
            ...get().workerProfiles,
            [workerId]: { ...prev, suspended },
          },
        });
        get().logActivity(
          suspended ? "worker.suspend" : "worker.unsuspend",
          "worker",
          workerId,
        );
      },
      assignCourierToJob: (jobId, workerId) => {
        useWorkforceStore.getState().adminForceAssignDelivery(jobId, workerId);
        get().logActivity("dispatch.assign", "delivery_job", jobId, workerId);
      },
      reassignCourierOnJob: (jobId, workerId) => {
        useWorkforceStore.getState().adminReassignDelivery(jobId, workerId);
        get().logActivity("dispatch.reassign", "delivery_job", jobId, workerId);
      },
      simulateRefund: (orderId) => {
        useOrdersStore.getState().reportIssue(orderId, "Admin refund simulation");
        get().logActivity("order.refund_sim", "order", orderId);
      },
      cancelOrderAdmin: (orderId) => {
        useOrdersStore.getState().syncToStatus(orderId, "cancelled");
        const wf = useWorkforceStore.getState();
        const job = wf.deliveryJobs.find((j) => j.orderId === orderId);
        if (job) {
          useDispatchStore.getState().cancelAssignment(job.id, new Date().toISOString());
        }
        get().logActivity("order.cancel", "order", orderId);
      },
    }),
    { name: storageKeys.admin },
  ),
);