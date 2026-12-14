# AGENTS.md

## Repo state

Scaffolded (2026-12-14): Next.js 16 + npm, Drizzle, Auth.js v5, Tailwind 4. No tests exist yet — the first test runner lands with the manual-entry MVP. Stack decisions in ADR-0001 are installed as decided.

## Developer commands

- `npm run dev` / `npm run build` / `npm run lint` / `npm run typecheck`
- `npm run db:generate` → SQL migration in `drizzle/`; `npm run db:migrate` applies. `drizzle-kit` reads `.env` itself (`DATABASE_URL`).
- Local Postgres: db `pricehawk_dev`, role `pricehawk`, TCP `localhost:5432` (trust auth locally — no password needed on this machine).
- Typecheck fails until `.next/types/*.d.ts` exist (referenced from `next-env.d.ts`) — run `npm run build` or `next dev` once after a clean clone before `typecheck`.

## Source of truth

`docs/adr/` holds the binding architecture decisions; `docs/architecture.md` describes current state. Read the relevant ADR before implementing, and reconcile conflicts in favor of the ADRs, not guesses from this file.

Key invariants from ADR-0002 that are easy to violate:

- Money is an **integer in minor units** (`amount_minor_units`) — never floats.
- `price_points` are **append-only** — corrections are new rows, never in-place updates.
- A saved search's identity is its normalized `params_hash` — manual and future automated data must converge on the same series; param normalization rules must be tested.
- Cross-currency comparison happens via the `fx_rates` snapshot joined at query time — never store pre-converted prices.

## Next.js 16 (installed version — differs from common training data)

This is NOT the Next.js you know: breaking API/convention/file-structure changes vs older Next. Read the relevant guide in `node_modules/next/dist/docs/` before writing Next code (the block auto-added to this file by `next dev` marks these rules — do not remove it).

Quirks already hit in this repo:

- `middleware.ts` is deprecated — route guards go in `src/proxy.ts` (single file, same level as `app/`). Keep it to cookie-presence redirects; real session checks belong in server components/handlers.
- Cache Components/PPR are on: pages touching `cookies()`/`auth()` must wrap the access in `<Suspense>` or declare `export const instant = false`, otherwise `next build` fails at prerender. A suspended server component calling `auth()` additionally needs `await connection()` first — unstable crypto reads abort the prerender at runtime even when the build passed.
- Auth.js v5 runs credentials-only with `session: { strategy: "jwt" }` and **no `DrizzleAdapter`** — the adapter's `createUser` cannot populate `users.password_hash` (`NOT NULL`); see `docs/architecture.md` for the OAuth preconditions.

## Conventions

- Major decisions get a **new ADR** (copy `docs/adr/TEMPLATE.md`, number sequentially). Accepted ADRs are append-only: supersede with a new one, don't edit the old. Update the index table in `docs/README.md` when adding one.
- Build order follows the roadmap in `docs/architecture.md`: scaffold → manual-entry MVP → dashboard → ingestion worker. Don't build ahead of the roadmap without checking with the user.
- `.gitignore` keeps only `.env.example` in version control; never commit real secrets.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
