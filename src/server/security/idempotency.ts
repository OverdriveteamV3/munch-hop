import { z } from "zod";

export const idempotencyKeyHeader = "Idempotency-Key";

export const idempotencyKeySchema = z
  .string()
  .min(8)
  .max(128)
  .regex(/^[A-Za-z0-9_-]+$/);

/**
 * Persist idempotency_keys row inside the same DB transaction as the mutation.
 */
export interface IdempotencyRecord {
  key: string;
  route: string;
  requestHash: string;
  responseStatus?: number;
  responseBody?: unknown;
}