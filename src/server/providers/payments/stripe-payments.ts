import { financialLiveModeEnabled } from "@/server/config/env";

export interface PaymentIntentRequest {
  orderId: string;
  amountCents: number;
  currency: "usd";
  customerId: string;
  idempotencyKey: string;
}

export interface PaymentIntentResult {
  providerPaymentIntentId: string;
  clientSecret: string;
}

export interface StripePaymentsAdapter {
  readonly name: string;
  createPaymentIntent(request: PaymentIntentRequest): Promise<PaymentIntentResult>;
}

export class MockStripePaymentsAdapter implements StripePaymentsAdapter {
  readonly name = "mock-stripe-payments";

  async createPaymentIntent(
    request: PaymentIntentRequest,
  ): Promise<PaymentIntentResult> {
    void request;
    return {
      providerPaymentIntentId: `mock_pi_${Date.now()}`,
      clientSecret: "mock_client_secret",
    };
  }
}

/** Live adapter placeholder — requires FINANCIAL_LIVE_MODE=true and STRIPE_SECRET_KEY. */
export class StripePaymentsAdapterLive implements StripePaymentsAdapter {
  readonly name = "stripe-payments-live";

  async createPaymentIntent(request: PaymentIntentRequest): Promise<PaymentIntentResult> {
    void request;
    if (!financialLiveModeEnabled()) {
      throw new Error("Live Stripe Payments is disabled. Set FINANCIAL_LIVE_MODE=true.");
    }
    throw new Error("Stripe Payments live adapter not wired in this repository snapshot.");
  }
}