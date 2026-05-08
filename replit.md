# AutoPrime — AI-Powered Used Car Marketplace

India's premium used car buying & selling platform with AI valuation, 200-point inspections, and doorstep service.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/car-marketplace run dev` — run the React frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite, wouter (routing), TanStack Query, shadcn/ui, Recharts, Framer Motion
- API: Express 5 (port 8080)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec → React Query hooks)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — Source of truth for all API contracts
- `lib/api-client-react/src/generated/api.ts` — Generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/api.ts` — Generated Zod schemas (do not edit)
- `lib/api-zod/src/index.ts` — Must only contain `export * from "./generated/api";` (orval overwrites with duplicates)
- `lib/db/src/schema/` — Drizzle ORM table definitions
- `artifacts/api-server/src/routes/` — Express 5 route handlers
- `artifacts/car-marketplace/src/pages/` — React page components
- `artifacts/car-marketplace/src/index.css` — Theme (shadcn CSS variables, Inter font, blue palette)

## Architecture decisions

- Contract-first API: OpenAPI spec drives codegen for both React hooks and Zod validators
- Express 5 wildcard syntax: `/{*splat}` not `*` for catch-all routes
- All DB schema in `lib/db`, shared across server and scripts
- Cars `images` and `features` are PostgreSQL `text[]` arrays
- Inspection reports and ownership history stored as JSONB in the `cars` table
- Mock user ID hardcoded as `1` in routes (no real auth session middleware yet — OTP flow is UI-only)

## Product

**AutoPrime** is a premium AI-powered used car marketplace inspired by Spinny.

**Pages:**
- `/` — Landing page: hero, featured cars, brand grid, budget filters, body type filters, 200pt inspection CTA, sell CTA, testimonials, FAQ
- `/cars` — Marketplace listing with filter sidebar (brand, fuel, transmission, body type, price slider), sort, grid/list toggle, pagination
- `/cars/:id` — Car detail: image gallery with thumbnails, inspection report, features, ownership history, test drive booking, EMI calculator, similar cars, financing tab
- `/sell` — 4-step sell flow: car details → AI valuation → schedule inspection pickup → confirmation
- `/login` — Split-panel login/register with OTP verification
- `/dashboard` — Buyer dashboard: saved cars, test drives, activity, notifications, settings
- `/dashboard/seller` — Seller dashboard: listings, earnings, analytics with Recharts
- `/admin` — Admin panel: platform overview with Recharts bar/pie/line charts, car management table, user management table, inspections, settings
- `/financing` — Financing page: EMI calculator, partner bank cards, how-it-works, FAQ
- `/inspect` — Inspector portal: queue management, 200-point scoring UI, report submission

## User preferences

- Indian rupee formatting (₹, in Lakhs)
- Blue primary color palette (shadcn default)
- Inter font
- Premium feel — no garish colors, clean typography

## Gotchas

- After running codegen, manually fix `lib/api-zod/src/index.ts` to only export `./generated/api` (Orval re-adds the broken `./generated/types` re-export which causes duplicate identifier errors)
- API routes must be registered before the catch-all in `artifacts/api-server/src/routes/index.ts`
- The shared proxy routes traffic: frontend at `/`, API at `/api` — use relative paths in frontend code
- Cars `inspectionReport` and `ownershipHistory` are JSONB — cast to `any` when accessing nested properties
- `useAdminListCars` and `useAdminListUsers` take an object params arg, not individual args

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
