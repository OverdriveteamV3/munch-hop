import { financialLiveModeEnabled } from "@/server/config/env";

export interface ConnectOnboardRequest {
  merchantId: string;
  returnUrl: string;
  refreshUrl: string;
}

export interface ConnectOnboardResult {
  accountId: string;
  onboardingUrl: string;
}

export interface StripeConnectAdapter {
  readonly name: string;
  createOnboardingLink(request: ConnectOnboardRequest): Promise<ConnectOnboardResult>;
  transferToMerchant(input: {
    connectAccountId: string;
    amountCents: number;
    idempotencyKey: string;
  }): Promise<{ transferId: string }>;
}

export class MockStripeConnectAdapter implements StripeConnectAdapter {
  readonly name = "mock-stripe-connect";

  async createOnboardingLink(
    request: ConnectOnboardRequest,
  ): Promise<ConnectOnboardResult> {
    return {
      accountId: `acct_mock_${request.merchantId.slice(0, 8)}`,
      onboardingUrl: "https://connect.stripe.com/setup/mock",
    };
  }

  async transferToMerchant(input: {
    connectAccountId: string;
    amountCents: number;
    idempotencyKey: string;
  }): Promise<{ transferId: string }> {
    void input;
    return { transferId: "tr_mock" };
  }
}

export class StripeConnectAdapterLive implements StripeConnectAdapter {
  readonly name = "stripe-connect-live";

  async createOnboardingLink(request: ConnectOnboardRequest): Promise<ConnectOnboardResult> {
    void request;
    if (!financialLiveModeEnabled()) {
      throw new Error("Live Stripe Connect is disabled.");
    }
    throw new Error("Stripe Connect live adapter not wired in this repository snapshot.");
  }

  async transferToMerchant(): Promise<{ transferId: string }> {
    if (!financialLiveModeEnabled()) {
      throw new Error("Live Stripe Connect is disabled.");
    }
    throw new Error("Stripe Connect live adapter not wired in this repository snapshot.");
  }
}