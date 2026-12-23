/** Canonical entity list — must exist in db/migrations SQL. */

export const REQUIRED_DB_TABLES = [
  "users",
  "roles",
  "user_roles",
  "customers",
  "workers",
  "worker_qualifications",
  "merchants",
  "merchant_locations",
  "merchant_staff",
  "delivery_zones",
  "products",
  "product_categories",
  "merchant_products",
  "inventory",
  "inventory_events",
  "inventory_audits",
  "audit_items",
  "carts",
  "cart_items",
  "orders",
  "order_items",
  "order_events",
  "delivery_jobs",
  "job_offers",
  "worker_locations",
  "purchasing_cards",
  "card_authorizations",
  "card_transactions",
  "receipts",
  "payments",
  "ledger_accounts",
  "ledger_entries",
  "ledger_postings",
  "payouts",
  "refunds",
  "support_tickets",
  "notifications",
  "activity_logs",
] as const;

export type RequiredDbTable = (typeof REQUIRED_DB_TABLES)[number];

const CREATE_TABLE_RE =
  /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-z_][a-z0-9_]*)/gi;

export function parseCreatedTables(sql: string): Set<string> {
  const names = new Set<string>();
  for (const match of sql.matchAll(CREATE_TABLE_RE)) {
    const name = match[1]?.toLowerCase();
    if (name) names.add(name);
  }
  return names;
}

export function validateMigrationSql(
  combinedSql: string,
): { ok: true } | { ok: false; missing: string[] } {
  const created = parseCreatedTables(combinedSql);
  const missing = REQUIRED_DB_TABLES.filter((t) => !created.has(t));
  if (missing.length > 0) return { ok: false, missing: [...missing] };
  return { ok: true };
}