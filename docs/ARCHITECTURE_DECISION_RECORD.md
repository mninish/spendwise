# SpendWise 2.0 — Architecture Decision Record

**Date:** 2026-12-20 · **Status:** Proposed for approval with Phase 2A; amended in Phase 2C (ADR-003 note, ADR-016, ADR-017). One log, deliberately short: each entry says what was decided, why, and what it costs. Change a decision by adding a new entry that supersedes it, not by editing history.

Tags: **[USER]** you told me · **[V]** / **[V-P1]** verified by me · **[REC]** my recommendation · **[ASSUMPTION]** unverified. Full definitions: `PHASE_2A_BASELINE_REPORT.md` §0.

| ID | Decision | Status |
|---|---|---|
| ADR-001 | v2 lives in `v2/`; v1 is never edited | Accepted [USER] |
| ADR-002 | Dependencies are introduced incrementally | Accepted [USER] |
| ADR-003 | Toolchain baseline = the Vite template as generated; fallback TypeScript 6 + ESLint | Accepted [USER] (B-4); spike passed in 2B–2C — **supersedes Phase 1 ADR-007** |
| ADR-004 | Money = integer minor units; INR default; extensible currency model | Accepted [USER] |
| ADR-005 | Calendar dates are strings; time comes from an injected clock | Proposed [REC] (carried from Phase 1) |
| ADR-006 | Dexie/IndexedDB is the source of truth; Zustand holds transient UI state only | Accepted [USER] |
| ADR-007 | Income is part of the core ledger | Accepted [USER]; details [REC] |
| ADR-008 | Migration: backup file first; same-origin read optional; legacy data never modified | Accepted [USER] |
| ADR-009 | Insights are deterministic and explainable | Accepted [USER]; rule set [REC] |
| ADR-010 | Dark-first AUREUS; accessible light theme later | Accepted [USER] |
| ADR-011 | Adaptive layout with manual overrides | Accepted [USER] |
| ADR-012 | No mandatory paid API, authentication, or cloud service | Accepted [USER] |
| ADR-013 | Proportionate quality bar | Proposed [REC] |
| ADR-014 | Light module boundaries (three rules) | Proposed [REC] |
| ADR-015 | Windows-first workflow; I write files and commands, you run them | Accepted [USER] (B-3) |
| ADR-016 | Styling and quality tooling: Tailwind v4, semantic tokens, Prettier, Oxlint, exact pins | Proposed [REC] (Phase 2C) |
| ADR-017 | `@/` alias and "folders only with files" | Proposed [REC] (Phase 2C) |

---

### ADR-001 — v2 lives in `v2/`; v1 is never edited
- **Context:** The repository holds v1 under `personal-finance-tracker/Personal-Expenses-Tracker/`, tagged `v1-final` at `8a4b09b` **[USER]**.
- **Decision:** All new code goes in `v2/`. Nothing under `personal-finance-tracker/` changes. Preservation is checked with `git diff --exit-code v1-final -- personal-finance-tracker` and a SHA-256 manifest.
- **Consequences:** Two apps in one repo until release. Moving or deleting v1 later is a separate, explicit decision (D-11). The root `.gitignore` and a `v2/`-scoped `.gitattributes` are the only root files added.

### ADR-002 — Incremental dependencies
- **Context:** Installing ~25 packages at once makes failures hard to attribute, and some will not be needed for a long time.
- **Decision:** Each package is added in the stage that first needs it, with a recorded reason, a verification command, and a rollback (`DEPENDENCY_INSTALLATION_PLAN.md`). `package-lock.json` is committed and is the record of verified versions.
- **Consequences:** More, smaller install steps. A package that turns out unnecessary (for example `date-fns`) is simply never installed.

### ADR-003 — Toolchain baseline: the Vite template as generated (supersedes Phase 1 ADR-007)
- **Context:** In Phase 1 I found that `typescript-eslint@8.76.0` cannot be installed beside TypeScript 7 (`ERESOLVE`), and recommended pinning TypeScript `~6.0.3` **[V-P1]**. This phase I found that `create-vite@9.4.1`'s `react-ts` template itself uses **`typescript ~7.0.2` and `oxlint ^1.97.0`**, with no ESLint **[V]**.
- **Decision:** Start from the template unchanged (TypeScript 7, oxlint, Vite 8, `@vitejs/plugin-react` 6). If the 2B–2D spike shows a problem (a tool that needs TypeScript < 6.1, a lint rule we need that oxlint lacks), fall back to `typescript ~6.0.3` + ESLint + `typescript-eslint`, which resolved cleanly in Phase 1 **[V-P1]**.
- **Consequences:** Fewer dependencies, faster lint. Risk: some third-party tooling may lag TypeScript 7 **[ASSUMPTION]**. Whether oxlint can enforce our import-boundary rule and accessibility rules is **unverified** (D-18).
- **Template facts recorded (Phases 2B–2C) [V]:** installed `typescript` 7.0.2, `oxlint` 1.98.0, `vite` 8.4.4, `@vitejs/plugin-react` 6.3.1, `react` 19.3.1. The template's tsconfig files did **not** set `strict`; TypeScript 7.0.2 turns it on by default (a probe rejected implicit `any` and `null` to `string`), and 2C now sets it explicitly. `erasableSyntaxOnly`, `verbatimModuleSyntax`, `noUnused*` and `noFallthroughCasesInSwitch` are on. Oxlint ships with the `react`, `typescript` and `oxc` plugins and two explicit React rules. The fallback was **not** needed: in the final run, build, lint and the formatting check all exit 0 (earlier formatting runs failed only on starter files, see `PHASE_2C_COMPLETION_REPORT.md` §2.1.1), and `@tailwindcss/vite` 4.3.5 declares support for Vite 8.

### ADR-004 — Money and currency
- **Decision:** Every amount is stored as an integer count of minor units (paise for INR) in a safe integer. No floating-point arithmetic on money. Each transaction and the settings carry an ISO currency code, default `INR`. A small currency registry gives each code's minor-unit exponent (INR 2; the model allows 0 or 3). Amounts are stored as positive magnitudes; the transaction's `kind` (ADR-007) says whether it is income or expense.
- **Why:** Exact sums and reconciliation; avoids v1's float problems (CALC-09). The registry keeps the model extensible without building multi-currency conversion.
- **Consequences:** Version 2.0 shows one active currency at a time and does **not** convert between currencies (**[REC]**: conversion needs rates, which means an external service). Parsing and formatting live in one tested module.

### ADR-005 — Dates and time
- **Decision:** A transaction's date is a calendar string `YYYY-MM-DD`, never a `Date` object or timestamp. `new Date('YYYY-MM-DD')` is banned. "Now" comes from an injected clock so tests can pin it.
- **Why:** v1's date bugs were all caused by mixing UTC-parsed date strings with local-time methods (DATE-01…04, reproduced in Phase 1).

### ADR-006 — Data and state
- **Decision:** Persistent data lives in IndexedDB via Dexie and is read with live queries. Zustand stores only transient interface state (open panel, selected item, filters, layout choice before it is saved). Forms hold their own state.
- **Consequences:** No second copy of records in memory stores. Changes made in one browser tab appear in another.

### ADR-007 — Income in the core ledger
- **Decision:** One `transactions` table with `kind: 'expense' | 'income'`. Categories also have a `kind`, so income has its own categories. v1 rows migrate as expenses. Overview metrics gain: income, spent, **net** (income − spent), and savings rate (net ÷ income, shown only when income > 0). Budgets stay expense-only.
- **Out of scope for 2.0:** accounts, transfers, net worth, multi-currency conversion.
- **Open (non-blocking, D-14):** seed income categories; how refunds are recorded; recurring salary.

### ADR-008 — Migration
- **Decision:** The backup-file import (from the raw backup snippet) is the primary path and works from any origin. Reading v1's `localStorage` from the same origin is an optional second path. Both feed one pipeline: detect → backup → validate → transform → dry-run → atomic commit → verify. Legacy data and files are **never** modified or deleted by v2. Details: `DATA_MIGRATION_STRATEGY.md`.
- **Why:** `localStorage` is per-origin, and v1's hosting is unconfirmed **[USER]**. The file path works regardless and doubles as disaster recovery.

### ADR-009 — Insights
- **Decision:** Pure rule functions take data plus an injected clock and return insights with an **evidence list** (the numbers behind the sentence). No network, no randomness, no AI service. Ship a small starter set first (see Architecture §7); add rules only when a real need appears.

### ADR-010 — Theme
- **Decision:** Dark-first AUREUS (Obsidian surface, Ivory text). An accessible light theme is added later (recommended: right after Phase 6, D-15) using **re-derived accent tokens**, because the Phase 1 contrast check showed Champagne, Sage, Emerald, and Terracotta all fail on Ivory (1.84–2.79:1) **[V-P1]**.

### ADR-011 — Adaptive layout with manual overrides
- **Decision:** The layout adapts automatically to window width (compact / medium / wide). A **Layout** setting lets the user override it: *Auto* (default), or a fixed *Compact*, *Comfortable*, *Wide*. Density (comfortable / compact) is a separate setting. The user's choice always wins; automatic behavior never hides a feature.
- **Consequences:** The override is stored in `settings` (Dexie) and mirrored in Zustand for rendering.

### ADR-012 — No paid services
- **Decision:** No mandatory paid API, no authentication, no backend, no cloud infrastructure. Output is static files. Any hosting uses a free tier chosen in Phase 9 after reading current terms **[ASSUMPTION — not yet verified]**.

### ADR-013 — Proportionate quality bar
- **Context:** A student-led project should not carry enterprise process **[USER]**.
- **Decision:** Test hardest where mistakes are expensive: money math, dates, validation, migration, security-relevant code, and accessibility. UI is checked with a few end-to-end journeys plus an automated accessibility scan, not exhaustive component tests. No numeric coverage gate; instead, a required test list per phase. End-to-end runs in Chromium first; Firefox and WebKit are added in the hardening phase if time allows.
- **Supersedes:** the 95% coverage gate and 3-browser matrix proposed in Phase 1.

### ADR-014 — Module boundaries
- **Decision:** Three rules, enforced by lint if the tool allows (D-18), otherwise by review: (1) `domain/` imports nothing from the app (no React, Dexie, or browser globals for time); (2) `data/` imports only `domain/`; (3) `features/` and `ui/` never import from each other's internals. No dependency-injection frameworks, no repository interfaces for their own sake.

### ADR-015 — Windows-first workflow
- **Decision:** All instructions are PowerShell-compatible. I write files and commands; you run them locally and paste back results; I never claim to have run anything on your laptop. v2 source uses LF line endings (via `.gitattributes` scoped to `v2/`); v1 is left exactly as committed. You make all commits and pushes.

### ADR-016 — Styling and quality tooling
- **Context:** Phase 2C needed a styling system, a formatter and a pinning policy without adding unneeded packages.
- **Decision:** Tailwind CSS v4 in CSS-first form (no config file) through its Vite plugin; design tokens in two layers, raw palette and **semantic roles**, with components using only the roles; Prettier for formatting (`semi: false`, `singleQuote`, `printWidth: 100`, `endOfLine: lf`); Oxlint stays the linter and has no formatting rules, so the two do not conflict; `.npmrc` sets `save-exact=true` for packages added from now on.
- **Consequences:** A light theme can override the roles later without touching components (ADR-010). Template packages keep their ranges, so pinning is mixed; the lockfile is the reproducibility record (R-39). Web fonts are not installed yet (R-40).

### ADR-017 — Import alias and folder creation
- **Decision:** `@/` maps to `src/`, configured in `tsconfig.app.json` (`paths`, no `baseUrl`) and in `vite.config.ts`, and kept in sync by hand. Use it for imports across folders and relative imports inside a folder. A folder is created only when its first real file exists; no placeholder modules.
- **Consequences:** Two places to edit when the alias changes. The alias inside CSS `@import` was not tested, so CSS uses relative paths.

---

## Phase 1 decisions: current status

| Phase 1 ID | Topic | Status now |
|---|---|---|
| D-01 | v1 origin/hosting | Open, non-blocking (optional migration path only) |
| D-02 | TypeScript / linter | **Resolved**: spike passed (ADR-003 note) |
| D-03 | Light theme | Decided: dark-first, light later (ADR-010) |
| D-04 | Categorical chart scheme | Open, Phase 5 |
| D-05 | Repo layout | Decided: `v2/` (ADR-001) |
| D-06 | Currency | Decided: INR default, extensible (ADR-004) |
| D-07 | Scope beyond v1 | Income decided in-scope (ADR-007); accounts/recurring later |
| D-08 | Handoff mode | **Decided**: ADR-015 accepted (B-3 approved); in use since 2B |
| D-09 | Free host | Open, Phase 9 |
| D-10 | Budget mapping | Open, Phase 4 |
| D-11 | Legacy retention | Open, Phase 4 |
| D-12 | Extra packages | Replaced by the staged plan |
| D-13 | "Adaptive" definition | Decided with overrides (ADR-011) |
