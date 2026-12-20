# SpendWise 2.0 — Technical Risk Register

**Date:** 2026-12-18 (revision 2: 2026-12-20; revision 3, Phase 2C: 2026-12-20) · Evidence tags: `PROJECT_CONTEXT.md` §1.

**Scoring:** Likelihood (L) and Impact (I) each 1–5. **Score = L × I.** Bands: **15–25 Critical · 10–14 High · 5–9 Medium · 1–4 Low.** Scores are my judgement, not measurements; where a risk is already **certain** (verified), L = 5.

---

## 0. Revision 2 changes (Phase 2A)

Where this section and a row in §1 disagree, **this section wins**. Evidence tags now include **[USER]** and **[REC]** (`PROJECT_CONTEXT.md` §1).

**Resolved**

| ID | Why |
|---|---|
| R-28 Git baseline unknown | You confirmed the repository, branch `develop`, tag `v1-final`, and baseline commit `8a4b09b` **[USER]** |
| R-31 Node below 22.12 | You confirmed Node v26.14.0 **[USER]**; it satisfies the ranges recorded in Phase 1 |

**Changed**

| ID | Change |
|---|---|
| R-04 TypeScript 7 vs lint toolchain | Reduced to **L3 × I3 = 9**. The official Vite template uses TypeScript ~7.0.2 with **oxlint** and no ESLint **[V]**, which avoids the `typescript-eslint` conflict. Remaining risk: tools lagging TypeScript 7, and oxlint rule coverage (R-37). Fallback: `typescript ~6.0.3` + ESLint **[V-P1]** |
| R-01 v2 cannot see v1 data | Reduced to **L3 × I5 = 15**: the backup-file path is now primary (ADR-008), so same-origin reads are optional. v1 hosting is still unconfirmed |
| R-08 Delivery/verification limits | Mitigated: you run commands locally on Windows and paste results (ADR-015) |
| R-07 Scope explosion | Raised by income scope. Mitigation: starter insight rule set, staged dependencies, proportionality (ADR-013) |
| R-12 Many new major versions | Mitigated by incremental installs and a real spike (2B–2E) |
| R-09 Dirty legacy data | Unchanged, but the real-data rehearsal is **conditional** on records existing (D-16) |

**New**

| ID | Risk | L | I | Score | Mitigation |
|---|---|---|---|---|---|
| R-34 | **Income model ambiguity** — refunds, signed vs positive amounts, savings-rate meaning when income is 0 | 3 | 3 | 9 | ADR-007: positive amounts plus `kind`; savings rate undefined when income is 0; decide refunds in D-14 before Phase 3 |
| R-35 | **Real financial data committed to Git** (the repository may be public — unconfirmed) | 2 | 5 | 10 | `.gitignore` rules for backup/export files; backups kept outside the repository; synthetic test data only (Standards §7, §10) |
| R-36 | **Windows line endings** change hashes or make Git report v1 files as modified | 3 | 3 | 9 | Two hashes in the manifest (LF-normalized and raw); `.gitattributes` scoped to `v2/` only; `git diff --exit-code v1-final` as the check |
| R-37 | **oxlint or TypeScript-7 tooling gaps** — boundary or accessibility lint rules unavailable, or a tool needing TypeScript < 6.1 | 3 | 3 | 9 | D-18 answered in Stage 2D; fallback to a tiny script test or ESLint |
| R-38 | **Windows environment friction** — PowerShell script policy, synced folders, path length, file locks | 3 | 2 | 6 | Standards §13; plans use PowerShell and note `npm.cmd` workaround |
| R-39 | **Version drift between install stages** | 2 | 3 | 6 | Lockfile committed; `save-exact`; checks after every install |

---

## 0.1 Revision 3 changes (Phase 2C)

Where this section and a row in §1 disagree, **this section wins**. Evidence is from command output you pasted (**[V]**) unless marked.

| ID | Change |
|---|---|
| R-04 TypeScript 7 vs lint toolchain | Reduced to **L2 × I3 = 6**. TypeScript 7.0.2, Oxlint 1.98.0, Vite 8.4.4, Tailwind 4.3.5 and Prettier 3.10.3 are installed together; build, lint and the formatting check exit 0 in the final run **[V]** (earlier formatting runs failed only on starter files; `PHASE_2C_COMPLETION_REPORT.md` §2.1.1). Remaining: tools we add later (Vitest, Playwright, Dexie, Zod, React Hook Form types) may lag TypeScript 7 |
| R-12 Many new major versions | Partly burned down: two clean installs, 0 vulnerabilities, no peer errors **[V]**. Closes after 2E (`npm ci` from clean) |
| R-37 Oxlint or TypeScript 7 tooling gaps | Unchanged (9). Oxlint runs with two explicit rules and no boundary or accessibility rules. D-18 is answered in Stage 2D |
| R-38 Windows environment friction | Unchanged (6). Observed in 2B–2C: Git's pager (`less`) swallowed pasted commands and `less` wrote two stray files into the repository (removed with `git clean`); the repository was moved out of OneDrive. Mitigation: `$env:GIT_PAGER = 'cat'` and `git --no-pager` in every command |
| R-39 Version drift between install stages | Reduced to **L2 × I2 = 4**. `save-exact` is on for new packages and the lockfile pins everything; template packages still use `^`/`~` ranges (see `DEPENDENCY_INSTALLATION_REPORT.md` §5) |
| **R-40 (new)** Web fonts not loaded; ₹ glyph coverage | **L4 × I2 = 8.** The shell shows fallback fonts. Instrument Serif has no ₹ glyph; Manrope and IBM Plex Mono include it only in their latin-ext subsets **[V-P1]**. Mitigation: self-host latin-ext subsets in Phase 5 and render amounts in the sans or mono face; check ₹ rendering visually |
| **R-41 (new)** Node 26 engine compatibility unverified for the full dependency tree | **L2 × I2 = 4.** No `EBADENGINE` was seen in pasted output, but the 2B install output began after any early warnings, and the Phase 2A per-package check was blocked **[V-P1]**. Mitigation: a clean `npm ci` in Stage 2E, reading every warning |

Resolved in 2C: the standards file's `strict` assumption (now **[V]**: on by default in TypeScript 7.0.2 and set explicitly), and D-08 (handoff mode: ADR-015 accepted via B-3, in use since 2B).

---

## 1. Ranked register

### 1.1 Critical and High

| ID | Risk | Evidence | L | I | Score | Mitigation | Phase | Status |
|---|---|---|---|---|---|---|---|---|
| **R-01** | **v2 cannot see v1's data** because `localStorage` is per-origin. A different host, port, path-on-shared-host, or `file://` vs `http://` makes the user's history appear to have vanished. | Origin rule is standard browser behaviour **[ASSUMPTION]**; v1 hosting **[UNVERIFIED]** | 4 | 5 | **20** | Resolve D-01 first. Plan **both** paths: same-origin direct read, and file-based import of a raw backup (Appendix B snippet). Never rely on a single path. | 2/4 | Open |
| **R-02** | **Migration bug destroys or corrupts data.** | — | 2 | 5 | **10** | Non-destructive by design: legacy keys are **never** modified or deleted by v2; mandatory backup before any write; single-transaction commit; journal; reconciliation; rollback. See `DATA_MIGRATION_STRATEGY.md`. | 4 | Mitigated by design |
| **R-03** | **Local-first data loss** — user clears site data, browser evicts storage, device is lost or reset. IndexedDB is not a backup. Safari/iOS may evict script-writable storage for non-installed sites after a period of inactivity. | Eviction behaviour **[ASSUMPTION]** — verify per browser before release | 3 | 5 | **15** | Request persistent storage (`navigator.storage.persist()`); installable PWA; **first-class full-fidelity export/import**; backup-age indicator and reminders; optional File System Access API auto-backup where supported; plain-language privacy/backup explainer. | 4/8 | Open |
| **R-04** | *(Revised — see §0)* **TypeScript 7 conflicts with the lint toolchain.** `typescript-eslint@8.76.0` accepts `typescript >=4.8.4 <6.1.0`; npm `latest` is **7.1.2**. A plain install of both yields a peer conflict. | **[V-REG]** Reproduced: `npm install --package-lock-only typescript@7.1.2 eslint typescript-eslint` fails with `ERESOLVE … peer typescript@">=4.8.4 <6.1.0" from typescript-eslint@8.76.0`. The entire stack plus tooling resolves cleanly with `typescript@~6.0.3`. | 5 | 3 | **15** | **D-02:** pin `typescript@~6.0.3` (latest 6.x on registry; inside the supported range) and revisit TS 7 once tooling declares support. Verify with a scaffold spike before Phase 3. | 2 | **Open — needs decision** |
| **R-05** | **No test net around money maths.** v1 has zero tests, and its calculations are verifiably wrong in places. A rewrite can reproduce, or newly introduce, errors silently. | [V-CODE], [V-TEST] | 4 | 4 | **16** | Build the domain core first (pure TypeScript, injected clock, integer minor units) with Vitest, including a golden-fixture suite and property-based tests (see R-29); gate every later phase on its pass. | 3 | Open |
| **R-06** | **Parity regression.** Users lose a v1 behaviour they rely on. | `FEATURE_INVENTORY.md` | 3 | 4 | **12** | Explicit parity gate checklist (FEAT-01…13), each with an automated test, before v1 is retired. | 6 | Open |
| **R-07** | **Scope explosion.** "Intelligent adaptive workspace" is much larger than v1's 17 functions. Risk of never reaching a usable release. | — | 4 | 4 | **16** | Parity first, intelligence second. Hard phase exit criteria. D-07 fixes scope for 2.0. | All | Open |
| **R-08** | **Delivery/verification limits.** This work is run through a free-tier Claude desktop session with no access to your filesystem, terminal, or Git. Future phases would be built and tested in a cloud sandbox and delivered as files for you to run. Usage limits may interrupt long phases. | Stated by you; sandbox behaviour verified | 4 | 3 | **12** | D-08: agree the handoff format (zip of the project + run instructions + test report); keep phases small enough to finish in one session; every phase ends with a self-contained checkpoint. | All | Open |
| **R-09** | **Legacy data is dirty in ways v1 allows.** Verified failure modes: non-array JSON, `null` fields, string ids, unknown categories, invalid dates, >2-decimal amounts, duplicate ids, identical rows. | [V-TEST], [V-CODE] | 3 | 4 | **12** | Lenient legacy schema; **quarantine** (never silently drop) invalid rows; dry-run report; user reviews exceptions. | 4 | Mitigated by design |
| **R-10** | **Date/timezone errors recur in v2.** v1 mixes UTC-parsed date strings with local-time methods. | [V-TEST] | 4 | 4 | **16** | Calendar-date value type (`YYYY-MM-DD`), never `new Date('YYYY-MM-DD')`; one period module; injected clock; tests run under multiple `TZ` values (including UTC−8 and UTC+5:30) and around midnight and month ends. | 3 | Open |
| **R-11** | **Floating-point money.** | [V-CODE] | 3 | 4 | **12** | Integer minor units (paise) everywhere; decimal-string parsing at the form boundary; migration reports rows needing rounding. | 3/4 | Mitigated by design |
| **R-12** | **Very new major versions across the whole stack.** Registry shows: React 19.3, Vite 8, Vitest 5, Tailwind 4.3, Zod 4, Recharts 3, Motion 15, `lucide-react` 1.x, `vite-plugin-pwa` 2.0, ESLint 10, `react-router` 8. Less community history, more breaking-change surface, and tight peer ranges (for example `@vitejs/plugin-react@6` requires `vite@^8`). | **[V-REG]** for versions/peers; "less community history" is **[ASSUMPTION]** | 3 | 3 | **9** | Exact-pin with a committed lockfile; do a scaffold spike (build + test + PWA + e2e on one trivial page) before real work; upgrade only deliberately. | 2 | Open |

### 1.2 Medium

| ID | Risk | Evidence | L | I | Score | Mitigation | Phase |
|---|---|---|---|---|---|---|---|
| **R-13** | **Fonts lack ₹.** Instrument Serif has **no** ₹ glyph in any shipped subset; Manrope and IBM Plex Mono have it only in `latin-ext` files. Missed subsets cause a silent system-font fallback on the most important character in the app. | **[V-TEST]** | 5 | 2 | **10** | Never use Instrument Serif for amounts; load latin-ext subsets for Manrope and Plex Mono; add a visual-regression check that renders ₹. | 5 |
| **R-14** | **Palette contrast.** Champagne/Sage/Emerald/Terracotta fail on Ivory; Sage and Terracotta fail body-size on Forest. | **[V-TEST]** | 5 | 3 | **15** → managed | Dark-first; derive darker accent tokens for a light theme (D-03); contrast checked in CI against token pairs; never colour-only meaning. | 5 |
| **R-15** | **Dual source of truth** (Zustand vs Dexie) causes stale or inconsistent UI. | design risk | 3 | 3 | **9** | Dexie `liveQuery` is the only source of persistent data; Zustand holds **UI state only** (filters, panel, theme). Enforce by folder rules (see architecture §4). | 5 |
| **R-16** | **Service-worker update hazards.** Users stuck on an old build; a new build opens a database schema older code can't read; or the reverse. | **[ASSUMPTION]** (general PWA experience) | 3 | 4 | **12** | Explicit update prompt (no silent skip-waiting); Dexie versioned upgrades; app-version vs schema-version handshake; Playwright test of upgrade path. | 8 |
| **R-17** | **Free-hosting terms change** (limits, acceptable use, commercial restrictions on some "hobby" tiers). | **[ASSUMPTION]**; I did not verify provider pricing | 3 | 3 | **9** | Static-only output (portable to any host); pick a host at D-09 after reading current terms; no server features, so migration between hosts is a re-upload. | 9 |
| **R-18** | **No cross-device sync.** Hybrid local-first without a server means phone and laptop hold separate data. Users may expect sync. | — | 4 | 3 | **12** | Set expectations in scope (D-07). Provide encrypted-file export/import as the manual bridge. Future option, if wanted: user-supplied storage (their own file/drive). No paid backend. | 7+ |
| **R-19** | **Deterministic insights mislead or annoy** (false positives, or advice that feels authoritative). | — | 3 | 3 | **9** | Every insight shows its evidence and calculation; thresholds are named constants with tests; "dismiss/mute" per rule; conservative default sensitivity; no advice language beyond arithmetic. | 7 |
| **R-20** | **Accessibility regression under a premium visual style** (custom charts, motion, serif at small sizes, low-contrast "quiet luxury"). | v1 already has critical axe violations **[V-TEST]** | 3 | 4 | **12** | axe checks in every Playwright run (zero serious/critical gate); reduced-motion support; minimum sizes for serif; chart text alternatives; manual screen-reader pass per release. | 5–8 |
| **R-21** | **Privacy drift** — an analytics snippet, a CDN font, or a dependency that phones home would contradict "privacy-first". v1 already makes a third-party request (Chart.js CDN) **[V-CODE]**. | — | 2 | 4 | **8** | Self-host everything; strict CSP (`default-src 'self'`; `connect-src 'self'`); Playwright test asserting **zero third-party network requests** at runtime. | 2/8 |
| **R-22** | **Supply-chain and install-script risk** in a ~25-package toolchain. | **[ASSUMPTION]** | 2 | 4 | **8** | Lockfile, `npm ci`, `--ignore-scripts` for the lockfile resolution step (used already in this audit), `npm audit` in CI, minimal dependency growth. | 2+ |
| **R-23** | **Bundle size and chart cost.** Recharts plus React plus Motion plus Dexie plus Zod can bloat first load. | **[ASSUMPTION]**; not measured | 3 | 3 | **9** | Route-level code splitting; lazy-load Recharts; measured performance budget (see roadmap); `vite build` size report in CI. | 2/8 |
| **R-24** | **IndexedDB schema evolution** — Dexie upgrades are one-way. | — | 2 | 4 | **8** | Backup before upgrade; upgrade tests from every previous version fixture; never reuse a version number. | 4+ |
| **R-25** | **Legacy writes after migration.** If the user keeps using v1 after importing, data diverges. | — | 3 | 3 | **9** | Idempotent re-import (fingerprints), "import new rows only" mode; recommend freezing v1 after cutover; D-11. | 4/9 |
| **R-26** | **Multi-tab in v2** (same lost-update class as v1). | v1 behaviour **[V-TEST]** | 3 | 3 | **9** | IndexedDB transactions are per-operation (no whole-array overwrite); `liveQuery` updates other tabs; Web Locks around migration/import **[ASSUMPTION: API availability]**. | 4 |
| **R-27** | **CSV/JSON import as an attack or corruption vector** (formula injection on export; malformed rows or oversized files on import). | **[V-CODE]** for v1 export | 2 | 3 | **6** | Zod-validate every import; size limit; neutralise formula prefixes on export; escape-by-default rendering; ban `dangerouslySetInnerHTML` via lint rule. | 4/6 |
| **R-28** | *(Resolved — see §0)* **Git baseline unknown.** No history is visible, so rollback of v1 itself is unproven. | **[UNVERIFIED]** | 3 | 3 | **9** | Before Phase 2: tag/branch `v1-final`; keep v1 files untouched; v2 on its own branch/folder (D-05). | 2 |

### 1.3 Low

| ID | Risk | Mitigation |
|---|---|---|
| **R-29** | Property-based testing library (`fast-check@5.0.1` **[V-REG]**) is an extra, unapproved dependency. | Request approval at Phase 3; fall back to table-driven tests. |
| **R-30** | Router is not in the proposed stack. `react-router@8.5.5` needs Node **≥ 22.22.0** and React ≥ 19.2.7 **[V-REG]**; `@tanstack/react-router@1.171.0` has no such Node constraint listed. | Decision D-12; spike both if needed. |
| **R-31** | *(Resolved — see §0)* User's Node is below 22.12 (Vitest 5 would not run). | **[UNVERIFIED]** — check `node -v` (see audit §2.3); use a Node version manager. |
| **R-32** | Locale/currency hard-coded to INR in v1. | D-06; `Intl.NumberFormat` with settings-driven locale/currency from day one. |
| **R-33** | Browser coverage: v1 tests ran in Chromium only. | Playwright projects for Chromium, Firefox and WebKit in Phase 8. |

---

## 2. Dependency compatibility findings (from the registry)

Details and the full table are in `PROPOSED_ARCHITECTURE.md` §2. In brief **[V-REG]**:

- **Resolved cleanly (lockfile-only, no peer conflicts):** react, react-dom, typescript, vite, @vitejs/plugin-react, tailwindcss, @tailwindcss/vite, motion, recharts, zustand, dexie, zod, react-hook-form, @hookform/resolvers, lucide-react, date-fns, vite-plugin-pwa, vitest, @playwright/test, @types/react, @types/react-dom. A second resolution adding the recommended extras (`dexie-react-hooks`, `typescript-eslint`, `eslint`, `jsdom`, Testing Library, `fake-indexeddb`, `react-router`, `fast-check`, `prettier`, `@axe-core/playwright`, `@vitest/coverage-v8`, font packages) with `typescript@~6.0.3` also resolved with no conflicts.
- **Conflict:** `typescript-eslint@8.76.0` ⟷ `typescript@7.1.2` (R-04). *Revision 2: the Vite template uses oxlint, which avoids this; see ADR-003.*
- **Node floor:** 22.12+ (Vitest 5); 22.22+ if `react-router@8` is chosen.
- **Not in your list but needed:** routing, a lint toolchain, DOM test environment, `fake-indexeddb` for Dexie tests, `dexie-react-hooks` for `liveQuery`, font packages. Each is listed for approval.

---

## 3. Decisions (revision 2)

Architecture decisions are recorded in `ARCHITECTURE_DECISION_RECORD.md`. Open items are split into **blocking for Phase 2B** (`PHASE_2A_BASELINE_REPORT.md` §8.1, B-1…B-5) and non-blocking below.

| ID | Decision | Status | Blocking? | Needed by |
|---|---|---|---|---|
| D-01 | How v1 is hosted/opened | Open | No (optional migration path only) | Phase 4 |
| D-02 | TypeScript / linter | Revised by ADR-003 (template: TS 7 + oxlint; fallback TS 6.0 + ESLint); confirmed by spike | Via B-4 | Stage 2B–2D |
| D-03 | Light theme | **Decided:** dark-first, light later (ADR-010) | — | — |
| D-04 | Categorical chart scheme | Open | No | Phase 5 |
| D-05 | Repository layout | **Decided:** `v2/` beside v1 (ADR-001) | — | — |
| D-06 | Currency scope | **Decided:** INR default, extensible model (ADR-004) | — | — |
| D-07 | Scope beyond parity | **Income decided in scope** (ADR-007); accounts, transfers, recurring later | — | — |
| D-08 | Handoff mode | **Decided** (ADR-015, approved as B-3) | — | — |
| D-09 | Free host | Open | No | Phase 9 |
| D-10 | Budget mapping | Open | No | Phase 4 |
| D-11 | Legacy retention | Open | No | Phase 4 |
| D-12 | Extra packages | Replaced by the staged plan | — | — |
| D-13 | Meaning of "adaptive" | **Decided** with manual overrides (ADR-011) | — | — |
| D-14 | Income details: seed categories, refunds, recurring salary | Open | No | Phase 3 |
| D-15 | When the accessible light theme is built (recommended: start of Phase 7) | Open | No | After Phase 6 |
| D-16 | Do real v1 records exist and need migrating? | Open | No | Phase 4 |
| D-17 | Router choice; whether `date-fns` is needed | Open | No | Phase 3 / 5 |
| D-18 | Can the linter enforce the boundary rules? | Open | No | Stage 2D |

---

## 4. Assumptions register

Every item here is a claim I did **not** verify and that should be checked before it drives a decision.

| # | Assumption | How to verify |
|---|---|---|
| AS-1 | `localStorage` is shared by everything on one origin and isolated across origins, including on your chosen host | Check the host's origin model; test with two pages |
| AS-2 | Safari/iOS may evict storage for non-installed sites after inactivity; persistence request behaviour varies by browser | Test on target browsers; read current WebKit documentation |
| AS-3 | Free static hosts allow this use at zero cost | Read current provider terms (D-09) |
| AS-4 | Web Locks API and File System Access API availability in target browsers | Feature-detect; check compatibility tables |
| AS-5 | `localStorage` capacity of roughly 5 MB | Irrelevant to v2 (IndexedDB); informational only |
| AS-6 | Newer major versions have less community history | Judgement |
| AS-7 | `date-fns@4` `parseISO` treats a date-only string as local time (relevant if used for calendar dates) | Unit-test across `TZ` values (planned in Phase 3) |
| AS-8 | Your v1 data matches the shape in the audit | Run the read-only profiler (Appendix A of the migration doc) |

---

## 5. Blockers

**Technical blockers: none.** For Phase 2B, the only gates are your approval and the confirmations B-1…B-5 in `PHASE_2A_BASELINE_REPORT.md` §8.1.

**Information still missing (non-blocking):** how v1 is hosted (D-01); whether real records exist (D-16); Node 26 support of every package beyond the five ranges I checked (npm reports it at install time) (no `EBADENGINE` warning seen in pasted output through Phase 2C; a clean `npm ci` in Stage 2E will confirm; R-41). The template's config files were captured in Stages 2B and 2C (ADR-003 note, `CONFIGURATION_REFERENCE.md`).
