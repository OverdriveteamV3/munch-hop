BEGIN;

CREATE TABLE carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
  merchant_id UUID NOT NULL REFERENCES merchants (id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'converted', 'abandoned')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX uq_carts_open_per_merchant
  ON carts (customer_id, merchant_id)
  WHERE status = 'open';

CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id UUID NOT NULL REFERENCES carts (id) ON DELETE CASCADE,
  merchant_product_id UUID NOT NULL REFERENCES merchant_products (id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents >= 0),
  special_instructions TEXT,
  substitution_preference TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cart_id, merchant_product_id)
);

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers (id),
  merchant_id UUID NOT NULL REFERENCES merchants (id),
  delivery_zone_id UUID REFERENCES delivery_zones (id),
  status TEXT NOT NULL,
  merchandise_subtotal_cents INTEGER NOT NULL DEFAULT 0,
  delivery_fee_cents INTEGER NOT NULL DEFAULT 0,
  service_fee_cents INTEGER NOT NULL DEFAULT 0,
  tax_cents INTEGER NOT NULL DEFAULT 0,
  tip_cents INTEGER NOT NULL DEFAULT 0,
  discount_cents INTEGER NOT NULL DEFAULT 0,
  total_cents INTEGER NOT NULL DEFAULT 0,
  delivery_street TEXT NOT NULL,
  delivery_apartment TEXT,
  delivery_instructions TEXT,
  delivery_contact_name TEXT NOT NULL,
  delivery_contact_phone TEXT NOT NULL,
  contactless BOOLEAN NOT NULL DEFAULT false,
  promo_code TEXT,
  payment_intent_provider_ref TEXT,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_customer_id ON orders (customer_id, created_at DESC);
CREATE INDEX idx_orders_merchant_id ON orders (merchant_id, created_at DESC);
CREATE INDEX idx_orders_status ON orders (status);

CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  merchant_product_id UUID REFERENCES merchant_products (id),
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents >= 0),
  special_instructions TEXT,
  substitution_preference TEXT
);

CREATE INDEX idx_order_items_order_id ON order_items (order_id);

CREATE TABLE order_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  actor_user_id UUID REFERENCES users (id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_order_events_order_id ON order_events (order_id, created_at DESC);

CREATE TABLE delivery_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL UNIQUE REFERENCES orders (id) ON DELETE CASCADE,
  merchant_id UUID NOT NULL REFERENCES merchants (id),
  status TEXT NOT NULL,
  workflow_step TEXT NOT NULL,
  assigned_worker_id UUID REFERENCES workers (id),
  base_pay_cents INTEGER NOT NULL DEFAULT 0,
  tip_estimate_cents INTEGER NOT NULL DEFAULT 0,
  purchase_required BOOLEAN NOT NULL DEFAULT false,
  dropoff_area_label TEXT,
  distance_blocks INTEGER,
  estimated_minutes INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_delivery_jobs_status ON delivery_jobs (status);
CREATE INDEX idx_delivery_jobs_worker ON delivery_jobs (assigned_worker_id);

CREATE TABLE job_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  delivery_job_id UUID NOT NULL REFERENCES delivery_jobs (id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES workers (id) ON DELETE CASCADE,
  offer_status TEXT NOT NULL CHECK (offer_status IN ('offered', 'accepted', 'declined', 'expired')),
  offered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  responded_at TIMESTAMPTZ,
  UNIQUE (delivery_job_id, worker_id)
);

CREATE INDEX idx_job_offers_worker ON job_offers (worker_id, offered_at DESC);

CREATE TABLE worker_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID NOT NULL REFERENCES workers (id) ON DELETE CASCADE,
  geom GEOGRAPHY(POINT, 4326) NOT NULL,
  accuracy_meters REAL,
  heading_degrees REAL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_worker_locations_worker_time
  ON worker_locations (worker_id, recorded_at DESC);
CREATE INDEX idx_worker_locations_geom ON worker_locations USING GIST (geom);

COMMIT;