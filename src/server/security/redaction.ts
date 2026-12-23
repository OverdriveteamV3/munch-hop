const SENSITIVE_KEYS = new Set([
  "pan",
  "card_number",
  "cvc",
  "cvv",
  "ssn",
  "stripe_secret",
  "password",
  "authorization",
]);

/** Strip sensitive fields before writing activity_logs or support exports. */
export function redactForAudit<T extends Record<string, unknown>>(payload: T): T {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) {
      out[key] = "[REDACTED]";
    } else if (value && typeof value === "object" && !Array.isArray(value)) {
      out[key] = redactForAudit(value as Record<string, unknown>);
    } else {
      out[key] = value;
    }
  }
  return out as T;
}