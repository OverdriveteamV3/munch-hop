# Munch Hop backend architecture (Phase 11)

This document describes the **production-oriented modular backend** intended to run on AWS while the current Next.js app keeps its **existing client-side UI** (Zustand + demo seeds). No live financial services are enabled by default.

## Goals

- Preserve completed customer, merchant, workforce, and admin experiences.
- Introduce a clear **server boundary** (`src/server/`) with typed services, validation, and security contracts.
- Target AWS-managed infrastructure without provisioning resources from this repo.

## High-level topology

```mermaid
flowchart TB
  subgraph clients [Clients]
    Web[Next.js Web App]
    Mobile[Future mobile]
  end

  subgraph edge [AWS Edge]
    APIGW[API Gateway REST]
    WSAPI[API Gateway WebSocket]
    Cognito[AWS Cognito]
  end

  subgraph compute [Compute]
    ECS[ECS Fargate services]
  end

  subgraph data [Data]
    RDS[(RDS PostgreSQL + PostGIS)]
    S3[(S3 assets and receipts)]
    Redis[(ElastiCache Redis)]
    SQS[SQS queues]
  end

  subgraph external [External]
    Stripe[Stripe Payments Connect Issuing]
  end

  Web --> Cognito
  Web --> APIGW
  Web --> WSAPI
  APIGW --> ECS
  WSAPI --> ECS
  ECS --> RDS
  ECS --> S3
  ECS --> Redis
  ECS --> SQS
  ECS --> Stripe
```

## Modular API surface

| Module | Responsibility | Primary tables |
|--------|----------------|----------------|
| Authentication | Cognito JWT verification, session refresh | `users`, `roles`, `user_roles` |
| Customers | Profiles, order history | `customers`, `orders` |
| Merchants | Tenant config, staff | `merchants`, `merchant_staff`, `merchant_locations` |
| Products | Catalog, merchant offers | `products`, `merchant_products`, `product_categories` |
| Inventory | Stock levels, events | `inventory`, `inventory_events` |
| Audits | Field verification workflows | `inventory_audits`, `audit_items` |
| Orders | Checkout, lifecycle | `orders`, `order_items`, `order_events`, `carts` |
| Dispatch | Assignment, offers | `delivery_jobs`, `job_offers` |
| Workforce | Jobs, location updates | `workers`, `worker_locations`, `worker_qualifications` |
| Purchasing cards | Issuing authorizations | `purchasing_cards`, `card_authorizations`, `card_transactions`, `receipts` |
| Payments | Customer payment intents | `payments`, `refunds` |
| Financial ledger | Double-entry postings | `ledger_accounts`, `ledger_entries`, `ledger_postings` |
| Payouts | Merchant/worker settlements | `payouts` |
| Notifications | Email/SMS/push/in-app | `notifications` |
| Administration | Activity, support | `activity_logs`, `support_tickets` |

Implementation files:

- Contracts & Zod validation: `src/server/contracts/`
- Service interfaces & mock default: `src/server/services/`
- Payment adapters (mock default): `src/server/providers/payments/`
- Security helpers: `src/server/security/`
- SQL schema: `db/migrations/`

## Transaction boundaries

- **Orders + payments**: single DB transaction — order row, payment row, `order_events`, idempotency record.
- **Ledger**: append-only `ledger_entries` + balanced `ledger_postings` in one transaction; reject if debits ≠ credits.
- **Dispatch assignment**: `delivery_jobs` row update + `job_offers` + `order_events` under `SELECT … FOR UPDATE` on the job.
- **Inventory apply**: `inventory` update + `inventory_events` + optional `audit_items` approval in one transaction.

## Eventing

| Channel | Use |
|---------|-----|
| SQS `order-events` | Downstream analytics, notifications |
| SQS `dispatch` | Offer fan-out, timeout handling |
| API Gateway WebSocket | Order status, dispatch, worker location (throttled) |

## Security model

See [security.md](./security.md).

## Financial providers

Stripe Payments, Connect, and Issuing adapters live under `src/server/providers/payments/`. **`FINANCIAL_LIVE_MODE` defaults to false** — mocks mirror demo UI behavior.

## Deployment note

This repository does **not** run Terraform/CDK or create billed AWS resources. Deployment runbooks belong in your AWS account after explicit authorization.