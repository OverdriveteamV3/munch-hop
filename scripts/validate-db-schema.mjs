#!/usr/bin/env node
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const migrationsDir = join(root, "db", "migrations");

const REQUIRED = [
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
];

const createRe = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-z_][a-z0-9_]*)/gi;

const sql = readdirSync(migrationsDir)
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .map((f) => readFileSync(join(migrationsDir, f), "utf8"))
  .join("\n");

const created = new Set();
for (const match of sql.matchAll(createRe)) {
  created.add(match[1].toLowerCase());
}

const missing = REQUIRED.filter((t) => !created.has(t));
if (missing.length) {
  console.error("Schema validation failed. Missing tables:", missing.join(", "));
  process.exit(1);
}

console.log(`Schema validation OK (${REQUIRED.length} required tables found in migrations).`);
process.exit(0);