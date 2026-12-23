BEGIN;

CREATE TABLE delivery_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  boundary GEOGRAPHY(POLYGON, 4326),
  center GEOGRAPHY(POINT, 4326),
  max_walking_blocks INTEGER NOT NULL DEFAULT 8,
  delivery_fee_cents INTEGER NOT NULL DEFAULT 0 CHECK (delivery_fee_cents >= 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  operating_hours_label TEXT,
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_delivery_zones_active ON delivery_zones (is_active) WHERE is_active;
CREATE INDEX idx_delivery_zones_boundary ON delivery_zones USING GIST (boundary);

ALTER TABLE customers
  ADD CONSTRAINT fk_customers_default_zone
  FOREIGN KEY (default_delivery_zone_id) REFERENCES delivery_zones (id);

ALTER TABLE workers
  ADD CONSTRAINT fk_workers_home_zone
  FOREIGN KEY (home_zone_id) REFERENCES delivery_zones (id);

CREATE TABLE merchants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  legal_name TEXT NOT NULL,
  display_name TEXT NOT NULL,
  slug CITEXT NOT NULL UNIQUE,
  operating_model TEXT NOT NULL DEFAULT 'direct_integration'
    CHECK (operating_model IN ('direct_integration', 'assisted_shopping', 'marketplace_only')),
  zone_id UUID REFERENCES delivery_zones (id),
  commission_bps INTEGER NOT NULL DEFAULT 0 CHECK (commission_bps >= 0 AND commission_bps <= 10000),
  is_active BOOLEAN NOT NULL DEFAULT true,
  stripe_connect_account_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_merchants_zone_id ON merchants (zone_id);
CREATE INDEX idx_merchants_active ON merchants (is_active) WHERE is_active;

CREATE TABLE merchant_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants (id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'primary',
  street_address TEXT NOT NULL,
  city TEXT NOT NULL,
  region TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  country_code CHAR(2) NOT NULL DEFAULT 'US',
  geom GEOGRAPHY(POINT, 4326),
  is_primary BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX uq_merchant_locations_primary
  ON merchant_locations (merchant_id)
  WHERE is_primary;

CREATE INDEX idx_merchant_locations_geom ON merchant_locations USING GIST (geom);

CREATE TABLE merchant_staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants (id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  staff_role TEXT NOT NULL CHECK (staff_role IN ('owner', 'manager', 'clerk')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (merchant_id, user_id)
);

CREATE INDEX idx_merchant_staff_merchant_id ON merchant_staff (merchant_id);

CREATE TABLE product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug CITEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  parent_id UUID REFERENCES product_categories (id),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  upc TEXT,
  name TEXT NOT NULL,
  brand TEXT,
  category_id UUID REFERENCES product_categories (id),
  default_image_url TEXT,
  unit_label TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX uq_products_upc ON products (upc) WHERE upc IS NOT NULL;

CREATE TABLE merchant_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants (id) ON DELETE CASCADE,
  product_id UUID REFERENCES products (id),
  sku TEXT,
  name TEXT NOT NULL,
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  is_available BOOLEAN NOT NULL DEFAULT true,
  substitution_allowed BOOLEAN NOT NULL DEFAULT true,
  image_url TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (merchant_id, sku)
);

CREATE INDEX idx_merchant_products_merchant_id ON merchant_products (merchant_id);
CREATE INDEX idx_merchant_products_product_id ON merchant_products (product_id);

COMMIT;