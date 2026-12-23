import { getServerEnv } from "@/server/config/env";

/**
 * Rate limiting design for API Gateway + ElastiCache token bucket.
 * Edge/WAF enforces coarse limits; this documents per-route budgets for ECS handlers.
 */

export interface RateLimitDecision {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtEpochSeconds: number;
}

export function defaultRateLimitBudget(): number {
  return getServerEnv().RATE_LIMIT_REQUESTS_PER_MINUTE;
}

/** In-memory stub for local tests — production uses Redis (ElastiCache). */
export function checkRateLimitStub(
  key: string,
  budget = defaultRateLimitBudget(),
): RateLimitDecision {
  void key;
  return {
    allowed: true,
    limit: budget,
    remaining: budget - 1,
    resetAtEpochSeconds: Math.floor(Date.now() / 1000) + 60,
  };
}