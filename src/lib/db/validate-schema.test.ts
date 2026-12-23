import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { validateMigrationSql } from "@/lib/db/required-tables";

const MIGRATIONS_DIR = join(process.cwd(), "db", "migrations");

describe("database migrations", () => {
  it("define all required entity tables with uuid-friendly SQL", () => {
    const files = readdirSync(MIGRATIONS_DIR)
      .filter((f) => f.endsWith(".sql"))
      .sort();
    const sql = files
      .map((f) => readFileSync(join(MIGRATIONS_DIR, f), "utf8"))
      .join("\n");

    const result = validateMigrationSql(sql);
    expect(result.ok, result.ok ? "" : `missing: ${result.missing.join(", ")}`).toBe(
      true,
    );
    expect(sql).toMatch(/gen_random_uuid\(\)/);
    const lower = sql.toLowerCase();
    expect(lower).toContain("postgis");
    expect(lower).toMatch(/timestamptz/);
  });
});