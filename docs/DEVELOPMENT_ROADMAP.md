# SpendWise 2.0 — Development Roadmap

**Date:** 2026-12-18 · **Status:** Proposal. **No phase after Phase 1 starts without your explicit approval.** Evidence tags: `PROJECT_CONTEXT.md` §1.

All thresholds below marked **(proposed)** are targets I am recommending for you to ratify; none has been measured yet. Sizes are **relative** (S < M < L), not time estimates, because I cannot see your availability and the work runs through usage-limited sessions (R-08).

---

## 1. How the work is run

| Rule | Detail |
|---|---|
| **Gates** | Each phase ends with a written report (what was done, test results, deviations, open items). The next phase begins only after you approve. |
| **Staging** | Each phase is split into stages small enough to finish in one session. Every stage ends with a self-contained checkpoint. |
| **Handoff (D-08, proposed)** | I build and test in my cloud sandbox, then deliver a zip of the project plus a test report and run instructions. You run it locally and tell me what you observe. I never claim something works on your machine unless you confirm it. |
| **v1 preservation** | v1 files are untouched throughout; a SHA-256 manifest of them is recorded at the start of Phase 2 and re-checked at every phase end. |
| **No commits/pushes** | I will not run `git commit`/`git push` on your behalf. I can prepare commit messages. |
| **Definition of Done (every phase)** | Acceptance criteria met · tests green · lint and types clean · a11y gate green · docs updated · risk register reviewed · no new unapproved dependency. |
| **Change control** | Any new dependency, scope item, or threshold change is raised as a decision (D-nn) before it is applied. |

## 2. Phase overview

```
Phase 1  Discovery & audit ─────────────────────────────── ✅ complete, awaiting approval
   │
   ▼  (approvals + decisions D-01, D-02, D-05, D-08, install permission)
Phase 2  Foundations & toolchain spike ───────────── S
   ▼
Phase 3  Domain core (money, time, budgets, insights) ─ M
   ▼
Phase 4  Data layer & migration ─────────────────── L   ← highest risk, earliest real-data rehearsal
   ▼
Phase 5  AUREUS design system & adaptive shell ───── M   (can overlap with Phase 4 stages)
   ▼
Phase 6  Feature parity (v1 retirement gate) ─────── L
   ▼
Phase 7  Intelligent workspace ──────────────────── L
   ▼
Phase 8  Hardening: PWA, performance, a11y, security ─ M
   ▼
Phase 9  Release & v1 retirement ────────────────── S
```

Rationale for the order: correctness (3) and data safety (4) come **before** polish, because they carry the highest risks (R-01, R-03, R-05, R-10, R-11) and because every later phase depends on them. The adaptive/intelligent features (7) come **after** parity (6) so a usable replacement for v1 exists before ambitions grow (R-07).

---

## 3. Actions for you now (optional but valuable; none modifies v1)

| # | Action | Benefit |
|---|---|---|
| U-1 | Run `git status --short --branch`, `git log --oneline -5`, `git remote -v` and share the output | Closes the Git-state gap (audit §2.2) |
| U-2 | Run `node -v && npm -v` | Confirms Node ≥ 22.12 (audit §2.3) |
| U-3 | Tell me how/where v1 is opened (URL or file) | Resolves D-01, the migration design |
| U-4 | In v1's console run **Appendix A** (profiler; prints counts only) and share the output | Real data shape without exposing records |
| U-5 | In v1's console run **Appendix B** (raw backup) and keep the file somewhere safe | A safety copy before any work begins |
| U-6 | Create a Git tag `v1-final` (or copy the folder) | Preservation baseline (R-28) |

---

## 4. Phases and acceptance criteria

### Phase 2 — Foundations and toolchain spike *(Size S)*

**Objective:** a working, empty, fully-gated v2 skeleton proving the whole toolchain end-to-end before any feature work.

**Prerequisites:** audit approval; D-01, D-02, D-05, D-08; **explicit permission to install dependencies**; D-12 (router, lint, test-support packages).

**Deliverables:** scaffold per `PROPOSED_ARCHITECTURE.md` §4 (Vite + React + TS + Tailwind v4); committed exact-pinned lockfile; ESLint/Prettier with boundary rules; Vitest, Playwright, axe wired; PWA skeleton; self-hosted fonts; CI-style `npm run verify` script; ADRs for the spike decisions.

| ID | Acceptance criterion | Measure |
|---|---|---|
| P2-1 | Clean install | `npm ci` succeeds with 0 `ERESOLVE`/peer warnings on Node ≥ 22.12 (≥ 22.22 if `react-router@8`) |
| P2-2 | Types and build | `tsc --noEmit` = 0 errors (strict); `vite build` exits 0 |
| P2-3 | Lint and boundaries | `eslint` = 0 errors; a deliberately violating fixture file **fails** the boundary rules (proves they are active) |
| P2-4 | Unit test harness | `vitest run` passes; coverage report is produced |
| P2-5 | E2E harness | Playwright smoke passes on Chromium, Firefox, and WebKit |
| P2-6 | Accessibility gate | axe: **0** serious/critical violations on the shell |
| P2-7 | Offline | After first load, an offline reload succeeds (Playwright offline mode) |
| P2-8 | Privacy | 0 third-party network requests during load (asserted) |
| P2-9 | Fonts | Screenshot test shows ₹ rendered in Manrope and IBM Plex Mono (latin-ext loaded); Instrument Serif never used for amounts |
| P2-10 | Timezone test mechanism | A demonstration test runs under `UTC`, `Asia/Kolkata`, `America/Los_Angeles` and observes different `getTimezoneOffset()` values |
| P2-11 | v1 untouched | SHA-256 manifest of v1 files identical at start and end |

### Phase 3 — Domain core *(Size M)*

**Objective:** the pure, fully-tested logic that every screen depends on, with v1's defects fixed and proven fixed.

**Deliverables:** `domain/money`, `domain/time`, `domain/ledger` (Zod schemas), `domain/budgets`, `domain/analytics`, `domain/insights` (engine + parity rules), synthetic fixtures.

| ID | Acceptance criterion | Measure |
|---|---|---|
| P3-1 | Coverage | ≥ **95 %** line and branch coverage on `src/domain/**` (proposed) |
| P3-2 | Money exactness | All table cases pass: `0.1, 0.2, 1.005, 2.675, 10.555, 1e-7, 123456789.99, 1e21, "7", -5, 0, NaN`; 10,000 random round-trips `parse(format(x)) = x`; sums of 10,000 amounts exact |
| P3-3 | Timezone independence | Entire suite passes under `UTC`, `Asia/Kolkata`, `America/Los_Angeles` |
| P3-4 | v1 regressions pinned | Three reproduced defects exist as failing-before/passing-after tests: IST 04:39 weekly series (DATE-02), LA month total ₹140 (DATE-01), "This Week" window length (DATE-04) |
| P3-5 | Calculation parity | Each v1 calculation (CALC-01…12) has a test that documents intended behaviour; fixed defects are labelled "v1 bug, now fixed" |
| P3-6 | Determinism | Insight engine output is byte-identical across 1,000 runs with the same input and clock |
| P3-7 | Rule quality | Every rule has ≥ 1 *fires*, ≥ 1 *does not fire*, and boundary tests |
| P3-8 | Purity | Grep/lint gate: no `Date.now`, no `new Date(<string>)`, no React/Dexie import in `domain/**` |
| P3-9 | Currency scope | D-06 decision implemented in the types |

### Phase 4 — Data layer and migration *(Size L)*

**Objective:** durable storage, backup/restore, and the safe v1 migration, rehearsed on your real data early (before UI polish).

**Deliverables:** Dexie schema v1; repositories; migration pipeline M0–M7 (headless first, thin UI later); v2 export/import; storage persistence and backup-age tracking.

| ID | Acceptance criterion | Measure |
|---|---|---|
| P4-1 | Migration criteria | **M-1 … M-9** in `DATA_MIGRATION_STRATEGY.md` §14 all met on all fixtures |
| P4-2 | Repositories | CRUD, soft delete + undo, month and category queries tested with `fake-indexeddb` |
| P4-3 | Index assumptions proven | Tests confirm: records without `sourceHash` don't violate the unique index; sentinel-string budget keys index correctly (assumptions in architecture §5) |
| P4-4 | Schema upgrades | A test opens a v1-schema database fixture with a (dummy) v2 schema and preserves all rows |
| P4-5 | Export/import round-trip | Export → wipe → import yields identical rows (checksum equality), 0 duplicates on re-import |
| P4-6 | Multi-tab | Two tabs writing concurrently never lose a write (the v1 defect ROB-05 is absent) |
| P4-7 | Backup awareness | `lastBackupAt` updates on export; stale threshold computed from the injected clock |
| P4-8 | **Real-data rehearsal (M-10)** | You run the profiler and a **dry-run** on your real data; every exception reviewed by you; **no commit** until you sign off |

### Phase 5 — AUREUS design system and adaptive shell *(Size M)*

**Objective:** the visual and interaction foundation, accessible by construction. Can overlap with Phase 4 stages.

**Deliverables:** tokens (`@theme`), typography components, primitives, chart primitives with table alternatives, motion tokens, the adaptive shell (compact/medium/wide), an internal kitchen-sink route (no new dependency).

| ID | Acceptance criterion | Measure |
|---|---|---|
| P5-1 | Token contrast | A script checks every declared text/surface pair: **all ≥ 4.5:1** (3:1 only for declared large-text/UI pairs); Sage/Terracotta never used as small text on Forest |
| P5-2 | Accessibility | axe **0** serious/critical on the kitchen-sink route in every supported theme; every primitive operable by keyboard alone |
| P5-3 | Adaptive layout | Playwright screenshots at 375, 768, and 1280 px show compact / medium / wide layouts; no horizontal scroll at 320 px |
| P5-4 | Motion | All motion respects `prefers-reduced-motion` (test); durations only from tokens; no looping animation |
| P5-5 | Typography | Fonts self-hosted; ₹ visually asserted; no amounts in Instrument Serif |
| P5-6 | Brief compliance review | Checklist signed off by you: no gradients, no glass, no repeated-card grids, editorial hierarchy present |
| P5-7 | Decisions | D-03 (light mode), D-04 (categorical scheme), D-13 (adaptive definition) resolved |
| P5-8 | Shell weight | Shell route JS ≤ budget (architecture §14) |

### Phase 6 — Feature parity *(Size L)* — **the v1 retirement gate**

**Objective:** everything v1 does, done correctly, plus the highest-value gaps.

**Deliverables:** `features/ledger`, `overview`, `analytics`, `budgets`, `settings`, onboarding/migration UI; edit expense; month navigation; custom categories (per D-07); CSV export.

| ID | Acceptance criterion | Measure |
|---|---|---|
| P6-1 | Parity checklist | Each of FEAT-01…13 (`FEATURE_INVENTORY.md` §3.1) passes an automated E2E test; FEAT-14 visible |
| P6-2 | Numerical equivalence | On shared synthetic fixtures, v2 totals equal v1's wherever v1 is correct; every difference is a documented v1 defect (CALC/DATE IDs) |
| P6-3 | Keyboard-only | Add, edit, delete+undo, filter, export, and set a budget completable without a pointer |
| P6-4 | Timezone E2E | The same journey passes under the three timezones, and around midnight (clock pinned to 00:30 and 23:30) |
| P6-5 | Accessibility | axe **0** serious/critical on every route; every form control has a programmatic label (A11Y-01 closed) |
| P6-6 | Scale | 10,000-row ledger: scroll without jank; add/edit visible in ≤ 100 ms (proposed) |
| P6-7 | Safe destruction | "Clear data" requires a backup prompt and typed confirmation; recoverable within the undo window |
| P6-8 | CSV | Export neutralises `= + - @` prefixes; opens correctly in spreadsheets; columns match v1 first |
| P6-9 | Gap decisions | D-07 scope delivered exactly as agreed |

### Phase 7 — Intelligent workspace *(Size L)*

**Objective:** the deterministic, explainable intelligence and the adaptive behaviour.

**Deliverables:** full rule set (architecture §7) wired to the UI; contextual evidence panel; lifecycle-aware emphasis; settings for thresholds; dismiss/mute.

| ID | Acceptance criterion | Measure |
|---|---|---|
| P7-1 | Explainability | 100 % of displayed insights expose an evidence list; a test fails if an insight lacks one |
| P7-2 | Reproducibility | For each rule, the numbers in `evidence` match an independent recomputation in tests |
| P7-3 | Precision control | On curated "quiet" fixtures, 0 false-positive alerts; on curated "noisy" fixtures, each intended rule fires |
| P7-4 | User control | Dismissals and thresholds persist across reloads; adaptive emphasis is inspectable ("why am I seeing this?") |
| P7-5 | Adaptive states | Each lifecycle state (no data, few entries, no budget, normal, month-end, month-start, backup-stale) has an E2E demonstration |
| P7-6 | Contextual panel | Selecting a transaction/category/day/insight opens evidence, history, and actions; works at all 3 layout modes |
| P7-7 | No network | 0 outbound requests during intelligence features (asserted) |
| P7-8 | Thresholds ratified | Proposed defaults reviewed and approved or changed by you |

### Phase 8 — Hardening: PWA, performance, accessibility, security *(Size M)*

| ID | Acceptance criterion | Measure |
|---|---|---|
| P8-1 | Cross-browser | Full E2E on Chromium, Firefox, and WebKit; any exception documented |
| P8-2 | Offline and updates | Offline journey passes; update prompt appears on a new build; upgrading preserves all data (tested from the previous build fixture) |
| P8-3 | Performance budgets | Meet architecture §14 on a throttled mid-tier mobile profile (**measured**, results attached) |
| P8-4 | Accessibility | axe 0 serious/critical everywhere; documented manual screen-reader pass (browsers/readers you have available) |
| P8-5 | Security | CSP active and verified; `npm audit` shows 0 high/critical (or each is documented with rationale); import fuzz tests pass |
| P8-6 | Privacy | 0 third-party requests across all E2E journeys |
| P8-7 | Device check | You verify install, offline, and backup/restore on your real phone and laptop; iOS/Safari storage behaviour verified if applicable (AS-2) |
| P8-8 | Recovery drill | Delete the v2 database, restore from a v2 export — all data returns |

### Phase 9 — Release and v1 retirement *(Size S)*

| ID | Acceptance criterion | Measure |
|---|---|---|
| P9-1 | Hosting | D-09 decided after reading current provider terms; deployed at zero recurring cost; the release is reproducible from the lockfile |
| P9-2 | Real-data cutover | Migration (Path A or B) executed on your real data, reconciliation report clean (M-1…M-5) |
| P9-3 | Rollback plan | Previous build redeployable; v1 still runnable and unmodified |
| P9-4 | Documentation | README, privacy statement, backup/restore guide, migration guide |
| P9-5 | v1 retirement | v1 frozen (not deleted); retention period per D-11; deletion only on your instruction |
| P9-6 | Sign-off | You approve the release; tagging (`v2.0.0`) is done by you |

---

## 5. Critical path and parallelism

- **Critical path:** 2 → 3 → 4 → 6 → 8 → 9. Phase 7 depends on 3 and 6; Phase 5 depends on 2 and can run alongside 4.
- **Earliest real-data feedback** is Phase 4 (P4-8), deliberately before UI polish, so surprises in your actual data surface while changes are cheap.
- **Cuttable if scope must shrink** (in this order): Phase 7 rules marked "New" in the architecture table; Light "paper" mode; custom categories; recurring detection. **Not cuttable:** Phases 3, 4, 8 safety criteria, and the parity gate.

## 6. Risk burn-down by phase

| Risk | Burned down in |
|---|---|
| R-04 (TS 7 conflict), R-12 (new majors), R-28 (Git baseline) | Phase 2 |
| R-05, R-10, R-11 (money/date correctness) | Phase 3 |
| R-01, R-02, R-03, R-09, R-24, R-25, R-26 (data) | Phase 4 |
| R-13, R-14, R-15, R-20 (design/a11y) | Phase 5 |
| R-06, R-07 (parity, scope) | Phase 6 |
| R-19 (insights quality) | Phase 7 |
| R-16, R-21, R-22, R-23, R-27 (PWA, privacy, security, perf) | Phase 8 |
| R-17 (hosting terms), R-18 (sync expectations) | Phase 9 / scope statement |

## 7. Recommended next phase

**Proceed to Phase 2 — Foundations and toolchain spike**, after you:

1. **Approve** (or amend) this audit and documentation set.
2. **Decide** D-01 (how v1 is opened/hosted), D-02 (TypeScript `~6.0.3` recommended), D-05 (v2 beside v1 in the same repo, recommended), D-08 (handoff mode).
3. **Grant explicit permission to install dependencies** in the new v2 scaffold, and approve or modify the additions in `PROPOSED_ARCHITECTURE.md` §2.2 (D-12), including the router choice.
4. *(Optional, recommended)* Complete actions U-1 … U-6 above.

Phase 2 is small, low-risk, and reversible (it creates only a new `spendwise-2/` folder), and it retires the largest technical unknowns (toolchain compatibility, timezone test mechanism, offline/PWA, privacy assertions) before any feature investment.
