"use client";

import { createJournal, line } from "@/lib/financial/double-entry";
import { storageKeys } from "@/lib/storage";
import { evaluatePurchaseAuthorization } from "@/services/financial/mock-authorization";
import { MockIssuingProvider } from "@/services/financial/providers/issuing-provider";
import {
  seedCourierCard,
  seedDemoTransactions,
} from "@/services/financial/seed-financial";
import type {
  AuthorizationHold,
  LedgerJournalEntry,
  PurchaseAuthorization,
  PurchaseReceipt,
  PurchaseTransaction,
  WorkerPurchasingCard,
} from "@/types/financial";
import type { WorkforceDeliveryJob } from "@/types/workforce";
import { create } from "zustand";
import { persist } from "zustand/middleware";

const issuingProvider = new MockIssuingProvider();

interface FinancialState {
  cards: Record<string, WorkerPurchasingCard>;
  authorizations: PurchaseAuthorization[];
  transactions: PurchaseTransaction[];
  receipts: PurchaseReceipt[];
  holds: AuthorizationHold[];
  ledger: LedgerJournalEntry[];
  declinedAttempts: { id: string; reason: string; at: string; workerId: string }[];
  getCardForWorker: (workerId: string) => WorkerPurchasingCard;
  ensureCard: (workerId: string, cardholderName: string) => void;
  requestPurchaseAuthorization: (
    workerId: string,
    job: WorkforceDeliveryJob,
    amountCents: number,
  ) => { ok: boolean; reason?: string; authorizationId?: string };
  recordSimulatedPurchase: (
    authorizationId: string,
    amountCents: number,
  ) => { ok: boolean; transactionId?: string; reason?: string };
  saveReceipt: (
    transactionId: string,
    input: { photoDataUrl?: string; amountCents: number },
  ) => string;
  reconcileAuthorization: (authorizationId: string) => void;
  reportReceiptDiscrepancy: (receiptId: string, note: string) => void;
  freezeCard: (cardId: string) => void;
  postCustomerPaymentAuthorized: (
    orderId: string,
    amountCents: number,
  ) => void;
  postCustomerPaymentCapture: (orderId: string, amountCents: number) => void;
  postCourierCompensation: (orderId: string, amountCents: number) => void;
  getActiveAuthorizationForJob: (deliveryJobId: string) => PurchaseAuthorization | undefined;
  remainingOnCard: (cardId: string) => number;
}

function purchasesForAuth(authId: string, txs: PurchaseTransaction[]) {
  return txs.filter((t) => t.authorizationId === authId);
}

export const useFinancialStore = create<FinancialState>()(
  persist(
    (set, get) => ({
      cards: {
        "card-401": seedCourierCard("user-courier-1", "Jordan Lee"),
      },
      authorizations: [],
      transactions: seedDemoTransactions(),
      receipts: [],
      holds: [],
      ledger: [],
      declinedAttempts: [],
      getCardForWorker: (workerId) => {
        const found = Object.values(get().cards).find((c) => c.workerId === workerId);
        if (found) return found;
        const created = seedCourierCard(workerId, "Demo Worker");
        set({ cards: { ...get().cards, [created.id]: created } });
        return created;
      },
      ensureCard: (workerId, cardholderName) => {
        const existing = Object.values(get().cards).find((c) => c.workerId === workerId);
        if (existing) return;
        const card = seedCourierCard(workerId, cardholderName);
        set({ cards: { ...get().cards, [card.id]: card } });
      },
      remainingOnCard: (cardId) => {
        const card = get().cards[cardId];
        if (!card) return 0;
        const reserved = get()
          .authorizations.filter((a) => a.cardId === cardId && a.status === "authorized")
          .reduce((s, a) => s + a.remainingAuthorizedCents, 0);
        return card.periodSpendLimitCents - card.periodSpentCents - reserved;
      },
      getActiveAuthorizationForJob: (deliveryJobId) =>
        get().authorizations.find(
          (a) =>
            a.deliveryJobId === deliveryJobId &&
            ["authorized", "partially_captured"].includes(a.status),
        ),
      requestPurchaseAuthorization: (workerId, job, amountCents) => {
        const deliveryJobId = job.id;
        const card = get().getCardForWorker(workerId);
        const decision = evaluatePurchaseAuthorization({
          workerId,
          card,
          job,
          amountCents,
          existingAuthorizations: get().authorizations,
          existingPurchasesTotalCents: get()
            .transactions.filter((t) => t.workerId === workerId && t.authorizationId)
            .reduce((s, t) => s + t.amountCents, 0),
          nowIso: new Date().toISOString(),
        });

        if (!decision.approved) {
          set({
            declinedAttempts: [
              {
                id: `dec-${Date.now()}`,
                reason: decision.reason,
                at: new Date().toISOString(),
                workerId,
              },
              ...get().declinedAttempts,
            ],
          });
          return { ok: false, reason: decision.reason };
        }

        const expiresAt = new Date(Date.now() + 2 * 60 * 60_000).toISOString();
        const auth: PurchaseAuthorization = {
          id: `auth-${Date.now()}`,
          cardId: card.id,
          workerId,
          deliveryJobId,
          orderId: job.orderId,
          merchantId: job.merchantId,
          merchantName: job.merchantName,
          authorizedAmountCents: amountCents,
          capturedAmountCents: 0,
          remainingAuthorizedCents: amountCents,
          status: "authorized",
          expiresAt,
          createdAt: new Date().toISOString(),
        };

        void issuingProvider.createAuthorization({
          cardId: card.id,
          workerId,
          merchantId: job.merchantId,
          amountCents,
          currency: "usd",
          metadata: { orderId: job.orderId, jobId: deliveryJobId },
        });

        const hold: AuthorizationHold = {
          id: `hold-${auth.id}`,
          authorizationId: auth.id,
          amountCents,
          kind: "merchant_purchase",
          createdAt: auth.createdAt,
        };

        set({
          authorizations: [auth, ...get().authorizations],
          holds: [hold, ...get().holds],
          cards: {
            ...get().cards,
            [card.id]: {
              ...card,
              status: "authorized",
              assignmentMerchantId: job.merchantId,
              assignmentMerchantName: job.merchantName,
              assignmentOrderId: job.orderId,
              assignmentJobId: deliveryJobId,
              authorizationExpiresAt: expiresAt,
            },
          },
        });
        return { ok: true, authorizationId: auth.id };
      },
      recordSimulatedPurchase: (authorizationId, amountCents) => {
        const auth = get().authorizations.find((a) => a.id === authorizationId);
        if (!auth) return { ok: false, reason: "Authorization not found" };
        if (auth.status !== "authorized" && auth.status !== "partially_captured") {
          return { ok: false, reason: "Authorization not active" };
        }
        if (amountCents > auth.remainingAuthorizedCents) {
          return { ok: false, reason: "Exceeds approved amount" };
        }
        const tx: PurchaseTransaction = {
          id: `ptx-${Date.now()}`,
          authorizationId,
          cardId: auth.cardId,
          workerId: auth.workerId,
          merchantName: auth.merchantName,
          amountCents,
          createdAt: new Date().toISOString(),
          demoLabel: "DEMO purchase — simulated",
        };
        const remaining = auth.remainingAuthorizedCents - amountCents;
        const captured = auth.capturedAmountCents + amountCents;
        set({
          transactions: [tx, ...get().transactions],
          authorizations: get().authorizations.map((a) =>
            a.id === authorizationId
              ? {
                  ...a,
                  capturedAmountCents: captured,
                  remainingAuthorizedCents: remaining,
                  status: remaining === 0 ? "captured" : "partially_captured",
                }
              : a,
          ),
        });
        return { ok: true, transactionId: tx.id };
      },
      saveReceipt: (transactionId, input) => {
        const tx = get().transactions.find((t) => t.id === transactionId);
        if (!tx) return "";
        const receipt: PurchaseReceipt = {
          id: `rcpt-${Date.now()}`,
          transactionId,
          authorizationId: tx.authorizationId,
          photoDataUrl: input.photoDataUrl,
          merchantName: tx.merchantName,
          amountCents: input.amountCents,
          purchasedAt: tx.createdAt,
          orderReference: tx.authorizationId,
          verificationStatus: "pending",
        };
        set({
          receipts: [receipt, ...get().receipts],
          transactions: get().transactions.map((t) =>
            t.id === transactionId ? { ...t, receiptId: receipt.id } : t,
          ),
        });
        return receipt.id;
      },
      reconcileAuthorization: (authorizationId) => {
        const auth = get().authorizations.find((a) => a.id === authorizationId);
        if (!auth) return;
        const card = get().cards[auth.cardId];
        const totalCaptured = purchasesForAuth(auth.id, get().transactions).reduce(
          (s, t) => s + t.amountCents,
          0,
        );

        const journal = createJournal(
          `lj-${Date.now()}`,
          `Merchant purchase reconcile ${auth.orderId} (demo)`,
          auth.orderId,
          [
            line("expense:merchant_inventory", totalCaptured, 0),
            line("assets:cash", 0, totalCaptured),
          ],
          new Date().toISOString(),
        );

        set({
          authorizations: get().authorizations.map((a) =>
            a.id === authorizationId
              ? { ...a, status: "captured", remainingAuthorizedCents: 0 }
              : a,
          ),
          holds: get().holds.map((h) =>
            h.authorizationId === authorizationId
              ? { ...h, releasedAt: new Date().toISOString() }
              : h,
          ),
          cards: card
            ? {
                ...get().cards,
                [card.id]: {
                  ...card,
                  periodSpentCents: card.periodSpentCents + totalCaptured,
                  status: "inactive",
                  assignmentMerchantId: undefined,
                  assignmentMerchantName: undefined,
                  assignmentOrderId: undefined,
                  assignmentJobId: undefined,
                  authorizationExpiresAt: undefined,
                },
              }
            : get().cards,
          ledger: [journal, ...get().ledger],
        });
      },
      reportReceiptDiscrepancy: (receiptId, note) => {
        set({
          receipts: get().receipts.map((r) =>
            r.id === receiptId
              ? { ...r, verificationStatus: "discrepancy_reported", discrepancyNote: note }
              : r,
          ),
        });
      },
      freezeCard: (cardId) => {
        const card = get().cards[cardId];
        if (!card) return;
        void issuingProvider.freezeCard(cardId);
        set({
          cards: {
            ...get().cards,
            [cardId]: { ...card, status: "frozen" },
          },
        });
      },
      postCustomerPaymentAuthorized: (orderId, amountCents) => {
        const hold: AuthorizationHold = {
          id: `hold-cust-${orderId}`,
          authorizationId: orderId,
          amountCents,
          kind: "customer_payment",
          createdAt: new Date().toISOString(),
        };
        set({ holds: [hold, ...get().holds] });
      },
      postCustomerPaymentCapture: (orderId, amountCents) => {
        const postedAt = new Date().toISOString();
        const platformFee = Math.round(amountCents * 0.08);
        const merchantShare = amountCents - platformFee;
        const journal = createJournal(
          `lj-cap-${orderId}`,
          "Customer payment capture (demo)",
          orderId,
          [
            line("assets:cash", amountCents, 0),
            line("revenue:platform_fees", 0, platformFee),
            line("liabilities:merchant_payable", 0, merchantShare),
          ],
          postedAt,
        );
        set({
          ledger: [journal, ...get().ledger],
          holds: get().holds.map((h) =>
            h.authorizationId === orderId ? { ...h, releasedAt: postedAt } : h,
          ),
        });
      },
      postCourierCompensation: (orderId, amountCents) => {
        const journal = createJournal(
          `lj-courier-${orderId}`,
          "Courier compensation accrual (demo)",
          orderId,
          [
            line("expense:courier_pay", amountCents, 0),
            line("liabilities:worker_earnings", 0, amountCents),
          ],
          new Date().toISOString(),
        );
        set({ ledger: [journal, ...get().ledger] });
      },
    }),
    { name: storageKeys.financial },
  ),
);