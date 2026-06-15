#!/usr/bin/env node
// Generates a fresh pair of JWT secrets (access + refresh) and prints them.
// Either copy them into your .env / secret manager, or pipe to your env file:
//   pnpm --filter @workspace/api-server run rotate-secrets >> .env
import { randomBytes } from "node:crypto";

function gen() {
  return randomBytes(48).toString("base64url");
}

const access = gen();
const refresh = gen();

const lines = [
  `# Generated ${new Date().toISOString()} — keep these secret`,
  `JWT_SECRET=${access}`,
  `JWT_REFRESH_SECRET=${refresh}`,
];
process.stdout.write(lines.join("\n") + "\n");
