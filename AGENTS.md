# AGENTS.md

## Repo state

Pre-scaffold: no application code, no `package.json`, no CI, no lint/test/build commands exist yet. Do not assume tooling — verify before running commands. The stack is decided (TypeScript / Next.js App Router / Drizzle / Postgres) but not installed.

## Source of truth

`docs/adr/` holds the binding architecture decisions; `docs/architecture.md` describes current state. Read the relevant ADR before implementing, and reconcile conflicts in favor of the ADRs, not guesses from this file.

Key invariants from ADR-0002 that are easy to violate:

- Money is an **integer in minor units** (`amount_minor_units`) — never floats.
- `price_points` are **append-only** — corrections are new rows, never in-place updates.
- A saved search's identity is its normalized `params_hash` — manual and future automated data must converge on the same series; param normalization rules must be tested.
- Cross-currency comparison happens via the `fx_rates` snapshot joined at query time — never store pre-converted prices.

## Next.js 16 (installed version — differs from common training data)

This is NOT the Next.js you know: breaking API/convention/file-structure changes vs older Next. Read the relevant guide in `node_modules/next/dist/docs/` before writing Next code (the block auto-added to this file by `next dev` marks these rules — do not remove it).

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
