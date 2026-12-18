# SpendWise 2.0 — Technical Risk Register

**Date:** 2026-12-18 · Evidence tags: `PROJECT_CONTEXT.md` §1.

**Scoring:** Likelihood (L) and Impact (I) each 1–5. **Score = L × I.** Bands: **15–25 Critical · 10–14 High · 5–9 Medium · 1–4 Low.** Scores are my judgement, not measurements; where a risk is already **certain** (verified), L = 5.

---

## 1. Ranked register

### 1.1 Critical and High

| ID | Risk | Evidence | L | I | Score | Mitigation | Phase | Status |
|---|---|---|---|---|---|---|---|---|
| **R-01** | **v2 cannot see v1's data** because `localStorage` is per-origin. A different host, port, path-on-shared-host, or `file://` vs `http://` makes the user's history appear to have vanished. | Origin rule is standard browser behaviour **[ASSUMPTION]**; v1 hosting **[UNVERIFIED]** | 4 | 5 | **20** | Resolve D-01 first. Plan **both** paths: same-origin direct read, and file-based import of a raw backup (Appendix B snippet). Never rely on a single path. | 2/4 | Open |
| **R-02** | **Migration bug destroys or corrupts data.** | — | 2 | 5 | **10** | Non-destructive by design: legacy keys are **never** modified or deleted by v2; mandatory backup before any write; single-transaction commit; journal; reconciliation; rollback. See `DATA_MIGRATION_STRATEGY.md`. | 4 | Mitigated by design |
| **R-03** | **Local-first data loss** — user clears site data, browser evicts storage, device is lost or reset. IndexedDB is not a backup. Safari/iOS may evict script-writable storage for non-installed sites after a period of inactivity. | Eviction behaviour **[ASSUMPTION]** — verify per browser before release | 3 | 5 | **15** | Request persistent storage (`navigator.storage.persist()`); installable PWA; **first-class full-fidelity export/import**; backup-age indicator and reminders; optional File System Access API auto-backup where supported; plain-language privacy/backup explainer. | 4/8 | Open |
| **R-04** | **TypeScript 7 conflicts with the lint toolchain.** `typescript-eslint@8.76.0` accepts `typescript >=4.8.4 <6.1.0`; npm `latest` is **7.1.2**. A plain install of both yields a peer conflict. | **[V-REG]** Reproduced: `npm install --package-lock-only typescript@7.1.2 eslint typescript-eslint` fails with `ERESOLVE … peer typescript@">=4.8.4 <6.1.0" from typescript-eslint@8.76.0`. The entire stack plus tooling resolves cleanly with `typescript@~6.0.3`. | 5 | 3 | **15** | **D-02:** pin `typescript@~6.0.3` (latest 6.x on registry; inside the supported range) and revisit TS 7 once tooling declares support. Verify with a scaffold spike before Phase 3. | 2 | **Open — needs decision** |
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
| **R-28** | **Git baseline unknown.** No history is visible, so rollback of v1 itself is unproven. | **[UNVERIFIED]** | 3 | 3 | **9** | Before Phase 2: tag/branch `v1-final`; keep v1 files untouched; v2 on its own branch/folder (D-05). | 2 |

### 1.3 Low

| ID | Risk | Mitigation |
|---|---|---|
| **R-29** | Property-based testing library (`fast-check@5.0.1` **[V-REG]**) is an extra, unapproved dependency. | Request approval at Phase 3; fall back to table-driven tests. |
| **R-30** | Router is not in the proposed stack. `react-router@8.5.5` needs Node **≥ 22.22.0** and React ≥ 19.2.7 **[V-REG]**; `@tanstack/react-router@1.171.0` has no such Node constraint listed. | Decision D-12; spike both if needed. |
| **R-31** | User's Node is below 22.12 (Vitest 5 would not run). | **[UNVERIFIED]** — check `node -v` (see audit §2.3); use a Node version manager. |
| **R-32** | Locale/currency hard-coded to INR in v1. | D-06; `Intl.NumberFormat` with settings-driven locale/currency from day one. |
| **R-33** | Browser coverage: v1 tests ran in Chromium only. | Playwright projects for Chromium, Firefox and WebKit in Phase 8. |

---

## 2. Dependency compatibility findings (from the registry)

Details and the full table are in `PROPOSED_ARCHITECTURE.md` §2. In brief **[V-REG]**:

- **Resolved cleanly (lockfile-only, no peer conflicts):** react, react-dom, typescript, vite, @vitejs/plugin-react, tailwindcss, @tailwindcss/vite, motion, recharts, zustand, dexie, zod, react-hook-form, @hookform/resolvers, lucide-react, date-fns, vite-plugin-pwa, vitest, @playwright/test, @types/react, @types/react-dom. A second resolution adding the recommended extras (`dexie-react-hooks`, `typescript-eslint`, `eslint`, `jsdom`, Testing Library, `fake-indexeddb`, `react-router`, `fast-check`, `prettier`, `@axe-core/playwright`, `@vitest/coverage-v8`, font packages) with `typescript@~6.0.3` also resolved with no conflicts.
- **Conflict:** `typescript-eslint@8.76.0` ⟷ `typescript@7.1.2` (R-04).
- **Node floor:** 22.12+ (Vitest 5); 22.22+ if `react-router@8` is chosen.
- **Not in your list but needed:** routing, a lint toolchain, DOM test environment, `fake-indexeddb` for Dexie tests, `dexie-react-hooks` for `liveQuery`, font packages. Each is listed for approval.

---

## 3. Open decisions

| ID | Decision | Options | Recommendation | Needed by |
|---|---|---|---|---|
| **D-01** | Where is v1 hosted / how do you open it? (exact origin or `file://`) | Same origin as v2 · different origin · local file | Tell me the URL or how you open it. If it will differ from v2's origin: plan on the backup-file path. | Before Phase 2 |
| **D-02** | TypeScript version and lint tool | `~6.0.3` + typescript-eslint · TS 7 with a different linter · TS 7 without type-aware lint | `typescript@~6.0.3`; revisit TS 7 later | Phase 2 |
| **D-03** | Light theme | None for 2.0 (dark-first) · derived darker accents · Ivory surface with Obsidian/Forest text only | Dark-first for 2.0 with an Ivory "paper" mode using only Obsidian/Forest text, accent tokens re-derived and contrast-tested | Phase 5 |
| **D-04** | Categorical chart scheme beyond 7 brand colours | Tints of brand hues · patterns · direct labels + top-N | Direct labels, top-N, tints; avoid legends | Phase 5 |
| **D-05** | Repository layout | v2 in a sibling folder of v1 on a new branch · new repository · move v1 into `legacy/` | Same repo, new branch, v2 in `spendwise-2/`, **v1 untouched** until cutover (moving files could break any URL v1 is served from) | Phase 2 |
| **D-06** | Currency scope | INR only · INR default + selectable currency · full multi-currency | INR default, ISO currency code stored per transaction, single active currency in 2.0 | Phase 3 |
| **D-07** | 2.0 scope beyond v1 parity | Income · accounts · recurring · per-category budgets · month navigation · custom categories · edit | Must: edit, month navigation, custom categories, per-category and per-month budgets, backup/restore. Should: recurring detection (insight only). Later: income/accounts/net worth | Phase 3 |
| **D-08** | Handoff/verification mode | Zip + run instructions + test report each phase · you paste commands and report back · connect repo later | Zip + report; I run build and tests in my sandbox and report results | Phase 2 |
| **D-09** | Free host | GitHub Pages · Cloudflare Pages · Netlify free tier · other | Decide after reading current terms (not verified here) | Phase 9 |
| **D-10** | How to map v1's single budget | Default for all months · apply from migration month onward only | Default for all months, shown with a clear "applies to all months" note, editable per month | Phase 4 |
| **D-11** | Legacy-data retention | Keep v1 keys indefinitely · offer deletion after N days post-verification | v2 never deletes; user-initiated deletion only, after verified backup | Phase 4 |
| **D-12** | Routing library, lint/format, test-support packages (see §2) | react-router · TanStack Router · none (state-based views) | Decide with the scaffold spike | Phase 2 |
| **D-13** | Definition of "adaptive workspace" | Viewport-only · viewport + data-lifecycle emphasis · user-configurable only | Viewport + data-lifecycle emphasis with user override and inspectable rules (`PROPOSED_ARCHITECTURE.md` §9) | Phase 5 |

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

**Hard blockers for starting implementation:** none technical. **Items that must be settled before Phase 2 can start:** D-01, D-02, D-05, D-08 and your approval to install dependencies. **Information I could not obtain:** Git state, local toolchain, hosting origin, and a profile of your real data (see audit §2 and migration Appendix A).
