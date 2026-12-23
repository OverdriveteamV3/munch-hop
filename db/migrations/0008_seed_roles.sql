BEGIN;

INSERT INTO roles (code, name, description) VALUES
  ('customer', 'Customer', 'Marketplace shopper'),
  ('courier', 'Courier', 'Delivery worker'),
  ('auditor', 'Auditor', 'Inventory field auditor'),
  ('merchant', 'Merchant staff', 'Merchant portal user'),
  ('admin', 'Administrator', 'Platform administrator')
ON CONFLICT (code) DO NOTHING;

COMMIT;