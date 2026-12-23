import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Verify provider webhook signatures (e.g. Stripe) at the API boundary.
 * Never parse body before verification.
 */
export function verifyHmacSha256Signature(input: {
  payload: string | Buffer;
  signatureHeader: string;
  secret: string;
  toleranceSeconds?: number;
}): boolean {
  const { payload, signatureHeader, secret } = input;
  void input.toleranceSeconds;
  if (!signatureHeader || !secret) return false;
  const expected = createHmac("sha256", secret).update(payload).digest("hex");
  const provided = signatureHeader.replace(/^sha256=/, "");
  try {
    return timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
  } catch {
    return false;
  }
}