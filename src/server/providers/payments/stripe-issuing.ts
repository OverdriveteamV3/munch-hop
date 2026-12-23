/**
 * Stripe Issuing adapter — wraps the demo issuing boundary used by workforce UI.
 * Live mode remains off unless FINANCIAL_LIVE_MODE=true (not enabled by default).
 */

import {
  MockIssuingProvider,
  type IssuingProvider,
} from "@/services/financial/providers/issuing-provider";
import { financialLiveModeEnabled } from "@/server/config/env";

export interface StripeIssuingAdapter extends IssuingProvider {
  readonly providerLabel: string;
}

export class MockStripeIssuingAdapter implements StripeIssuingAdapter {
  readonly providerLabel = "mock-stripe-issuing";
  private readonly inner = new MockIssuingProvider();

  get name() {
    return this.inner.name;
  }

  createAuthorization(
    request: Parameters<IssuingProvider["createAuthorization"]>[0],
  ) {
    return this.inner.createAuthorization(request);
  }

  captureAuthorization(
    authorizationId: string,
    amountCents: number,
  ) {
    return this.inner.captureAuthorization(authorizationId, amountCents);
  }

  releaseAuthorization(authorizationId: string) {
    return this.inner.releaseAuthorization(authorizationId);
  }

  freezeCard(cardId: string) {
    return this.inner.freezeCard(cardId);
  }
}

export class StripeIssuingAdapterLive implements StripeIssuingAdapter {
  readonly providerLabel = "stripe-issuing-live";
  readonly name = "stripe-issuing-live";

  async createAuthorization(
    request: Parameters<IssuingProvider["createAuthorization"]>[0],
  ) {
    void request;
    if (!financialLiveModeEnabled()) {
      return {
        approved: false,
        declineReason: "Live issuing disabled",
      };
    }
    throw new Error("Stripe Issuing live adapter not wired in this repository snapshot.");
  }

  async captureAuthorization(
    authorizationId: string,
    amountCents: number,
  ): Promise<{ ok: boolean }> {
    void authorizationId;
    void amountCents;
    throw new Error("Stripe Issuing live adapter not wired.");
  }

  async releaseAuthorization(authorizationId: string): Promise<{ ok: boolean }> {
    void authorizationId;
    throw new Error("Stripe Issuing live adapter not wired.");
  }

  async freezeCard(cardId: string): Promise<{ ok: boolean }> {
    void cardId;
    throw new Error("Stripe Issuing live adapter not wired.");
  }
}