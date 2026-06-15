# AutoPrime — AI-Powered Used Car Marketplace

India's premium used car buying & selling platform with AI valuation, 200-point inspections, and doorstep service.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — API server (port 3000, requires `PORT=3000` in env)
- `pnpm run dev:marketplace` — storefront React app (port 5173)
- `pnpm run dev:admin` — admin panel React app (port 5177)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-server run test` — run server unit tests
- `pnpm --filter @workspace/api-server run rotate-secrets` — generate fresh JWT secrets
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run generate` — generate Drizzle migration files from schema changes
- `pnpm --filter @workspace/db run migrate` — run pending migrations against the database
- `pnpm --filter @workspace/db run bootstrap` — apply `lib/db/bootstrap.sql` to a fresh database (one-shot)
- `pnpm --filter @workspace/db run push` — push schema directly (dev only, skips migration files)
- `docker compose up --build` — bring up Postgres + Redis + api + marketplace + admin

Required env vars — copy `.env.example` to `.env`:
- `DATABASE_URL` — PostgreSQL connection string
- `PORT` — API server port (e.g. 3000)
- `JWT_SECRET` — access token signing secret (≥32 chars in prod, run `rotate-secrets`)
- `JWT_REFRESH_SECRET` — refresh token signing secret

Recommended for production:
- `REDIS_URL` — required for multi-instance OTP / Aadhaar OTP sessions
- `PUBLIC_API_URL` — base URL used to build webhook callback URLs
- `ALLOWED_ORIGINS` — comma-separated CORS allowlist

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite, wouter (routing), TanStack Query, shadcn/ui, Recharts, Framer Motion
- API: **Hono** + @hono/node-server (port from `PORT` env)
- Auth: **JWT** (jose, HS256) + **bcryptjs** — 15-min access tokens, 30-day refresh tokens. Stored in **httpOnly cookies** with double-submit CSRF; legacy bearer header fallback supported.
- OTP: pluggable cache (Redis preferred, in-memory fallback) + MSG91 (set `MSG91_AUTH_KEY` + `MSG91_TEMPLATE_ID`; dev logs OTP to console)
- Email: Resend (set `RESEND_API_KEY`; dev logs to console)
- Image upload: Cloudinary (set `CLOUDINARY_*` vars; returns 503 if not configured)
- Payments: **Cashfree** (set `CASHFREE_*` vars; uses stub provider that creates fake sessions if missing)
- VAHAN/RC/e-challan: **Surepass** (set `SUREPASS_API_KEY`; uses stub fixtures if missing)
- KYC (PAN, Aadhaar, DL): **Surepass-KYC** (set `KYC_PROVIDER=surepass`; uses stub if missing)
- Financing/lending: provider-agnostic adapter with stub-only implementation today (FOIR-rule approval)
- DB: PostgreSQL + Drizzle ORM (initial bootstrap in `lib/db/bootstrap.sql`; future changes via `drizzle-kit generate`)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec → React Query hooks)
- Build: esbuild (ESM bundle)
- Tests: Vitest (`pnpm --filter @workspace/api-server run test`)
- Containers: Dockerfiles for api/marketplace/admin + `docker-compose.yml` for full local stack

## Where things live

- `lib/api-spec/openapi.yaml` — Source of truth for all API contracts
- `lib/api-client-react/src/generated/api.ts` — Generated React Query hooks (do not edit). The `customFetch` underneath sends cookies (`credentials: include`) and echoes the `ap_csrf` cookie back as `x-csrf-token` on mutations.
- `lib/api-zod/src/generated/api.ts` — Generated Zod schemas (do not edit)
- `lib/api-zod/src/index.ts` — Must only contain `export * from "./generated/api";`
- `lib/db/src/schema/` — Drizzle ORM table definitions (added: `kyc`, `payments`, `financing`, `vehicleLookups`)
- `lib/db/bootstrap.sql` — Hand-authored SQL covering full schema for first-time deploys
- `artifacts/api-server/src/routes/` — Hono route handlers (added: `payments.ts`, `vahan.ts`, `kyc.ts`)
- `artifacts/api-server/src/lib/` — jwt.ts, otp.ts, email.ts, helpers.ts, cache.ts, auth-cookies.ts
- `artifacts/api-server/src/middlewares/` — auth.ts (requireAuth/requireAdmin, CSRF check), audit.ts
- `artifacts/api-server/src/providers/` — pluggable integration adapters
  - `payments/` (cashfree, stub) — Cashfree v3 Orders API + signed webhook
  - `vahan/` (surepass, stub) — RC and e-challan lookups
  - `kyc/` (surepass, stub) — PAN, Aadhaar OTP, DL
  - `lending/` (stub) — partner bank application submission
  - `valuation/` (heuristic) — ML-pluggable used-car valuation engine
- `artifacts/api-server/scripts/rotate-secrets.mjs` — JWT secret generator
- `artifacts/car-marketplace/src/lib/api.ts` — Frontend wrappers for routes not yet in codegen
- `artifacts/car-marketplace/src/pages/` — Storefront React pages
- `artifacts/admin-panel/src/pages/admin/` — Admin panel page components (Overview, Cars, Users, UserDetail, SellRequests, Inspections, TestDrives, Payments, Kyc, Financing, VehicleLookups, AuditLog, Providers, Settings)
- `artifacts/admin-panel/src/layouts/AdminLayout.tsx` — Sidebar shell + sidebar badges (driven by `/admin/stats`)
- `artifacts/admin-panel/src/components/admin/` — Shared bits (Sidebar, Topbar, StatCard, StatusBadge, Pagination)
- `artifacts/admin-panel/src/lib/api.ts` — Typed wrappers for every `/api/admin/*` endpoint
- `Dockerfile`s in each artifact + `docker-compose.yml` at repo root
- `.env.example` — Template for all required and optional env vars

## Auth flow

1. `POST /api/auth/register` → bcrypt hash password, create user, set httpOnly cookies + return `{ token, refreshToken }` + send OTP
2. `POST /api/auth/verify-otp` → verify OTP (10 min TTL, 5 attempts max), mark `isVerified`, refresh cookies
3. `POST /api/auth/login` → bcrypt compare, set cookies + return tokens
4. `POST /api/auth/refresh` → exchange `ap_refresh` cookie (or body) for new pair; cookies are rotated
5. `POST /api/auth/logout` → clears auth cookies

Cookies set on success:
- `ap_access` (httpOnly, 15-min) — JWT, sent on every API call automatically
- `ap_refresh` (httpOnly, 30-day) — refresh JWT
- `ap_csrf` (JS-readable, 30-day) — CSRF double-submit token; frontend echoes in `x-csrf-token` header on mutating requests

Bearer-token fallback (Authorization header) still works for non-browser clients (Expo, scripts).

Access tokens expire in **15 minutes**. Refresh tokens expire in **30 days**.

## Provider switching

All third-party integrations have a stub adapter so the app is fully runnable without any vendor accounts. Production switches are env-driven:

| Capability | Provider env | Stub trigger |
|---|---|---|
| Payments | `CASHFREE_APP_ID` + `CASHFREE_SECRET_KEY` set | Either missing |
| VAHAN/RC/e-challan | `SUREPASS_API_KEY` set | Missing |
| KYC | `KYC_PROVIDER=surepass` + `SUREPASS_API_KEY` | Other / missing |
| Lending | `LENDING_PROVIDER=stub` (only adapter today) | Always stub |

When stubs are in use, the server logs a clear `[STUB ...]` warning per call.

## Webhooks

Cashfree posts to `POST /api/payments/webhook`. The handler:
1. Verifies the HMAC-SHA256 signature against `CASHFREE_WEBHOOK_SECRET`
2. Looks up the payment by `providerOrderId`
3. Updates status (idempotent — won't downgrade `success`/`refunded` to `pending`)
4. Always responds 200 so the provider stops retrying

Configure the webhook URL in Cashfree dashboard → `${PUBLIC_API_URL}/api/payments/webhook`.

## Admin panel

- Runs on port 5177 (`artifacts/admin-panel`)
- Gated by admin login page; role `admin` sees full dashboard, role `inspector` goes straight to InspectorPortal
- All mutations send emails/notifications via Resend when env is configured

### Routes (wouter)

| Path | Page | What it does |
|---|---|---|
| `/` | Overview | KPIs for cars, users, payments, KYC, financing; revenue / fuel / payment-status charts; action queue |
| `/cars` | Cars | Search + status filter; approve / reject / certify / delete |
| `/users` | Users | Search + role filter; toggle verification; change role |
| `/users/:id` | User detail | Per-user view: KYC, listings, test drives, payments, financing |
| `/sell-requests` | SellRequests | Move sell flow through valuation → inspection → offer → pickup |
| `/inspections` | Inspections | Schedule new, start, complete |
| `/test-drives` | TestDrives | Confirm, complete, cancel bookings |
| `/payments` | Payments | Filter by status/purpose; volume KPIs; details drawer; mark-refunded |
| `/kyc` | Kyc | PAN/Aadhaar/DL status; reset for re-verification |
| `/financing` | Financing | Loan applications; manual approve/reject override; disburse |
| `/vehicle-lookups` | VehicleLookups | Vahan + e-Challan cache; vendor-cost monitor |
| `/audit` | AuditLog | Every admin write with before/after diff |
| `/providers` | Providers | Real-vs-stub status for payments / vahan / KYC / lending / email / SMS / storage / cache |
| `/settings` | Settings | Platform settings (fees, thresholds) |

### Admin backend endpoints

All under `/api/admin/*`, gated by `requireAuth + requireAdmin`. Highlights:

- `GET /admin/stats` — KPIs (totals, monthly revenue, fuel distribution, queue counts, payments-by-status)
- `GET/PATCH /admin/cars` `/:id` — list (search, status, page), approve/reject/feature/certify
- `GET /admin/users` `/:id` `/users` PATCH — list + per-user activity bundle
- `GET/PATCH /admin/sell-listings` `/:id`
- `GET/POST/PATCH /admin/inspections` `/:id`
- `GET/PATCH /admin/test-drives` `/:id`
- `GET /admin/payments` `/:id` + `POST /admin/payments/:id/mark-refunded`
- `GET /admin/kyc` + `POST /admin/kyc/:userId/reset`
- `GET/PATCH /admin/financing` `/:id`
- `GET /admin/vehicle-lookups` `/:id` (with vendor-cost summary)
- `GET /admin/audit-log` (filterable by resource + action)
- `GET /admin/providers` (live provider selection without leaking secrets)
- `GET/PATCH /admin/settings` `/:key`

## Architecture decisions

- Contract-first API: OpenAPI spec drives codegen for both React hooks and Zod validators
- Provider adapter pattern for every third-party integration so vendors are swappable via env vars
- All DB schema in `lib/db`, shared across server and scripts
- Cars `images` and `features` are PostgreSQL `text[]` arrays
- Inspection reports and ownership history stored as JSONB in the `cars` table
- CORS allowlist from `ALLOWED_ORIGINS` env var (wildcard in dev)
- Rate limiting: 10 req/min per IP on all `/api/auth/*` endpoints
- Admin audit log written after every successful PATCH to `/admin/cars/:id` or `/admin/users/:id`
- Vahan lookups cached per-plate in `vehicle_lookups` (RC: 7 days, e-challan: 6 hours) to control vendor cost
- Loan applications gate on PAN-verified KYC (`412 kyc_required`) before forwarding to lending partner

## Product pages

- `/` — Landing: hero, featured cars, brand grid, stats, testimonials
- `/cars` — Marketplace with filters, sort, grid/list toggle, pagination
- `/cars/:id` — Detail: gallery, inspection report, test drive booking, EMI calculator, similar cars
- `/sell` — 4-step sell flow: details → AI valuation → inspection scheduling → confirmation (uses real Vahan lookup)
- `/login` — Login/register with OTP verification
- `/dashboard` — Buyer dashboard (saved cars, test drives)
- `/dashboard/seller` — Seller dashboard (listings, earnings)
- `/financing` — EMI calculator + bank partner cards (loan-apply endpoint live)
- `/valuation` — Real Vahan lookup + heuristic valuation engine with comp blending
- `/rc-check` — Real RC lookup via Surepass (cached 7 days)
- `/echallan` — Real e-challan lookup; pay button creates a Cashfree order

## Gotchas

- After running codegen, manually fix `lib/api-zod/src/index.ts` to only export `./generated/api` (Orval re-adds the broken `./generated/types` re-export)
- API routes must be registered before the catch-all in `artifacts/api-server/src/routes/index.ts`
- Vite dev proxy: frontend at `/`, API at `/api` — always use relative paths in frontend code
- Cars `inspectionReport` and `ownershipHistory` are JSONB — cast to `any` when accessing nested properties
- `useAdminListCars` and `useAdminListUsers` take an object params arg, not individual args
- The first time you stand up a fresh DB, run `pnpm --filter @workspace/db run bootstrap` (uses `lib/db/bootstrap.sql`). After that, schema changes go through `generate` + `migrate`.
- Cashfree drop-in checkout SDK is not yet wired in the frontend — `paymentSessionId` is returned from `/payments/create-order` but `Echallan.tsx` only logs it. Adding `<script src="https://sdk.cashfree.com/js/v3/cashfree.js">` and calling `new Cashfree({mode}).checkout({paymentSessionId})` is the next step.
- Real lending partner integration (HDFC / IDFC / Lendingkart) is not implemented — only the stub. Add an adapter under `artifacts/api-server/src/providers/lending/` and gate it behind `LENDING_PROVIDER=<name>`.
