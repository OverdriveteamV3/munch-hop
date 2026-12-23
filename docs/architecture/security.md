# Security design

## Authentication

- **AWS Cognito** issues JWT access tokens for users.
- API Gateway JWT authorizer (or ECS middleware) validates issuer, audience, and expiry.
- `AuthenticationService.verifyAccessToken` maps `sub` → `users.cognito_sub` and loads `user_roles`.

## Authorization (server-side only)

Helpers in `src/server/security/authorization.ts`:

| Guard | Rule |
|-------|------|
| `requireRole` | Principal must hold at least one allowed role |
| `requireMerchantTenant` | Merchant staff may only access their `merchant_staff.merchant_id` rows; admins bypass |
| `requireCustomerOrderOwnership` | Customers may only read/mutate their own `orders.customer_id` |
| `requireWorkerAssignment` | Couriers may only act on jobs where `delivery_jobs.assigned_worker_id` matches |

Never rely on client-side role checks for mutations.

## Rate limiting

- **API Gateway** usage plans + WAF rate rules for coarse protection.
- **ElastiCache Redis** token bucket per `(principal_id, route)` inside ECS (`rate-limit.ts` stub documents budgets).

## Secrets & configuration

- Load from AWS Secrets Manager / SSM Parameter Store in ECS task definitions.
- Local development uses `.env` (from `.env.example`) — never commit secrets.
- `getServerEnv()` validates shape with Zod at process start.

## Uploads

- Receipt and audit photos use **S3 presigned PUT** URLs (`uploads.ts`).
- Keys are namespaced: `merchants/{id}/audits/...`, `workers/{id}/receipts/...`.
- Short TTL; `Content-Type` enforced.

## Webhooks

- Raw body verification before JSON parse (`webhooks.ts`).
- Stripe: use signing secret from `STRIPE_WEBHOOK_SECRET`.

## Idempotency

- Clients send `Idempotency-Key` header on POST that create money-moving state.
- Store in `idempotency_keys` within the same transaction as the business write.

## Audit logging

- Admin and financial actions call `AdministrationService.writeActivityLog`.
- Payloads pass through `redactForAudit` to strip PAN/CVC/password fields.

## Data residency & PII

- Phone/email in `users`; minimize duplication on order snapshots.
- Display-only card fields in `purchasing_cards.masked_pan` — never store full PAN.