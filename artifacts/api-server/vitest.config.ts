import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // DB-touching tests skip themselves when DATABASE_URL isn't set,
    // so the suite is runnable on a laptop with no Postgres.
    setupFiles: ["./test/setup.ts"],
  },
});
