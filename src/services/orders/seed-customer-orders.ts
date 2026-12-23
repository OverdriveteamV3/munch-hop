import { dollarsToCents } from "@/lib/money";
import { calculateOrderTotals } from "@/lib/pricing/calculate-order-totals";
import { defaultDeliveryAddress } from "@/services/demo/jackson-heights-catalog";
import type { CustomerOrder } from "@/types/orders";

export function buildDemoCustomerOrders(): CustomerOrder[] {
  const lines = [
    {
      productId: "prod-jh-8",
      name: "Cheese Slice",
      quantity: 2,
      unitPriceCents: dollarsToCents(3.75),
      imageUrl: "/marketplace/products/pizza.svg",
    },
  ];
  const pricing = calculateOrderTotals({
    items: lines,
    deliveryFeeCents: dollarsToCents(2.49),
    tipCents: dollarsToCents(3),
  });

  const active: CustomerOrder = {
    id: "ord-1001",
    customerId: "user-customer-1",
    merchantId: "merchant-junction-pizza",
    merchantName: "Junction Pizza House",
    merchantAddress: "37-15 Junction Blvd",
    status: "out_for_delivery",
    items: lines,
    pricing,
    delivery: {
      streetAddress: defaultDeliveryAddress,
      contactName: "Alex Rivera",
      contactPhone: "+1 (212) 555-0142",
      contactless: true,
    },
    paymentMethodLabel: "Demo Visa ·••• 4242",
    substitutionProposals: [],
    courier: {
      name: "Jordan Lee",
      avatarInitials: "JL",
      phoneDisplay: "+1 (212) 555-0198",
    },
    createdAt: "2025-12-22T18:30:00Z",
    updatedAt: "2025-12-22T19:00:00Z",
    estimatedDeliveryAt: "2025-12-22T19:05:00Z",
    paymentAuthorizationId: "auth_demo_1001",
  };

  const completedLines = [
    {
      productId: "prod-jh-1",
      name: "Bacon Egg Cheese",
      quantity: 1,
      unitPriceCents: dollarsToCents(5.5),
      imageUrl: "/marketplace/products/sandwich.svg",
    },
  ];
  const completedPricing = calculateOrderTotals({
    items: completedLines,
    deliveryFeeCents: dollarsToCents(1.99),
  });

  const completed: CustomerOrder = {
    id: "ord-1002",
    customerId: "user-customer-1",
    merchantId: "merchant-roosevelt-bodega",
    merchantName: "Roosevelt Bodega",
    merchantAddress: "78-02 Roosevelt Ave",
    status: "delivered",
    items: completedLines,
    pricing: completedPricing,
    delivery: {
      streetAddress: defaultDeliveryAddress,
      contactName: "Alex Rivera",
      contactPhone: "+1 (212) 555-0142",
      contactless: false,
    },
    paymentMethodLabel: "Demo Visa ·••• 4242",
    substitutionProposals: [],
    courier: {
      name: "Jordan Lee",
      avatarInitials: "JL",
      phoneDisplay: "+1 (212) 555-0198",
    },
    createdAt: "2025-12-18T12:10:00Z",
    updatedAt: "2025-12-18T12:45:00Z",
    estimatedDeliveryAt: "2025-12-18T12:40:00Z",
    rating: 5,
    paymentAuthorizationId: "auth_demo_1002",
  };

  return [active, completed];
}