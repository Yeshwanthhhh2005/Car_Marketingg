# AutoPrime — AI-Powered Used Car Marketplace

India's premium used car buying & selling platform with AI valuation, 200-point inspections, and doorstep service.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — API server (port 3000, requires `PORT=3000` in env)
- `pnpm run dev:marketplace` — storefront React app (port 5173)
- `pnpm run dev:admin` — admin panel React app (port 5177)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run generate` — generate Drizzle migration files from schema changes
- `pnpm --filter @workspace/db run migrate` — run pending migrations against the database
- `pnpm --filter @workspace/db run push` — push schema directly (dev only, skips migration files)

Required env vars — copy `.env.example` to `.env`:
- `DATABASE_URL` — PostgreSQL connection string
- `PORT` — API server port (e.g. 3000)
- `JWT_SECRET` — access token signing secret
- `JWT_REFRESH_SECRET` — refresh token signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite, wouter (routing), TanStack Query, shadcn/ui, Recharts, Framer Motion
- API: **Hono** + @hono/node-server (port from `PORT` env)
- Auth: **JWT** (jose, HS256) + **bcryptjs** — 15-min access tokens, 30-day refresh tokens
- OTP: in-memory store + MSG91 (set `MSG91_AUTH_KEY` + `MSG91_TEMPLATE_ID`; dev logs OTP to console)
- Email: Resend (set `RESEND_API_KEY`; dev logs to console)
- Image upload: Cloudinary (set `CLOUDINARY_*` vars; returns 503 if not configured)
- DB: PostgreSQL + Drizzle ORM (migrations in `lib/db/drizzle/`)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec → React Query hooks)
- Build: esbuild (ESM bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — Source of truth for all API contracts
- `lib/api-client-react/src/generated/api.ts` — Generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/api.ts` — Generated Zod schemas (do not edit)
- `lib/api-zod/src/index.ts` — Must only contain `export * from "./generated/api";`
- `lib/db/src/schema/` — Drizzle ORM table definitions
- `lib/db/drizzle/` — Generated migration SQL files (commit these)
- `artifacts/api-server/src/routes/` — Hono route handlers
- `artifacts/api-server/src/lib/` — jwt.ts, otp.ts, email.ts, helpers.ts
- `artifacts/api-server/src/middlewares/` — auth.ts (requireAuth/requireAdmin), audit.ts
- `artifacts/car-marketplace/src/pages/` — Storefront React pages
- `artifacts/admin-panel/src/pages/` — Admin panel (AdminDashboard, InspectorPortal, AdminLogin)
- `.env.example` — Template for all required and optional env vars

## Auth flow

1. `POST /api/auth/register` → bcrypt hash password, create user, return `{ token, refreshToken }` + send OTP
2. `POST /api/auth/verify-otp` → verify OTP (10 min TTL, 5 attempts max), mark `isVerified`, return new tokens
3. `POST /api/auth/login` → bcrypt compare, return `{ token, refreshToken }`
4. `POST /api/auth/refresh` → exchange refreshToken for new access + refresh token pair
5. Token stored in `localStorage` (`auth_token` / `admin_token`); `setAuthTokenGetter` registers it with Orval's fetch client

Access tokens expire in **15 minutes**. Refresh tokens expire in **30 days**.

## Admin panel

- Runs on port 5177 (`artifacts/admin-panel`)
- Gated by admin login page; role `admin` sees full dashboard, role `inspector` goes straight to InspectorPortal
- Tabs: Overview (real charts), Manage Cars, Manage Users, Sell Requests, Inspections, Platform Settings
- All mutations send emails/notifications via Resend when env is configured
- Audit log at `GET /api/admin/audit-log`

## Architecture decisions

- Contract-first API: OpenAPI spec drives codegen for both React hooks and Zod validators
- All DB schema in `lib/db`, shared across server and scripts
- Cars `images` and `features` are PostgreSQL `text[]` arrays
- Inspection reports and ownership history stored as JSONB in the `cars` table
- CORS allowlist from `ALLOWED_ORIGINS` env var (wildcard in dev)
- Rate limiting: 10 req/min per IP on all `/api/auth/*` endpoints
- Admin audit log written after every successful PATCH to `/admin/cars/:id` or `/admin/users/:id`

## Product pages

- `/` — Landing: hero, featured cars, brand grid, stats, testimonials
- `/cars` — Marketplace with filters, sort, grid/list toggle, pagination
- `/cars/:id` — Detail: gallery, inspection report, test drive booking, EMI calculator, similar cars
- `/sell` — 4-step sell flow: details → AI valuation → inspection scheduling → confirmation
- `/login` — Login/register with OTP verification
- `/dashboard` — Buyer dashboard (saved cars, test drives)
- `/dashboard/seller` — Seller dashboard (listings, earnings)
- `/financing` — EMI calculator + bank partner cards
- `/valuation`, `/rc-check`, `/echallan` — Demo tools (no live Vahan/RTO integration yet)

## Gotchas

- After running codegen, manually fix `lib/api-zod/src/index.ts` to only export `./generated/api` (Orval re-adds the broken `./generated/types` re-export)
- API routes must be registered before the catch-all in `artifacts/api-server/src/routes/index.ts`
- Vite dev proxy: frontend at `/`, API at `/api` — always use relative paths in frontend code
- Cars `inspectionReport` and `ownershipHistory` are JSONB — cast to `any` when accessing nested properties
- OTP store is in-memory — restarts clear pending OTPs; use Redis in production multi-instance deployments
- `useAdminListCars` and `useAdminListUsers` take an object params arg, not individual args
