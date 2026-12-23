"use client";

import { canTransition, nextSimulatorStatuses } from "@/lib/orders/transitions";
import { calculateOrderTotals } from "@/lib/pricing/calculate-order-totals";
import { dollarsToCents } from "@/lib/money";
import { storageKeys } from "@/lib/storage";
import { buildDemoCustomerOrders } from "@/services/orders/seed-customer-orders";
import type { CartItem } from "@/types/domain";
import type {
  CheckoutDraft,
  CustomerOrder,
  CustomerOrderLine,
  SubstitutionProposal,
} from "@/types/orders";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface PlaceOrderInput {
  customerId: string;
  merchantId: string;
  merchantName: string;
  merchantAddress: string;
  items: CartItem[];
  deliveryFeeCents: number;
  discountCents: number;
  delivery: CheckoutDraft;
  paymentAuthorizationId: string;
  paymentMethodLabel: string;
}

interface OrdersState {
  orders: CustomerOrder[];
  placeOrder: (input: PlaceOrderInput) => CustomerOrder;
  getOrder: (id: string) => CustomerOrder | undefined;
  advanceStatus: (id: string, to?: import("@/types/orders").OrderLifecycleStatus) => void;
  syncToStatus: (id: string, target: import("@/types/orders").OrderLifecycleStatus) => void;
  injectSubstitutionDemo: (orderId: string) => void;
  resolveSubstitution: (
    orderId: string,
    lineProductId: string,
    action: "accept" | "reject" | "remove",
  ) => void;
  rateOrder: (orderId: string, rating: number) => void;
  reportIssue: (orderId: string, note: string) => void;
}

function toLines(items: CartItem[]): CustomerOrderLine[] {
  return items.map((i) => ({
    productId: i.productId,
    name: i.name,
    quantity: i.quantity,
    unitPriceCents: dollarsToCents(i.price),
    imageUrl: i.imageUrl,
    specialInstructions: i.specialInstructions,
    substitutionPreference: i.substitutionPreference,
  }));
}

function seedOrders(): CustomerOrder[] {
  return buildDemoCustomerOrders();
}

function patchOrderStatus(
  order: CustomerOrder,
  next: import("@/types/orders").OrderLifecycleStatus,
): CustomerOrder {
  const updated: CustomerOrder = {
    ...order,
    status: next,
    updatedAt: new Date().toISOString(),
  };
  if (next === "courier_assigned" && !order.courier) {
    updated.courier = {
      name: "Jordan Lee",
      avatarInitials: "JL",
      phoneDisplay: "+1 (212) 555-0198",
    };
  }
  if (next === "delivered") {
    updated.estimatedDeliveryAt = new Date().toISOString();
  }
  return updated;
}

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set, get) => ({
      orders: seedOrders(),
      placeOrder: (input) => {
        const lines = toLines(input.items);
        const pricing = calculateOrderTotals({
          items: lines,
          deliveryFeeCents: input.deliveryFeeCents,
          tipCents: input.delivery.tipCents,
          discountCents: input.discountCents,
        });
        const id = `ord_${Date.now()}`;
        const now = new Date().toISOString();
        const eta = new Date(Date.now() + 28 * 60_000).toISOString();
        const order: CustomerOrder = {
          id,
          customerId: input.customerId,
          merchantId: input.merchantId,
          merchantName: input.merchantName,
          merchantAddress: input.merchantAddress,
          status: "payment_authorized",
          items: lines,
          pricing,
          delivery: {
            streetAddress: input.delivery.streetAddress,
            apartmentFloor: input.delivery.apartmentFloor || undefined,
            instructions: input.delivery.deliveryInstructions || undefined,
            contactName: input.delivery.contactName,
            contactPhone: input.delivery.contactPhone,
            contactless: input.delivery.contactless,
          },
          paymentMethodLabel: input.paymentMethodLabel,
          promoCode: input.delivery.promoCode || undefined,
          substitutionProposals: [],
          courier: undefined,
          createdAt: now,
          updatedAt: now,
          estimatedDeliveryAt: eta,
          paymentAuthorizationId: input.paymentAuthorizationId,
        };
        set({ orders: [order, ...get().orders] });
        return order;
      },
      getOrder: (id) => get().orders.find((o) => o.id === id),
      advanceStatus: (id, to) => {
        set({
          orders: get().orders.map((order) => {
            if (order.id !== id) return order;
            const options = nextSimulatorStatuses(order.status);
            const next = to ?? options[0];
            if (!next || !canTransition(order.status, next)) return order;
            return patchOrderStatus(order, next);
          }),
        });
      },
      syncToStatus: (id, target) => {
        let guard = 0;
        while (guard < 20) {
          guard += 1;
          const order = get().getOrder(id);
          if (!order || order.status === target) return;
          const options = nextSimulatorStatuses(order.status);
          if (options.includes(target)) {
            get().advanceStatus(id, target);
            return;
          }
          const next = options[0];
          if (!next) return;
          get().advanceStatus(id, next);
        }
      },
      injectSubstitutionDemo: (orderId) => {
        set({
          orders: get().orders.map((order) => {
            if (order.id !== orderId) return order;
            const line = order.items[0];
            if (!line) return order;
            const proposal: SubstitutionProposal = {
              lineProductId: line.productId,
              originalName: line.name,
              originalUnitPriceCents: line.unitPriceCents,
              replacementProductId: "subst-demo",
              replacementName: `${line.name} (similar item)`,
              replacementUnitPriceCents: line.unitPriceCents + 50,
              status: "pending",
            };
            return {
              ...order,
              status: "substitution_requested",
              substitutionProposals: [proposal],
              updatedAt: new Date().toISOString(),
            };
          }),
        });
      },
      resolveSubstitution: (orderId, lineProductId, action) => {
        set({
          orders: get().orders.map((order) => {
            if (order.id !== orderId) return order;
            const proposals = order.substitutionProposals.map((p) => {
              if (p.lineProductId !== lineProductId) return p;
              if (action === "accept") return { ...p, status: "accepted" as const };
              if (action === "reject") return { ...p, status: "rejected" as const };
              return { ...p, status: "removed" as const };
            });
            let items = [...order.items];
            const proposal = proposals.find(
              (p) => p.lineProductId === lineProductId,
            );
            if (proposal && action === "accept") {
              items = items.map((line) =>
                line.productId === lineProductId
                  ? {
                      ...line,
                      productId: proposal.replacementProductId,
                      name: proposal.replacementName,
                      unitPriceCents: proposal.replacementUnitPriceCents,
                    }
                  : line,
              );
            }
            if (action === "remove") {
              items = items.filter((l) => l.productId !== lineProductId);
            }
            const pricing = calculateOrderTotals({
              items,
              deliveryFeeCents: order.pricing.deliveryFeeCents,
              tipCents: order.pricing.tipCents,
              discountCents: order.pricing.discountCents,
            });
            return {
              ...order,
              items,
              pricing,
              substitutionProposals: proposals,
              status: "shopping_or_preparing",
              updatedAt: new Date().toISOString(),
            };
          }),
        });
      },
      rateOrder: (orderId, rating) => {
        set({
          orders: get().orders.map((o) =>
            o.id === orderId ? { ...o, rating, updatedAt: new Date().toISOString() } : o,
          ),
        });
      },
      reportIssue: (orderId, _note) => {
        void _note;
        const order = get().getOrder(orderId);
        if (!order) return;
        set({
          orders: get().orders.map((o) =>
            o.id === orderId
              ? { ...o, status: "refund_pending", updatedAt: new Date().toISOString() }
              : o,
          ),
        });
      },
    }),
    {
      name: storageKeys.customerOrders,
      merge: (persisted, current) => {
        const saved = persisted as Partial<OrdersState> | undefined;
        const fromStorage = saved?.orders ?? [];
        const seeded = buildDemoCustomerOrders();
        const byId = new Map(fromStorage.map((o) => [o.id, o]));
        for (const demo of seeded) {
          if (!byId.has(demo.id)) byId.set(demo.id, demo);
        }
        const orders = [...byId.values()].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
        return { ...current, ...saved, orders };
      },
    },
  ),
);
