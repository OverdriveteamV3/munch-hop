# Database migrations

PostgreSQL schema for Munch Hop production (Amazon RDS + PostGIS). Migrations use:

- UUID primary keys (`gen_random_uuid()`)
- Foreign keys and selective unique indexes
- Integer-cent monetary columns
- `TIMESTAMPTZ` in UTC
- PostGIS `GEOGRAPHY` for zones, merchant locations, and worker positions

## Local apply (optional)

Requires Docker or local Postgres with PostGIS:

```bash
createdb munch_hop_dev
psql "$DATABASE_URL" -f db/migrations/0001_extensions.sql
psql "$DATABASE_URL" -f db/migrations/0002_identity_and_access.sql
# ... through 0007
```

Or concatenate in order:

```bash
cat db/migrations/*.sql | psql "$DATABASE_URL"
```

## Validation (CI / no database required)

```bash
npm run db:validate
```

This checks that every required entity table appears in the SQL migrations.