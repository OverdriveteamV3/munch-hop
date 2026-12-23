export type Role =
  | "customer"
  | "courier"
  | "auditor"
  | "merchant"
  | "admin";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: Role;
  avatarUrl?: string;
  merchantId?: string;
  createdAt: string;
}

export interface DeliveryZone {
  id: string;
  name: string;
  centerLat: number;
  centerLng: number;
  radiusBlocks: number;
  isActive: boolean;
}

export type MarketplaceCategorySlug =
  | "bodegas"
  | "pizza"
  | "groceries"
  | "food-trucks"
  | "delis"
  | "bakeries"
  | "coffee"
  | "snacks"
  | "drinks"
  | "household";

export interface Merchant {
  id: string;
  name: string;
  slug: string;
  /** Display label, e.g. "Bodega" */
  category: string;
  marketplaceCategory: MarketplaceCategorySlug;
  description: string;
  imageUrl: string;
  coverImageUrl: string;
  logoUrl: string;
  rating: number;
  reviewCount: number;
  /** Simulated straight-line blocks from customer address — not walking routes */
  distanceBlocks: number;
  deliveryEtaMin: number;
  deliveryEtaMax: number;
  deliveryFee: number;
  minOrder: number;
  address: string;
  zoneId: string;
  isOpen: boolean;
  popularScore?: number;
}

export type SubstitutionPreference =
  | "allow_substitutions"
  | "contact_me"
  | "no_substitutions";

export interface Product {
  id: string;
  merchantId: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  /** Storefront menu section */
  category: string;
  inStock: boolean;
  unit?: string;
  quantityAvailable?: number;
  isPopular?: boolean;
}

export interface InventoryItem {
  id: string;
  merchantId: string;
  productId: string;
  sku: string;
  quantityOnHand: number;
  reorderLevel: number;
  lastAuditedAt?: string;
}

export interface CartItem {
  productId: string;
  merchantId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  specialInstructions?: string;
  substitutionPreference?: SubstitutionPreference;
}

export interface Cart {
  merchantId: string | null;
  items: CartItem[];
  updatedAt: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  customerId: string;
  merchantId: string;
  merchantName: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  deliveryAddress: string;
  createdAt: string;
  estimatedDeliveryAt?: string;
}

export type DeliveryJobStatus =
  | "available"
  | "assigned"
  | "picked_up"
  | "delivered"
  | "cancelled";

export interface DeliveryJob {
  id: string;
  orderId: string;
  merchantName: string;
  customerAddress: string;
  payout: number;
  distanceBlocks: number;
  status: DeliveryJobStatus;
  createdAt: string;
}

export type AuditJobStatus = "scheduled" | "in_progress" | "completed" | "flagged";

export interface AuditJob {
  id: string;
  merchantId: string;
  merchantName: string;
  scheduledAt: string;
  status: AuditJobStatus;
  itemsToVerify: number;
  discrepancyCount: number;
}

export interface PurchasingCard {
  id: string;
  userId: string;
  lastFour: string;
  spendLimit: number;
  spentThisPeriod: number;
  status: "active" | "frozen" | "expired";
  expiresAt: string;
}

export type TransactionType = "order" | "payout" | "refund" | "fee" | "adjustment";

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: string;
  description: string;
  createdAt: string;
  referenceId?: string;
}

export interface Payout {
  id: string;
  userId: string;
  amount: number;
  status: "pending" | "paid" | "failed";
  periodStart: string;
  periodEnd: string;
  paidAt?: string;
}