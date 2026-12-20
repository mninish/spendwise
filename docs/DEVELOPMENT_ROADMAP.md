# SpendWise 2.0 — Development Roadmap

**Date:** 2026-12-20 (revision 2; original 2026-12-18) · **Status:** Proposal. **No phase or stage starts without your explicit approval.** Tags: **[USER]**, **[V]**/**[V-P1]** verified by me, **[REC]**, **[ASSUMPTION]**.

## Revision 2 change log (Phase 2A)

- Phases renamed and re-scoped to the approved roadmap; Phase 2 is now stages 2A–2E.
- Income tracking added to the core workspace (Phase 3 domain, Phase 4 data, Phase 6 UI).
- Dependencies are installed incrementally by stage (`DEPENDENCY_INSTALLATION_PLAN.md`).
- Backup-file migration is primary; same-origin is optional; the real-data rehearsal is conditional on records existing.
- Proportionality: the 95% coverage gate, three-browser E2E in Phase 2, PWA/fonts/offline in Phase 2, and the 12-rule insight set were removed or moved to later phases.
- v2 lives in `v2/` (not `spendwise-2/`); v1 is at `personal-finance-tracker/Personal-Expenses-Tracker/`.
- Light theme moved to "after Phase 6" (D-15).

Sizes are **relative** (S < M < L), not time estimates. Thresholds marked *(proposed)* are not yet measured.

---

## Revision 3 note (Phase 2C)

- Stages 2A and 2B are complete and merged. Stage 2C is complete on branch `feat/v2-architecture-2c`; results are in `PHASE_2C_COMPLETION_REPORT.md`. Nothing is pushed or merged yet.
- Stage 2C acceptance: Tailwind v4 plugin, Prettier, `@/` alias, explicit `strict`, `.npmrc save-exact` and demo-content removal are done and verified. The template facts the 2C row asked to record are in ADR-003 (note) and `CONFIGURATION_REFERENCE.md`.
- One 2C criterion reads "alias works in build and lint". It works in the build and in TypeScript; Oxlint does not resolve aliases and does not need to, because it does not follow imports.
- Still open for Stage 2D: D-18 (can the linter enforce the boundary rules), the axe scan, and Vitest/Playwright.

---

## 1. How the work is run

| Rule | Detail |
|---|---|
| Gates | Each stage ends with a short report (done, verified how, open). The next stage starts only after your approval. |
| Handoff | I write files and PowerShell commands; you run them on Windows and paste back results (ADR-015). I never claim to have run anything on your laptop. |
| v1 preservation | `git diff --exit-code v1-final -- personal-finance-tracker` returns 0, and the SHA-256 manifest is unchanged, at every stage end. |
| Git | You make every commit and push. |
| Definition of done (every stage) | Acceptance criteria met with evidence · build, lint, tests pass · no unplanned dependency · docs updated · open decisions listed · no real data in the repository. |
| Change control | A new dependency, scope item, or threshold change is raised as a decision first. |

## 2. Overview

```
Phase 1  Discovery and technical audit ──────────────── ✅ done (revised in 2A)
Phase 2  Foundations and toolchain ───────────────────── S
   2A Baseline & architecture finalization ✅ done
   2B React + TypeScript + Vite scaffold ✅ done (merged, PR #1)
   2C Architecture & dependency configuration ✅ done (awaiting your sign-off)
   2D Testing & code-quality infrastructure
   2E Foundation verification
Phase 3  Financial domain engine ─────────────────────── M
Phase 4  Data architecture and migration ─────────────── L
Phase 5  AUREUS design system and adaptive shell ─────── M
Phase 6  Core financial workspace ────────────────────── L   (v1 retirement gate lives here)
Phase 7  Intelligent and adaptive workspace ──────────── M   (starts with the accessible light theme, D-15)
Phase 8  Quality assurance and hardening ─────────────── M
Phase 9  Deployment and release ──────────────────────── S
```

**Why this order:** money/date correctness (3) and data safety (4) come before polish because they carry the highest risks and everything depends on them. Intelligence (7) comes after a usable core (6).

## 3. Phase 2 — Foundations and toolchain

| Stage | Scope | Acceptance criteria (summary) |
|---|---|---|
| **2A** | Docs reconciled, decisions settled, manifest and `.gitignore` proposed | You approve the Phase 2A set (B-1…B-5) |
| **2B** | Unmodified Vite `react-ts` template in `v2/`; install, build, lint, run | A-1…A-13 in `PHASE_2B_EXECUTION_PLAN.md`, notably: v1 diff exit code 0; only template packages; build and lint exit 0; `node_modules`/`dist` ignored; audit recorded |
| **2C** | Tailwind v4 plugin, Prettier, `@/` alias, strict TypeScript, `.npmrc save-exact`, demo content removed, placeholder page | Build and lint exit 0; a Tailwind-styled element renders; `prettier --check` passes; alias works in build and lint; template facts (TS/oxlint config) recorded in an ADR note |
| **2D** | Vitest + Testing Library, Playwright (Chromium) + axe | `npm test` and `npm run e2e` pass; axe scan of the placeholder page has 0 serious/critical findings; a demonstration test runs under a non-IST timezone and shows a different offset; **D-18 answered** (can the linter enforce the boundary rules, else a tiny script test) |
| **2E** | Clean `npm ci`, all scripts, audit, manifest, final report | `Remove-Item node_modules; npm ci` succeeds; build, lint, unit, e2e all pass from clean; audit recorded; manifest unchanged; final Phase 2 report |

If a stage fails because of a tool incompatibility (for example TypeScript 7 with some tool), the fallback is `typescript ~6.0.3` + ESLint + `typescript-eslint` (ADR-003), done as its own documented step.

## 4. Phases 3–9

### Phase 3 — Financial domain engine *(M)*
Pure TypeScript in `v2/src/domain/`: money and currency (integer minor units, registry with exponent), calendar dates and periods, ledger types and Zod schemas including **income**, budget status and pace, income/spent/net and savings rate, aggregates, the starter insight rules.

| ID | Criterion |
|---|---|
| P3-1 | Money table cases pass: `0.1, 0.2, 1.005, 2.675, 10.555, 1e-7, 123456789.99, 1e21, "7", -5, 0, NaN`; parse→format round-trips; sums exact |
| P3-2 | Currency exponent 0, 2, and 3 formatted and parsed correctly |
| P3-3 | All date/period tests pass under `UTC`, `Asia/Kolkata`, `America/Los_Angeles`, including 00:30/23:30, month ends, leap day |
| P3-4 | The three reproduced v1 defects are regression tests (IST 04:39 weekly series; LA month total 140; "This Week" window length) |
| P3-5 | Income/net: no income, zero income, net negative, savings rate undefined when income is 0 |
| P3-6 | Each starter insight rule has a fires-test and a does-not-fire test; identical output for identical input and clock |
| P3-7 | Purity check: no React/Dexie import, no `Date.now`, no `new Date(<string>)` in `domain/` |
| P3-8 | Decisions: D-14 (income categories, refunds, recurring salary), D-17 (`date-fns` needed?) |

### Phase 4 — Data architecture and migration *(L)*
Dexie schema, repositories, v2 export/import, the migration pipeline (backup-file first), backup-age tracking.

| ID | Criterion |
|---|---|
| P4-1 | Migration criteria M-1…M-9 (`DATA_MIGRATION_STRATEGY.md` §14) pass on synthetic fixtures |
| P4-2 | Repository tests (CRUD for expense and income, soft delete + undo, month/category queries) with `fake-indexeddb` |
| P4-3 | Index/key assumptions proven by tests (optional unique `sourceHash`; sentinel budget keys) |
| P4-4 | Export → wipe → import returns identical data; re-import adds 0 rows |
| P4-5 | Two tabs writing never lose a write (v1 defect ROB-05 absent) |
| P4-6 | **Only if real v1 records exist (D-16):** profiler + dry-run on your real data; you review all exceptions before any commit |
| P4-7 | Decisions: D-10 (budget mapping), D-11 (legacy retention) |

### Phase 5 — AUREUS design system and adaptive shell *(M)*
Tokens (dark-first), typography (self-hosted fonts, latin-ext for ₹), primitives, chart primitives with table alternatives, router, Zustand UI store, adaptive shell with **Auto/Compact/Comfortable/Wide override**.

| ID | Criterion |
|---|---|
| P5-1 | A script checks declared text/surface token pairs: all ≥ 4.5:1 (3:1 for declared large-text/UI pairs) |
| P5-2 | Primitives operable by keyboard; axe 0 serious/critical on a kitchen-sink route |
| P5-3 | Layout at 375, 768, 1280 px matches compact/medium/wide; no horizontal scroll at 320 px; the manual override persists after reload |
| P5-4 | Reduced-motion respected; no looping animation |
| P5-5 | ₹ renders in Manrope and IBM Plex Mono; no amounts in Instrument Serif |
| P5-6 | You sign off the brief checklist: no gradients, glass, repeated-card grids; editorial hierarchy |
| P5-7 | Decision D-04 (categorical chart scheme) |

### Phase 6 — Core financial workspace *(L)* — **v1 retirement gate**
Ledger (add, edit, delete + undo, search, filters), **income** entry and categories, overview (income, spent, net, budget), budgets, analytics (month navigation, category, weekly/trend), settings, backup/restore UI, migration wizard, CSV export.

| ID | Criterion |
|---|---|
| P6-1 | Each parity item FEAT-01…13 passes an automated journey; FEAT-14 visible |
| P6-2 | Income journey: add, edit, delete income; overview net and savings rate correct |
| P6-3 | On shared synthetic fixtures v2 totals equal v1 wherever v1 is correct; each difference maps to a documented v1 defect |
| P6-4 | Keyboard-only completion of add, edit, delete+undo, filter, export, set budget |
| P6-5 | The core journey passes under three timezones and around midnight |
| P6-6 | axe 0 serious/critical on every route; every field programmatically labelled |
| P6-7 | "Clear data" requires a backup prompt and typed confirmation |
| P6-8 | CSV export neutralizes `= + - @`; columns match v1 first |
| P6-9 | A 10,000-row ledger stays responsive (*threshold proposed, measured*) |

### Phase 7 — Intelligent and adaptive workspace *(M)*
Stage 7.0: accessible light theme (D-15) with re-derived accent tokens. Then the insight UI with evidence, contextual panel, lifecycle-aware emphasis, threshold settings and dismissal.

| ID | Criterion |
|---|---|
| P7-1 | Every displayed insight shows its evidence; a test fails if one lacks it |
| P7-2 | Evidence numbers match an independent recomputation in tests |
| P7-3 | On "quiet" fixtures: no false alerts; on "noisy" fixtures: intended rules fire |
| P7-4 | Dismissals and thresholds persist; "why am I seeing this?" is available |
| P7-5 | Lifecycle states (no data, few entries, no budget, normal, month-end/start, backup stale) each have a journey |
| P7-6 | Light theme passes the same contrast script and axe checks as dark |
| P7-7 | No outbound network requests (asserted) |

### Phase 8 — Quality assurance and hardening *(M)*
PWA (offline, update prompt), performance measurement, accessibility manual pass, security checks, optional Firefox/WebKit runs.

| ID | Criterion |
|---|---|
| P8-1 | Offline journey passes; upgrade from the previous build preserves data |
| P8-2 | Performance budgets (Architecture §14) measured and recorded |
| P8-3 | axe clean on every route; manual keyboard and screen-reader pass documented |
| P8-4 | CSP active; `npm audit` high/critical resolved or documented; hostile-import tests pass |
| P8-5 | 0 third-party requests across all journeys |
| P8-6 | You verify install, offline, and backup/restore on your own devices |
| P8-7 | Recovery drill: delete the database, restore from export, all data returns |
| P8-8 | Firefox/WebKit runs if time allows; exceptions documented |

### Phase 9 — Deployment and release *(S)*
| ID | Criterion |
|---|---|
| P9-1 | Host chosen (D-09) after reading current free-tier terms; zero recurring cost; build reproducible from the lockfile |
| P9-2 | If v1 records exist: migration executed on your real data, reconciliation clean |
| P9-3 | Rollback plan: previous build redeployable; v1 still runnable and unmodified |
| P9-4 | README, privacy statement, backup/restore and migration guides |
| P9-5 | v1 frozen, not deleted, per D-11 |
| P9-6 | You approve the release and create the tag |

## 5. Actions for you

| # | Action | When |
|---|---|---|
| U-1 | Approve Phase 2A and answer B-1…B-5 | Done |
| U-2 | Add `.gitignore` (and optional `.gitattributes`); run the manifest commands; report the result | Done |
| U-3 | *(Optional)* Tell me how v1 is hosted/opened and whether real records exist (D-01, D-16) | Any time before Phase 4 |
| U-4 | *(Only if real records exist)* Run the profiler and raw-backup snippets (Migration Appendix A/B); keep the backup **outside** the repository | Before Phase 4 |
| U-5 | Review `PHASE_2C_COMPLETION_REPORT.md`; decide on pushing the branch and merging; approve Stage 2D | Now |

## 6. Critical path and cuts

- **Critical path:** 2 → 3 → 4 → 6 → 8 → 9. Phase 5 can overlap Phase 4.
- **Cut first if scope must shrink:** non-starter insight rules; light theme; recurring detection; Firefox/WebKit runs. **Never cut:** Phases 3 and 4 safety criteria, the parity gate, accessibility and privacy checks.

## 7. Risk burn-down

| Risk | Burned down in |
|---|---|
| R-04, R-12, R-37, R-39 (toolchain, versions) | Phase 2 |
| R-05, R-10, R-11, R-34 (money/date/income correctness) | Phase 3 |
| R-01, R-02, R-03, R-09, R-24, R-25, R-26, R-35 (data) | Phase 4 |
| R-13, R-14, R-15, R-20 (design, a11y) | Phase 5 |
| R-06, R-07 (parity, scope) | Phase 6 |
| R-19 (insight quality) | Phase 7 |
| R-16, R-21, R-22, R-23, R-27 (PWA, privacy, security, perf) | Phase 8 |
| R-17, R-18 (hosting terms, sync expectations) | Phase 9 |

## 8. Recommended next step

**Review the Phase 2C report, decide what to do with the branch (push, pull request, merge), and approve Stage 2D** (testing and code-quality infrastructure: Vitest, Testing Library, Playwright with axe, and the answer to D-18). Stage 2C changed nothing in v1 and can be undone commit by commit.
