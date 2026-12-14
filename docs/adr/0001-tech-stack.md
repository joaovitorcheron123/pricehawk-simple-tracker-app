# ADR-0001: Tech stack — TypeScript / Next.js full-stack

- **Status:** Accepted
- **Date:** 2026-12-14
- **Deciders:** project owner

## Context

PriceHawk is a small travel price-tracking web app: a simple user system, saving price searches (flights, bus/train, packages), and comparing them over time in dashboards. The main open question was Node.js/TS vs Go for the backend.

The application workload is fundamentally CRUD + dashboard aggregation. It is not CPU-bound and does not need high backend concurrency on day one. The front end (charts, dashboards) will be JavaScript/TypeScript regardless of backend choice.

## Decision

We will build the app **full-stack in TypeScript**:

- **Next.js (App Router)** — one deployable for UI, dashboard, and API (route handlers / server actions)
- **Postgres** as the database (SQLite acceptable for early local development; ORM choice must keep the swap cheap)
- **Drizzle ORM** for schema-as-code and migrations
- **Auth.js or Lucia** for the user system (Lucia preferred if rolling our own auth is a project goal)
- **Recharts** for price-trend charts

Rejected alternatives:

- **Go backend** — rejected for the initial app: no meaningful perf win for CRUD workloads, duplicated domain models between backend and TS frontend, slower iteration for a small project. Revisit *only* for the ingestion side (see below).
- **Separate SPA + dedicated API server** — rejected as unnecessary moving parts at this scale; Next.js collapses both without giving up structure.

## Consequences

- Positive: shared types end-to-end, single repo/deploy, mature ecosystem for auth/ORM/charting, fast iteration.
- Negative: if price ingestion later needs heavy scraping/fan-out (hundreds of concurrent fetches against flight/bus APIs), Node may become the wrong tool for *that piece*.
- Follow-up: price fetching is designed as an **extractable worker** (cron / BullMQ initially). If it grows serious, it can be rewritten as a standalone Go service without touching the web app — the data model (ADR-0002) is the contract between them.
