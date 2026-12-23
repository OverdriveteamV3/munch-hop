import { merchants, demoUsers } from "@/services/demo";
import type {
  AdminZoneConfig,
  MerchantAdminProfile,
  PlatformSettings,
  SupportTicket,
  WorkerAdminProfile,
} from "@/types/admin-platform";

export function seedPlatformSettings(): PlatformSettings {
  return {
    brandName: "Munch Hop",
    primaryColor: "#7C00FF",
    serviceFeePercent: 5,
    merchantCommissionPercent: 8,
    minOrderCents: 800,
    deliveryBaseFeeCents: 199,
    courierBasePayCents: 850,
    auditBasePayCents: 3200,
    rolePermissionNotes:
      "Demo UI only — switching roles in the customer account panel is not secure access control.",
  };
}

export function seedZoneConfigs(): AdminZoneConfig[] {
  return [
    {
      id: "zone-jackson-heights",
      name: "Jackson Heights",
      serviceAreaLabel: "37th Ave corridor · 8-block walking radius",
      maxWalkingBlocks: 8,
      eightBlockTarget: true,
      operatingHours: "07:00 – 23:00",
      deliveryFeeCents: 249,
      isActive: true,
      centerLat: 40.7557,
      centerLng: -73.8831,
      activeMerchants: merchants.filter((m) => m.isOpen).length,
      activeWorkers: 3,
    },
  ];
}

export function seedMerchantProfiles(): Record<string, MerchantAdminProfile> {
  const map: Record<string, MerchantAdminProfile> = {};
  for (const m of merchants) {
    map[m.id] = {
      merchantId: m.id,
      approvalStatus: "approved",
      commissionPercent: 8,
      operatingModel:
        m.id === "merchant-junction-pizza" ? "assisted_shopping" : "direct_integration",
    };
  }
  return map;
}

export function seedWorkerProfiles(): Record<string, WorkerAdminProfile> {
  const workers = demoUsers.filter((u) =>
    ["courier", "auditor"].includes(u.role),
  );
  const map: Record<string, WorkerAdminProfile> = {};
  for (const w of workers) {
    map[w.id] = {
      workerId: w.id,
      suspended: false,
      verificationPlaceholder: true,
    };
  }
  return map;
}

export function seedSupportTickets(): SupportTicket[] {
  const now = "2025-12-23T10:00:00Z";
  return [
    {
      id: "tkt-1001",
      subject: "Missing item from order ord-1001",
      category: "customer",
      status: "open",
      relatedOrderId: "ord-1001",
      assignee: undefined,
      notes: [
        {
          at: now,
          body: "Customer reports one slice missing from bag.",
          internal: false,
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "tkt-1002",
      subject: "Menu price mismatch",
      category: "merchant",
      status: "in_progress",
      assignee: "Casey N.",
      notes: [
        {
          at: now,
          body: "POS shows $4.50, marketplace $4.25 — audit pending.",
          internal: true,
        },
      ],
      createdAt: "2025-12-22T16:00:00Z",
      updatedAt: now,
    },
    {
      id: "tkt-1003",
      subject: "Card authorization declined at bodega",
      category: "worker",
      status: "open",
      notes: [],
      createdAt: "2025-12-22T20:00:00Z",
      updatedAt: "2025-12-22T20:00:00Z",
    },
  ];
}