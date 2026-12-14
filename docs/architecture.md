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
│  Auth                  user system (Auth.js or Lucia)           │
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
| `price_points` | append-only time series: `(search_id, captured_at, amount (minor units int), currency, source, raw_payload)` |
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

## Build order (roadmap)

1. **Scaffold** — Next.js + Drizzle + migrations + auth skeleton
2. **Manual tracking MVP** — create/edit saved searches, add price points by hand,
   normalize params (hash) with tests
3. **Dashboard** — per-search time series, period comparison, min/max/drop views
4. **Ingestion worker** (optional phase) — provider APIs for flights first; evaluate
   extraction to a standalone service only if load demands it

## Open questions / risks

- Canonical normalization rules for search params (case, codes vs names, ordering) —
  must be pinned down before the first form ships.
- Currency handling for cross-currency comparisons depends on an FX feed choice (deferred).
- Provider API terms/toS for automated fetching are unknown yet — manual entry MVP
  avoids that dependency.
