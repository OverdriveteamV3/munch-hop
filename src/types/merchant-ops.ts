import type { MarketplaceCategorySlug } from "@/types/domain";

export type MerchantOperatingModel = "assisted_shopping" | "direct_integration";

export type MerchantApprovalStatus = "draft" | "pending" | "approved" | "suspended";

export type MerchantKanbanColumn =
  | "new_orders"
  | "accepted"
  | "preparing"
  | "ready_for_pickup"
  | "picked_up"
  | "completed";

export interface MerchantOperatingHours {
  day: string;
  open: string;
  close: string;
  closed?: boolean;
}

export interface MerchantOnboarding {
  merchantId: string;
  businessName: string;
  category: string;
  marketplaceCategory: MarketplaceCategorySlug;
  address: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  logoDataUrl?: string;
  coverDataUrl?: string;
  hours: MerchantOperatingHours[];
  deliveryAvailable: boolean;
  operatingModel: MerchantOperatingModel;
  agreementAccepted: boolean;
  approvalStatus: MerchantApprovalStatus;
}

export interface MerchantProductModifier {
  id: string;
  name: string;
  priceCents: number;
}

export interface MerchantCatalogProduct {
  id: string;
  merchantId: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  upc?: string;
  inStock: boolean;
  available: boolean;
  archived: boolean;
  modifiers: MerchantProductModifier[];
}

export interface MerchantStaffMember {
  id: string;
  name: string;
  role: "owner" | "manager" | "staff";
  pin: string;
}

export interface MerchantSettings {
  merchantId: string;
  notificationsSound: boolean;
  notificationsEmail: boolean;
  storeOpen: boolean;
  integrationWebhookUrl?: string;
}

export interface MerchantAuditRequest {
  id: string;
  merchantId: string;
  requestedAt: string;
  status: "requested" | "active" | "completed";
  notes?: string;
}