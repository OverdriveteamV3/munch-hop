export interface MockAuthorizationResult {
  authorizationId: string;
  status: "authorized";
  message: string;
  lastFour: string;
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Demo payment — never collects real card numbers. */
export async function mockAuthorizePayment(input: {
  amountCents: number;
  paymentMethod: string;
}): Promise<MockAuthorizationResult> {
  await delay(600);
  const id = `auth_${Date.now()}`;
  return {
    authorizationId: id,
    status: "authorized",
    message: `Demo authorization for $${(input.amountCents / 100).toFixed(2)} (${input.paymentMethod})`,
    lastFour: "4242",
  };
}

export async function mockCapturePayment(authorizationId: string): Promise<{ ok: true }> {
  await delay(400);
  void authorizationId;
  return { ok: true };
}