-- Munch Hop — PostgreSQL extensions (RDS)
-- Apply in a transaction in production migration runners.

BEGIN;

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "citext";
CREATE EXTENSION IF NOT EXISTS "postgis";

COMMENT ON EXTENSION postgis IS 'Geospatial types for delivery zones, merchant locations, worker tracking';

COMMIT;