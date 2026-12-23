BEGIN;

CREATE TABLE inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_product_id UUID NOT NULL UNIQUE REFERENCES merchant_products (id) ON DELETE CASCADE,
  quantity_on_hand INTEGER NOT NULL DEFAULT 0,
  par_level INTEGER,
  last_verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE inventory_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_product_id UUID NOT NULL REFERENCES merchant_products (id) ON DELETE CASCADE,
  event_type TEXT NOT NULL
    CHECK (event_type IN ('adjustment', 'sale', 'restock', 'audit_apply', 'waste', 'sync')),
  quantity_delta INTEGER NOT NULL,
  reference_type TEXT,
  reference_id UUID,
  actor_user_id UUID REFERENCES users (id),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_inventory_events_merchant_product
  ON inventory_events (merchant_product_id, created_at DESC);

CREATE TABLE inventory_audits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants (id) ON DELETE CASCADE,
  worker_id UUID REFERENCES workers (id),
  status TEXT NOT NULL DEFAULT 'scheduled'
    CHECK (status IN ('scheduled', 'in_progress', 'pending_review', 'approved', 'rejected', 'cancelled')),
  verification_type TEXT NOT NULL DEFAULT 'full_shelf',
  scheduled_for TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ,
  reviewed_by_user_id UUID REFERENCES users (id),
  review_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_inventory_audits_merchant_id ON inventory_audits (merchant_id);
CREATE INDEX idx_inventory_audits_status ON inventory_audits (status);

CREATE TABLE audit_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inventory_audit_id UUID NOT NULL REFERENCES inventory_audits (id) ON DELETE CASCADE,
  merchant_product_id UUID REFERENCES merchant_products (id),
  upc TEXT,
  product_name TEXT NOT NULL,
  expected_price_cents INTEGER,
  observed_price_cents INTEGER,
  stock_status TEXT,
  estimated_quantity INTEGER,
  shelf_photo_s3_key TEXT,
  product_photo_s3_key TEXT,
  notes TEXT,
  verified_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_items_audit_id ON audit_items (inventory_audit_id);

COMMIT;