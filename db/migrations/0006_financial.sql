BEGIN;

CREATE TABLE purchasing_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID NOT NULL REFERENCES workers (id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'mock',
  provider_card_id TEXT,
  masked_pan TEXT NOT NULL,
  last_four CHAR(4) NOT NULL,
  status TEXT NOT NULL,
  period_spend_limit_cents INTEGER NOT NULL DEFAULT 0,
  period_spent_cents INTEGER NOT NULL DEFAULT 0,
  assignment_merchant_id UUID REFERENCES merchants (id),
  assignment_order_id UUID REFERENCES orders (id),
  assignment_job_id UUID REFERENCES delivery_jobs (id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_purchasing_cards_worker ON purchasing_cards (worker_id);

CREATE TABLE card_authorizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchasing_card_id UUID NOT NULL REFERENCES purchasing_cards (id),
  worker_id UUID NOT NULL REFERENCES workers (id),
  delivery_job_id UUID REFERENCES delivery_jobs (id),
  order_id UUID REFERENCES orders (id),
  merchant_id UUID REFERENCES merchants (id),
  authorized_amount_cents INTEGER NOT NULL,
  captured_amount_cents INTEGER NOT NULL DEFAULT 0,
  remaining_authorized_cents INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL,
  provider_authorization_id TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  decline_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_card_authorizations_card ON card_authorizations (purchasing_card_id);
CREATE INDEX idx_card_authorizations_job ON card_authorizations (delivery_job_id);

CREATE TABLE card_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  authorization_id UUID NOT NULL REFERENCES card_authorizations (id),
  purchasing_card_id UUID NOT NULL REFERENCES purchasing_cards (id),
  amount_cents INTEGER NOT NULL,
  provider_transaction_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_transaction_id UUID NOT NULL UNIQUE REFERENCES card_transactions (id) ON DELETE CASCADE,
  authorization_id UUID NOT NULL REFERENCES card_authorizations (id),
  photo_s3_key TEXT,
  merchant_name TEXT NOT NULL,
  amount_cents INTEGER NOT NULL,
  purchased_at TIMESTAMPTZ NOT NULL,
  order_reference TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending',
  discrepancy_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders (id),
  customer_id UUID NOT NULL REFERENCES customers (id),
  provider TEXT NOT NULL DEFAULT 'mock',
  provider_payment_intent_id TEXT,
  amount_cents INTEGER NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_payments_order_id ON payments (order_id);

CREATE TABLE ledger_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  account_type TEXT NOT NULL CHECK (account_type IN ('asset', 'liability', 'revenue', 'expense', 'equity')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE ledger_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  description TEXT NOT NULL,
  reference_type TEXT NOT NULL,
  reference_id UUID NOT NULL,
  posted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by_user_id UUID REFERENCES users (id),
  idempotency_key TEXT UNIQUE
);

CREATE INDEX idx_ledger_entries_reference ON ledger_entries (reference_type, reference_id);

CREATE TABLE ledger_postings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ledger_entry_id UUID NOT NULL REFERENCES ledger_entries (id) ON DELETE CASCADE,
  ledger_account_id UUID NOT NULL REFERENCES ledger_accounts (id),
  debit_cents BIGINT NOT NULL DEFAULT 0 CHECK (debit_cents >= 0),
  credit_cents BIGINT NOT NULL DEFAULT 0 CHECK (credit_cents >= 0),
  merchant_id UUID REFERENCES merchants (id),
  CHECK (
    (debit_cents > 0 AND credit_cents = 0)
    OR (credit_cents > 0 AND debit_cents = 0)
  )
);

CREATE INDEX idx_ledger_postings_entry ON ledger_postings (ledger_entry_id);
CREATE INDEX idx_ledger_postings_account ON ledger_postings (ledger_account_id);

CREATE TABLE payouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payee_type TEXT NOT NULL CHECK (payee_type IN ('merchant', 'worker')),
  merchant_id UUID REFERENCES merchants (id),
  worker_id UUID REFERENCES workers (id),
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  status TEXT NOT NULL DEFAULT 'pending',
  provider_payout_id TEXT,
  scheduled_for TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (
    (payee_type = 'merchant' AND merchant_id IS NOT NULL)
    OR (payee_type = 'worker' AND worker_id IS NOT NULL)
  )
);

CREATE TABLE refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders (id),
  payment_id UUID REFERENCES payments (id),
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  provider_refund_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ
);

CREATE INDEX idx_refunds_order_id ON refunds (order_id);

COMMIT;