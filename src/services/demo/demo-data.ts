import type {
  AuditJob,
  DeliveryJob,
  DeliveryZone,
  InventoryItem,
  Merchant,
  Order,
  Product,
  PurchasingCard,
  Payout,
  Transaction,
  User,
} from "@/types/domain";

import {
  defaultDeliveryAddress,
  jacksonHeightsMerchants,
  jacksonHeightsProducts,
} from "./jackson-heights-catalog";

export const deliveryZones: DeliveryZone[] = [
  {
    id: "zone-jackson-heights",
    name: "Jackson Heights",
    centerLat: 40.7557,
    centerLng: -73.8831,
    radiusBlocks: 8,
    isActive: true,
  },
];

export const demoUsers: User[] = [
  {
    id: "user-customer-1",
    email: "alex@example.com",
    firstName: "Alex",
    lastName: "Rivera",
    phone: "+1 (212) 555-0142",
    role: "customer",
    createdAt: "2025-11-01T10:00:00Z",
  },
  {
    id: "user-courier-1",
    email: "jordan@example.com",
    firstName: "Jordan",
    lastName: "Lee",
    phone: "+1 (212) 555-0198",
    role: "courier",
    createdAt: "2025-10-15T10:00:00Z",
  },
  {
    id: "user-auditor-1",
    email: "sam@example.com",
    firstName: "Sam",
    lastName: "Park",
    phone: "+1 (212) 555-0177",
    role: "auditor",
    createdAt: "2025-10-20T10:00:00Z",
  },
  {
    id: "user-merchant-1",
    email: "owner@cornerbodega.nyc",
    firstName: "Miguel",
    lastName: "Santos",
    phone: "+1 (212) 555-0111",
    role: "merchant",
    merchantId: "merchant-junction-pizza",
    createdAt: "2025-09-01T10:00:00Z",
  },
  {
    id: "user-admin-1",
    email: "admin@munchhop.com",
    firstName: "Casey",
    lastName: "Nguyen",
    phone: "+1 (212) 555-0100",
    role: "admin",
    createdAt: "2025-08-01T10:00:00Z",
  },
];

export const merchants: Merchant[] = jacksonHeightsMerchants;

export const products: Product[] = jacksonHeightsProducts;

export const inventory: InventoryItem[] = products.map((p, i) => ({
  id: `inv-${p.id}`,
  merchantId: p.merchantId,
  productId: p.id,
  sku: `SKU-${1000 + i}`,
  quantityOnHand: 12 + i * 3,
  reorderLevel: 8,
  lastAuditedAt: "2025-12-20T14:00:00Z",
}));

export const orders: Order[] = [
  {
    id: "ord-1001",
    customerId: "user-customer-1",
    merchantId: "merchant-junction-pizza",
    merchantName: "Junction Pizza House",
    status: "out_for_delivery",
    items: [
      { productId: "prod-jh-8", name: "Cheese Slice", price: 3.75, quantity: 2 },
      { productId: "prod-jh-8", name: "Cheese Slice", price: 3.75, quantity: 1 },
    ],
    subtotal: 12.75,
    deliveryFee: 2.49,
    tax: 1.21,
    total: 16.45,
    deliveryAddress: defaultDeliveryAddress,
    createdAt: "2025-12-22T18:30:00Z",
    estimatedDeliveryAt: "2025-12-22T19:05:00Z",
  },
  {
    id: "ord-1002",
    customerId: "user-customer-1",
    merchantId: "merchant-roosevelt-bodega",
    merchantName: "Roosevelt Bodega",
    status: "delivered",
    items: [
      {
        productId: "prod-jh-1",
        name: "Bacon Egg Cheese",
        price: 5.5,
        quantity: 1,
      },
    ],
    subtotal: 9.5,
    deliveryFee: 1.99,
    tax: 0.91,
    total: 12.4,
    deliveryAddress: defaultDeliveryAddress,
    createdAt: "2025-12-18T12:10:00Z",
  },
];

export const deliveryJobs: DeliveryJob[] = [
  {
    id: "job-del-201",
    orderId: "ord-1001",
    merchantName: "Junction Pizza House",
    customerAddress: defaultDeliveryAddress,
    payout: 6.5,
    distanceBlocks: 3,
    status: "assigned",
    createdAt: "2025-12-22T18:45:00Z",
  },
  {
    id: "job-del-202",
    orderId: "ord-pending",
    merchantName: "Panadería La Espiga",
    customerAddress: "37-65 82nd St",
    payout: 5.25,
    distanceBlocks: 2,
    status: "available",
    createdAt: "2025-12-22T19:00:00Z",
  },
];

export const auditJobs: AuditJob[] = [
  {
    id: "job-aud-301",
    merchantId: "merchant-roosevelt-bodega",
    merchantName: "Roosevelt Bodega",
    scheduledAt: "2025-12-23T10:00:00Z",
    status: "scheduled",
    itemsToVerify: 24,
    discrepancyCount: 0,
  },
  {
    id: "job-aud-302",
    merchantId: "merchant-night-owl-jackson",
    merchantName: "Night Owl Jackson",
    scheduledAt: "2025-12-21T16:00:00Z",
    status: "completed",
    itemsToVerify: 18,
    discrepancyCount: 1,
  },
];

export const purchasingCards: PurchasingCard[] = [
  {
    id: "card-401",
    userId: "user-auditor-1",
    lastFour: "4821",
    spendLimit: 500,
    spentThisPeriod: 142.35,
    status: "active",
    expiresAt: "2026-06-30T00:00:00Z",
  },
];

export const transactions: Transaction[] = [
  {
    id: "txn-501",
    type: "order",
    amount: 16.45,
    currency: "USD",
    description: "Order ord-1001 — Junction Pizza House",
    createdAt: "2025-12-22T18:30:00Z",
    referenceId: "ord-1001",
  },
  {
    id: "txn-502",
    type: "payout",
    amount: 128.4,
    currency: "USD",
    description: "Weekly courier payout",
    createdAt: "2025-12-20T09:00:00Z",
  },
];

export const payouts: Payout[] = [
  {
    id: "pay-601",
    userId: "user-courier-1",
    amount: 128.4,
    status: "paid",
    periodStart: "2025-12-13T00:00:00Z",
    periodEnd: "2025-12-19T23:59:59Z",
    paidAt: "2025-12-20T09:00:00Z",
  },
  {
    id: "pay-602",
    userId: "user-courier-1",
    amount: 94.75,
    status: "pending",
    periodStart: "2025-12-20T00:00:00Z",
    periodEnd: "2025-12-26T23:59:59Z",
  },
];

export const demoData = {
  deliveryZones,
  demoUsers,
  merchants,
  products,
  inventory,
  orders,
  deliveryJobs,
  auditJobs,
  purchasingCards,
  transactions,
  payouts,
} as const;

export function getMerchantById(id: string): Merchant | undefined {
  return merchants.find((m) => m.id === id);
}

export function getProductsByMerchant(merchantId: string): Product[] {
  return products.filter((p) => p.merchantId === merchantId);
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function getUserByRole(role: User["role"]): User {
  const user = demoUsers.find((u) => u.role === role);
  if (!user) throw new Error(`No demo user for role: ${role}`);
  return user;
}

export function getUserById(id: string): User | undefined {
  return demoUsers.find((u) => u.id === id);
}