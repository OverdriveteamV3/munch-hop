/**
 * Provider adapter boundary for future Stripe Issuing (or similar).
 * Production must keep authorization decisions server-side.
 */

export interface IssuingAuthorizationRequest {
  cardId: string;
  workerId: string;
  merchantId: string;
  amountCents: number;
  currency: "usd";
  metadata: Record<string, string>;
}

export interface IssuingAuthorizationResult {
  approved: boolean;
  authorizationId?: string;
  declineReason?: string;
  expiresAt?: string;
}

export interface IssuingProvider {
  readonly name: string;
  createAuthorization(
    request: IssuingAuthorizationRequest,
  ): Promise<IssuingAuthorizationResult>;
  captureAuthorization(
    authorizationId: string,
    amountCents: number,
  ): Promise<{ ok: boolean }>;
  releaseAuthorization(authorizationId: string): Promise<{ ok: boolean }>;
  freezeCard(cardId: string): Promise<{ ok: boolean }>;
}

/** Demo adapter — no network, no real cards */
export class MockIssuingProvider implements IssuingProvider {
  readonly name = "mock-issuing-demo";

  async createAuthorization(
    request: IssuingAuthorizationRequest,
  ): Promise<IssuingAuthorizationResult> {
    void request;
    return {
      approved: true,
      authorizationId: `mock_auth_${Date.now()}`,
      expiresAt: new Date(Date.now() + 2 * 60 * 60_000).toISOString(),
    };
  }

  async captureAuthorization(
    authorizationId: string,
    amountCents: number,
  ): Promise<{ ok: boolean }> {
    void authorizationId;
    void amountCents;
    return { ok: true };
  }

  async releaseAuthorization(authorizationId: string): Promise<{ ok: boolean }> {
    void authorizationId;
    return { ok: true };
  }

  async freezeCard(cardId: string): Promise<{ ok: boolean }> {
    void cardId;
    return { ok: true };
  }
}