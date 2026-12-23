import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  /** When false (default), all payment/issuing adapters stay on mock implementations. */
  FINANCIAL_LIVE_MODE: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
  AWS_REGION: z.string().default("us-east-1"),
  COGNITO_USER_POOL_ID: z.string().optional(),
  COGNITO_APP_CLIENT_ID: z.string().optional(),
  DATABASE_URL: z.string().optional(),
  REDIS_URL: z.string().optional(),
  S3_BUCKET_ASSETS: z.string().optional(),
  S3_BUCKET_RECEIPTS: z.string().optional(),
  SQS_ORDER_EVENTS_URL: z.string().optional(),
  SQS_DISPATCH_URL: z.string().optional(),
  API_GATEWAY_BASE_URL: z.string().optional(),
  WEBSOCKET_API_URL: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  STRIPE_CONNECT_CLIENT_ID: z.string().optional(),
  RATE_LIMIT_REQUESTS_PER_MINUTE: z.coerce.number().default(120),
});

export type ServerEnv = z.infer<typeof envSchema>;

let cached: ServerEnv | null = null;

/** Parses process.env once; safe for server-only imports. */
export function getServerEnv(): ServerEnv {
  if (cached) return cached;
  cached = envSchema.parse(process.env);
  return cached;
}

export function financialLiveModeEnabled(): boolean {
  return getServerEnv().FINANCIAL_LIVE_MODE;
}