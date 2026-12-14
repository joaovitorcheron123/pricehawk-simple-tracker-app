# Architecture Overview

> Living document describing the **current** state of the system. The *why* behind each
> major choice lives in [adr/](./adr/). Last updated: 2026-12-14.

## What the app is

PriceHawk is a small web app for travelers to **save price searches** (flights, bus/train,
packages), track them over time, and **compare prices across periods** in dashboards.

## System components

```
┌────────────────── Next.js app (single deploy) ──────────────────┐
│  UI / Dashboard        React + Recharts (price trends, diffs)   │
│  API                   route handlers / server actions (CRUD)   │
│  Auth                  Auth.js v5 credentials + JWT sessions    │
└────────────────────────────┬────────────────────────────────────┘
                             │ Drizzle ORM
                      ┌──────▼───────┐
                      │   Postgres   │
                      └──────▲───────┘
                             │ inserts price_points
                    ┌────────┴─────────┐
                    │ Ingestion worker │  (later phase)
                    │ cron / BullMQ    │  fetches provider prices
                    └──────────────────┘
```

- **Web app** — everything user-facing plus the API. One codebase, one deploy.
- **Ingestion worker** — deliberately kept as a separate logical component (same repo,
  separate entrypoint) so it can be extracted to its own service (possibly Go) if
  scraping/fan-out load justifies it. Today: manual entry only; the worker is a roadmap item.

## Data model (core)

| Table | Role |
|---|---|
| `users` | accounts |
| `saved_searches` | normalized travel query + `params_hash` identity |
| `price_points` | append-only time series: `(search_id, captured_at, amount_minor_units (int), currency, source, raw_payload, supersedes_id)` |
| `fx_rates` | daily currency conversion snapshots, joined at query time |

Key invariants:
- Prices are **integers in minor units**, never floats.
- A search's identity is its normalized `params_hash` — manual and automated data must
  converge on the same series.
- `price_points` are append-only; corrections are new rows.

Details and rationale: [ADR-0002](./adr/0002-data-model-price-tracking.md).

## Tech choices

TypeScript end-to-end on Next.js (App Router) + Drizzle + Postgres + Recharts.
Rationale and rejected Go option: [ADR-0001](./adr/0001-tech-stack.md).

Confirmed as installed (2026-12-14): Next.js 16 (App Router, `src/`, npm), Tailwind CSS 4,
Drizzle ORM + drizzle-kit (migrations in `drizzle/`), Auth.js v5 (`next-auth@beta`) with
credentials provider + **JWT session strategy**, bcryptjs password hashing,
local Postgres (`pricehawk_dev` db, `pricehawk` role; **Postgres 13+ required** —
migration uses core `gen_random_uuid()`). `@auth/drizzle-adapter` is intentionally **not
wired** while auth is credentials-only: its `createUser` cannot populate the `NOT NULL`
`users.password_hash`, so it would break on the first OAuth provider. The
`accounts`/`sessions`/`verification_tokens` tables stay in the schema for that future
(wire the adapter then, or make the hash nullable per an ADR).

Timestamps are all `timestamptz` (`withTimezone: true`); `price_points` has a plain
(non-unique) `(saved_search_id, captured_at)` index — append-only semantics, corrections
via `supersedes_id`, per ADR-0002.

Next 16 specifics already handled in code: `middleware.ts` is deprecated → route guard lives
in `src/proxy.ts` (cookie-presence redirect only; real auth checks are in server code);
Cache Components/PPR require cookie access to be behind a `<Suspense>` boundary or
`export const instant = false` (see `/` and `/dashboard`), and a suspended server component
calling `auth()` must additionally `await connection()` first (unstable crypto reads are
blocked during prerender).

## Build order (roadmap)

1. ✅ **Scaffold** — Next.js + Drizzle + migrations + Auth.js credentials + protected
   dashboard route (verified: register → login → session → dashboard; typecheck/lint/build clean)
2. **Manual tracking MVP** — create/edit saved searches, add price points by hand,
   normalize params (`params_hash`) with tests
3. **Dashboard** — per-search time series, period comparison, min/max/drop views (Recharts)
4. **Ingestion worker** (optional phase) — provider APIs for flights first; evaluate
   extraction to a standalone service only if load demands it

## Open questions / risks

- Canonical normalization rules for search params (case, codes vs names, ordering) —
  must be pinned down before the first form ships.
- Currency handling for cross-currency comparisons depends on an FX feed choice (deferred).
- Provider API terms/toS for automated fetching are unknown yet — manual entry MVP
  avoids that dependency.
