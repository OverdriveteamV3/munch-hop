import type {
  PurchaseAuthorization,
  PurchaseTransaction,
  WorkerPurchasingCard,
} from "@/types/financial";

export function seedCourierCard(workerId: string, cardholderName: string): WorkerPurchasingCard {
  return {
    id: "card-401",
    workerId,
    cardholderName,
    maskedPan: "•••• •••• •••• 4821",
    lastFour: "4821",
    status: "active",
    periodSpendLimitCents: 50_000,
    periodSpentCents: 14_235,
    providerLabel: "Munch Hop Demo Issuing (not Stripe)",
  };
}

export function seedDemoAuthorization(): PurchaseAuthorization | null {
  return null;
}

export function seedDemoTransactions(): PurchaseTransaction[] {
  return [
    {
      id: "ptx-9001",
      authorizationId: "auth-seed",
      cardId: "card-401",
      workerId: "user-courier-1",
      merchantName: "Junction Pizza House",
      amountCents: 1645,
      createdAt: "2025-12-22T18:55:00Z",
      demoLabel: "DEMO — not a real charge",
    },
  ];
}