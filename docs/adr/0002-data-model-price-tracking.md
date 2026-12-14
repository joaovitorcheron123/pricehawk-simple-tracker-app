# ADR-0002: Price-tracking data model

- **Status:** Accepted
- **Date:** 2026-12-14
- **Deciders:** project owner

## Context

The core value of the app is comparing prices over time and across periods. Prices come from searches that may be entered manually now and fetched automatically later (APIs/scrapers for flights, bus/train, packages). Two traps were identified up front:

1. A "search" can be expressed inconsistently (different string spellings, param order, date flex), which would fragment a price history across near-duplicate series.
2. Travel prices span currencies and change value with FX; aggregating raw floats across currencies corrupts dashboards.

## Decision

We will model the domain as an **append-only price time series keyed by normalized saved searches**:

- `users` — accounts.
- `saved_searches` — a normalized travel query:
  - `kind` (flight | bus | train | package)
  - `origin`, `destination` (IATA/city/station codes where possible, not free text)
  - date fields (`departure`, `return`, or a flex window)
  - `passengers`, `cabin_class`, `carrier` (nullable — carrier-agnostic searches allowed)
  - `params_hash` — deterministic hash of the normalized params; uniqueness enforced per user. This is the *identity* of a search: manual entries and future automated fetches must land on the same series.
- `price_points` — `(saved_search_id, captured_at, amount_minor_units, currency, source, raw_payload)`
  - `amount_minor_units` is an **integer** in the currency's minor unit (cents/pence/…) — never floats.
  - `source` distinguishes `manual` vs provider IDs so we can filter data quality.
  - `raw_payload` keeps the original provider response for auditability/reprocessing.
  - Append-only: prices are never updated in place; corrections are new points with a `supersedes` reference if needed.

Dashboard features (trends, min/max, period comparison, drop detection) are derived queries over `price_points` — no separate denormalized stats tables until proven necessary.

Currency rule: store the **original currency** always; comparisons across currencies use a daily FX snapshot table (`fx_rates(date, base, quote, rate)`), joined at query time.

## Consequences

- Positive: manual and automated ingestion share one schema; a future worker only needs to insert `price_points`. Analytics stay simple SQL over one fact table.
- Negative: `params_hash` normalization is fiddly — bad normalization silently splits or merges series; needs tests with realistic inputs. FX-aware comparisons add a join dependency and require an FX feed eventually.
- Follow-up: define canonical string normalization (case, code vs city names, param ordering) before building the first entry form.
