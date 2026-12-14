# PriceHawk — Documentation

This folder holds project documentation: architecture decisions, the domain model, and important reference info.

## Structure

```
docs/
├── README.md            # this index
├── architecture.md      # system overview and data model
└── adr/                 # Architecture Decision Records
    ├── TEMPLATE.md
    ├── 0001-tech-stack.md
    └── 0002-data-model-price-tracking.md
```

## Conventions

- **ADRs are append-only.** Once accepted, a decision is never edited retroactively — supersede it with a new ADR that references the old one (`Status: Superseded by ADR-NNNN`).
- Number files sequentially: `NNNN-short-title.md`.
- Keep each ADR short: context → decision → consequences. Aim for one screen.
- Update `architecture.md` whenever a decision changes the big picture; it describes the *current* state, while ADRs describe *why*.

## Index of decisions

| ADR | Title | Status | Date |
|---|---|---|---|
| [0001](adr/0001-tech-stack.md) | Tech stack: TypeScript / Next.js full-stack | Accepted | 2026-12-14 |
| [0002](adr/0002-data-model-price-tracking.md) | Price-tracking data model | Accepted | 2026-12-14 |
