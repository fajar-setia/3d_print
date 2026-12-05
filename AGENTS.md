<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# 3D Sales Manager

Single Next.js 16 (App Router) + React 19 back-office app. PostgreSQL via Prisma ORM with the `pg` adapter, configured with `DATABASE_URL`. Use Node.js 24. No monorepo, no test suite, no linter/formatter.

## Commands

- `npm run typecheck` — the only static check (`tsc --noEmit`)
- `npm run build` — production build
- Verify with `npm run typecheck && npm run build`, in that order. There is no lint/test step — do not invent one, and do not add dependencies without asking.
- `npm run dev` — dev server on :3000
- `node scripts/create-admin.mjs <name>` — creates/updates admin; reads password from stdin (min 12 chars), so it can be piped
- `node --env-file=.env.local scripts/migrate-db.mjs` — apply Prisma migrations explicitly
- `npm run db:studio` — open Prisma Studio on the local computer
- `node --env-file=.env.local scripts/migrate-sqlite-to-postgres.mjs --dry-run` — validate a legacy SQLite backup import
- `node --env-file=.env.local scripts/backup-db.mjs <dest>` — PostgreSQL custom archive via `pg_dump` (production uses the service environment)

## Architecture

Feature-based. **Keep every file under ~300 lines** — the repo was refactored specifically to eliminate 1700-line files; do not recreate them.

- `src/app/` contains route entry points. The root page redirects to `/dashboard`. Each `src/app/(workspace)/<tab>/page.tsx` renders its matching page from `src/features/<tab>/`. For example, the Products route renders `features/products/ProductsPage.tsx`. The route group keeps URLs such as `/products`.
- `src/app/(workspace)/layout.tsx` wraps the tab routes with `features/navigasi/WorkspaceLayout.tsx`. This layout handles the session gate, sidebar, topbar, and shared `<main>`. Navigation names and icons come from `navigasi/nav.ts`. The login form and session hook live in `features/auth/`.
- Each tab owns its page, screen-specific state, actions, dialogs, and types in `src/features/<tab>/`. Place headings and action buttons in the feature page. Use a local hook when separating the logic makes the page easier to read. Pass state directly to that feature's components.
  - `sales/` contains the transactions page, sales hook, modal, and sale item type. `settings/` owns profile loading and saving.
  - `categories/`, `products/`, `materials/`, and `expenses/` each own a CRUD config and use the shared `EntityPage` and `useEntities`. Product filters and photo handling live in `products/`. Expense references and the cost-category modal live in `expenses/`.
  - `dashboard/` and `reports/` use the shared summary hook and components. The report status filter, CSV export, and weekly sales table live in `reports/`.
- `src/features/global/` contains reusable page headings, feedback, loading, formatting, and row helpers. `entities/` contains shared CRUD UI and logic. `summary/` contains the shared summary UI, charts, and data loading. Add a tab by creating its feature page, its route under `src/app/(workspace)/`, and its sidebar entry in `navigasi/nav.ts`.
- `api/[...path]/route.ts` dispatches by its first path segment and delegates to `src/lib/backend/*`. Never grow the dispatcher.
- `src/lib/client/api.ts` — the only fetch wrapper; throws `Error(message)` from `{error}` server responses.
- `src/lib/backend/` — `http.ts` (validation, responses, `errorResponse`), `login.ts` (rate-limited), `reports.ts`, `sales.ts` (transactions + audit), `entities.ts` (generic CRUD), `settings.ts`, `db.ts`, `auth.ts`. Adding an endpoint = one function in the right module + one line in the dispatcher.
- `db.ts` opens one server-side Prisma Client on demand. Update `prisma/schema.prisma` and use versioned migrations under `prisma/migrations/`. Build, typecheck, and dev generate the client. Builds and app startup do not apply migrations.

## Behavior contracts (easy to break accidentally)

- Money is integer rupiah everywhere; `money()` rejects non-safe-integers. Dates are `YYYY-MM-DD` strings validated by `date()`. All display formatting pins `timeZone: "Asia/Jakarta"` — keep it.
- API errors are always `{error: string}`. Non-GET requests run a same-origin CSRF check **before** auth. Login is rate-limited per username in `settings` rows prefixed `login:`; `GET /api/settings` must never expose those rows.
- DELETE semantics: products/categories/expense-categories are archived (`active=0`), expenses/materials are hard-deleted, sales return 405 (cancel via PATCH).
- Sales writes use one PostgreSQL client per transaction. Lock the sale before changing status and write its audit rows in the same transaction. Lock material rows before changing stock and recording movements.
- Profit rule: expenses with `included_in_item_cost=1` or linked to cancelled sales are excluded (see comment in `reports.ts`). The explanatory copy in `features/reports/ReportsPage.tsx` mirrors it. Update both together.

## Gotchas

- `next-env.d.ts` flips between `.next/dev/types` and `.next/types` imports depending on whether `dev` or `build` ran last — churn, not a real change.
- The `<!-- BEGIN:nextjs-agent-* -->` blocks above are generated by `next dev`; keep them and commit them with your work.
- `tsconfig.backend.json` typechecks only `src/lib/backend/**` + `src/app/api/**`; keep backend files inside those globs.
- `data/`, `backups/`, `.env*`, `.next/`, `node_modules/`, `*.tsbuildinfo` are git-ignored — never commit the SQLite DB or credentials.
- UI copy and error messages are Indonesian; keep new user-facing strings in Indonesian.

## Deploy

The VPS deploy service stages `main`, then runs `npm ci && npm run typecheck && npm run build`. It checks the applied PostgreSQL migrations, backs up the database and photos with encryption, swaps files, and checks `GET /dashboard` = 200 and `GET /api/auth/me` = 401 on :3100. Activation or health-check failures restore the previous build. Never run repo scripts as root (see comment in `auto-deploy.sh`).
