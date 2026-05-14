# Supply Chain Management System (SCMS)

A full-stack supply chain management platform with three user roles: Admin, Dealer, and Client. Each role has its own dashboard with role-specific features.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/scms run dev` — run the frontend (Vite, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — session cookie secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS v4, Framer Motion, Recharts, Wouter, TanStack Query
- API: Express 5 + cookie-session
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema/` — Drizzle ORM schema (users, products, orders, inventory, feedback)
- `lib/api-spec/` — OpenAPI spec (`openapi.yaml`) — source of truth for API contracts
- `lib/api-zod/` — generated Zod schemas from OpenAPI
- `lib/api-client-react/` — generated React Query hooks from OpenAPI
- `artifacts/api-server/src/routes/` — Express route handlers (auth, users, products, orders, inventory, feedback, dashboard)
- `artifacts/scms/src/pages/` — Frontend pages organized by role (admin/, dealer/, client/)
- `artifacts/scms/src/contexts/AuthContext.tsx` — auth state management
- `artifacts/scms/src/layouts/AppLayout.tsx` — role-based sidebar navigation

## Architecture decisions

- Contract-first API: OpenAPI spec drives code generation for both Zod validators and React Query hooks
- Role-based access: Protected routes redirect to appropriate dashboards based on `user.role` (admin/dealer/client)
- Session auth: `cookie-session` stores userId in encrypted cookie; no JWT tokens needed for this SPA
- Plain password storage: demo-only (no bcrypt) — passwords are stored as-is for simplicity
- Path-based routing: API server handles `/api/*`, frontend handles `/`

## Product

**Admin**: Full visibility — dashboard with KPIs/charts, product CRUD, order management with dealer assignment and status changes, user management, feedback with admin responses.

**Dealer**: Manages assigned orders (can advance status: pending→processing→shipped→delivered), manages personal inventory stock levels.

**Client**: Browses active products and places orders with specifications, tracks order status with visual progress indicator, submits and views feedback.

## Demo credentials

| Role   | Email                | Password   |
|--------|---------------------|------------|
| Admin  | admin@scms.com      | admin123   |
| Dealer | dealer1@scms.com    | dealer123  |
| Client | client1@scms.com    | client123  |

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run codegen after any OpenAPI spec changes: `pnpm --filter @workspace/api-spec run codegen`
- Run `pnpm --filter @workspace/db run push` after schema changes before seeding
- Do NOT run `pnpm dev` at the workspace root — use workflows or per-package commands
- The `@workspace/api-zod` exports come from the `generated/` barrel; import Zod schemas from `@workspace/api-zod`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
