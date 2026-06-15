// One-shot bootstrap for a fresh database. Applies bootstrap.sql which
// creates the entire schema. Safe to re-run (uses CREATE TABLE IF NOT EXISTS).
//
// Use this for the initial deploy. After that, schema changes go through
// the regular drizzle-kit generate / migrate workflow.
import { readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set");
}

const { Pool } = pg;

async function main() {
  const sqlPath = path.join(import.meta.dirname, "..", "bootstrap.sql");
  const sql = await readFile(sqlPath, "utf8");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  console.log("Applying bootstrap.sql…");
  await pool.query(sql);
  console.log("Bootstrap complete.");
  await pool.end();
}

main().catch((err) => {
  console.error("Bootstrap failed:", err);
  process.exit(1);
});
