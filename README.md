# Munch Hop

Hyperlocal delivery and merchant operations demo built with **Next.js 16** (App Router). Customer, merchant, workforce, and master admin experiences run in the browser with persisted Zustand stores and seeded demo data.

## Local setup (UI)

```bash
npm install
cp .env.example .env.local   # optional — defaults work for demo UI
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Surface | Path |
|---------|------|
| Customer marketplace | `/customer` |
| Merchant portal | `/merchant` |
| Workforce (courier / auditor) | `/workforce` |
| Master administration | `/admin` |

The UI does **not** require a database for local demo use.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Next.js development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm run test` | Vitest (dispatch, schema validation) |
| `npm run db:validate` | Verify SQL migrations define required tables |

## Backend & infrastructure (Phase 11)

Production-oriented backend preparation lives alongside the app **without replacing** existing interfaces:

- **Architecture**: [docs/architecture/README.md](docs/architecture/README.md)
- **Security**: [docs/architecture/security.md](docs/architecture/security.md)
- **PostgreSQL migrations**: [db/migrations/](db/migrations/) (RDS + PostGIS target)
- **Server modules**: `src/server/` — typed services, Zod validation, mock default registry
- **Payment adapters**: `src/server/providers/payments/` — Stripe Payments, Connect, Issuing (**mock default**; `FINANCIAL_LIVE_MODE=false`)

### Optional local database

Install PostgreSQL with PostGIS, set `DATABASE_URL` in `.env.local`, and apply migrations in order (see [db/README.md](db/README.md)).

### AWS target (documentation only)

Intended production stack:

- AWS Cognito, API Gateway (REST + WebSocket)
- ECS Fargate services
- Amazon RDS PostgreSQL + PostGIS
- S3, SQS, ElastiCache

**This repo does not provision AWS resources or deploy without explicit authorization.**

## Project structure

```
src/
  app/           # Routes (customer, merchant, workforce, admin)
  components/    # UI by surface
  stores/        # Zustand client state (current data layer)
  services/demo/ # Seed catalogs and fixtures
  server/        # Future API/service boundary (mocks today)
  lib/           # Domain logic, analytics, dispatch
db/migrations/   # SQL schema
docs/architecture/
```

## License

Private — demo application.