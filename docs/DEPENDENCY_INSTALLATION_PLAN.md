# SpendWise 2.0 — Dependency Installation Plan

**Date:** 2026-12-20 · **Status:** Proposal. **Nothing is installed.** Installing in stage order needs your approval of each stage when it starts. Tags: **[USER]**, **[V]** (verified by me this phase), **[V-P1]** (verified by me in Phase 1, registry data of 2026-12-18), **[REC]**, **[ASSUMPTION]**.

## 1. Principles

1. **One stage, one purpose.** A package is added in the stage that first needs it (ADR-002).
2. **The lockfile is the record.** `package-lock.json` is committed. A version counts as "verified" only after the stage's checks pass **on your machine**, not because the registry says it should work.
3. **Prefer less.** Use browser built-ins (`Intl`, `crypto.subtle`) before packages. Packages in your original stack that may never be needed are marked *optional*.
4. **Fallback rule.** If the newest version of a package fails its stage checks, try the previous minor, then the previous major, and record the choice in the ADR. Never skip a failing check.
5. **Run from `v2/`.** All `npm` commands below are PowerShell-compatible and run inside the `v2` folder unless stated.

## 2. What the registry told me (context, not proof)

From Phase 1 **[V-P1]** (versions on 2026-12-18; **re-check at install time**, versions move):

| Package | Version seen | Constraint that matters here |
|---|---|---|
| `vite` | 8.4.4 | Node `^20.19 \|\| >=22.12` ✓ for Node 26 |
| `@vitejs/plugin-react` | 6.3.1 | requires `vite ^8` |
| `typescript` | 7.1.2 (template uses `~7.0.2`) | `typescript-eslint` caps at `<6.1` (only matters in the fallback) |
| `tailwindcss`, `@tailwindcss/vite` | 4.3.5 | plugin peer `vite ^5.2 … ^8` |
| `vitest` | 5.1.2 | Node `^22.12 \|\| ^24 \|\| >=26` ✓; peer `vite ^6.4 … ^8` |
| `@playwright/test` | 1.66.0 | Node `>=20` ✓ |
| `@axe-core/playwright` | 4.14.1 | peer `playwright-core >=1.0.0` |
| `jsdom` | 31.3.0 | — |
| `@testing-library/react` / `user-event` / `jest-dom` | 16.3.3 / 14.6.15 / 8.0.0 | RTL needs `@testing-library/dom ^10`; jest-dom 8 needs `vitest >=5 <6` |
| `zod` | 4.6.7 | — |
| `dexie`, `dexie-react-hooks` | 4.4.7 / 4.4.0 | hooks peer `dexie >=4.2.0-alpha.1 <5` |
| `fake-indexeddb` | 6.2.9 | — |
| `zustand` | 5.1.0 | — |
| `react-router` | 8.5.5 | Node `>=22.22.0` ✓ for Node 26; React `>=19.2.7` |
| `react-hook-form`, `@hookform/resolvers` | 7.93.0 / 7.0.22 | resolvers peer `zod ^3.25 \|\| ^4` ✓ |
| `recharts` | 3.11.3 | peers include `react-is` |
| `motion`, `lucide-react` | 15.0.3 / 1.94.0 | peer `react ^18 \|\| ^19` ✓ |
| `vite-plugin-pwa` | 2.0.0 | peer `vite … ^8`; Node `>=20.19` ✓ |
| Fonts `@fontsource/instrument-serif`, `@fontsource-variable/manrope`, `@fontsource/ibm-plex-mono` | 5.3.1 / 5.3.2 / 5.3.2 | OFL-1.1 licence; ₹ only in latin-ext files **[V-P1]** |

A lockfile-only dependency resolution of the whole set (with TypeScript 6.0.3 and ESLint tooling) produced no conflicts **[V-P1]**. The same resolution with TypeScript 7.1.2 and `typescript-eslint` failed; with TypeScript 7 and **no** `typescript-eslint` it succeeded **[V-P1]**.

**Not verified:** whether every package above supports Node 26.14.0 (I checked only the five ranges named in the baseline report). npm will print `EBADENGINE` if one does not. **Also not verified:** the template's own config files, and how oxlint handles our boundary and accessibility rules.

## 3. Stages

### Stage 2B — Scaffold (template only)

| | |
|---|---|
| Added | Whatever `create-vite` generates for `react-ts`: `react`, `react-dom`; dev: `@types/node`, `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `oxlint`, `typescript`, `vite` **[V]** (template `package.json`, `create-vite@9.4.1`) |
| Added by hand | **Nothing** |
| Verify | `npm install`, `npm run build`, `npm run lint`, `npm run dev`, `npm ls --depth=0`, `npm audit` |
| Roll back | Delete the `v2` folder (see `PHASE_2B_EXECUTION_PLAN.md` §7) |

### Stage 2C — Architecture and configuration

| Package | Type | Why |
|---|---|---|
| `tailwindcss`, `@tailwindcss/vite` | runtime/dev | AUREUS tokens will be built on Tailwind v4 (CSS-first `@theme`); the plugin goes in `vite.config.ts` |
| `prettier` | dev | One formatter, LF endings (`.prettierrc.json`: `"endOfLine": "lf"`) |

Configuration (no packages): path alias `@/` → `src/`; strict TypeScript confirmed; `.npmrc` with `save-exact=true` so future installs record exact versions; empty-folder skeleton only when files exist; a placeholder page that proves Tailwind works.

```powershell
npm install tailwindcss @tailwindcss/vite
npm install -D prettier
```

Verify: `npm run build`, `npm run lint`, page renders a Tailwind-styled element, `npm ls --depth=0`.
Roll back: `git restore package.json package-lock.json vite.config.ts` then `Remove-Item -Recurse -Force node_modules; npm ci`.

### Stage 2D — Testing and code-quality infrastructure

| Package | Type | Why |
|---|---|---|
| `vitest` | dev | Unit tests for money, dates, validation, migration |
| `jsdom` | dev | DOM environment for the few component tests |
| `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event`, `@testing-library/jest-dom` | dev | Component tests by user behavior |
| `@playwright/test` | dev | End-to-end journeys; its `timezoneId` and `page.clock` reproduce the v1 date bugs **[V-P1]** |
| `@axe-core/playwright` | dev | Automated accessibility scan |

```powershell
npm install -D vitest jsdom @testing-library/react @testing-library/dom @testing-library/user-event @testing-library/jest-dom
npm install -D @playwright/test @axe-core/playwright
npx playwright install chromium     # downloads one browser; several hundred MB [ASSUMPTION on size]
```

Also in 2D: a smoke unit test, a smoke E2E test with an axe scan, `npm test` and `npm run e2e` scripts, and the check of whether oxlint can enforce the three boundary rules (D-18). **Not installed:** `@vitest/coverage-v8` (no coverage gate, ADR-013), `happy-dom`, ESLint (unless the fallback is triggered).

Verify: both test commands pass; the smoke test runs under a non-IST timezone (e.g. `$env:TZ='America/Los_Angeles'; npm test` — whether Vitest honors `TZ` on Windows is **[ASSUMPTION]** to be checked here).
Roll back: as 2C, restoring `package.json`, `package-lock.json`, and removing added test files.

### Stage 2E — Foundation verification

No installs. Full clean-install check (`Remove-Item -Recurse -Force node_modules; npm ci`), build, lint, unit and E2E smoke, audit, manifest comparison, final report.

### Later stages (not part of Phase 2)

| Phase | Packages | Notes |
|---|---|---|
| 3 Domain engine | `zod`; *optional*: `fast-check` | `date-fns` is **deferred**: `Intl.DateTimeFormat` plus our own calendar-date helpers may be enough (D-17). Install only if a concrete need is shown |
| 4 Data and migration | `dexie`, `dexie-react-hooks`; dev: `fake-indexeddb` | Index/key assumptions to be proven with tests |
| 5 Design system and shell | `zustand`; a router (`react-router` or `@tanstack/react-router`, D-17); the three `@fontsource*` packages; `lucide-react`; `motion` | Fonts self-hosted so no third-party requests |
| 6 Core workspace | `react-hook-form`, `@hookform/resolvers`; `recharts` | Charts lazy-loaded |
| 8 Hardening | `vite-plugin-pwa` | Offline/installable; update prompt |
| Possibly | A list-virtualization library | Only if the ledger measurably needs it; not verified |

## 4. Checks run after **every** install

```powershell
npm ls --depth=0          # exactly the packages this stage should have added
npm run build
npm run lint
git status --short        # only expected files changed; no node_modules
npm audit                 # record the result; do not auto-fix with --force
```

Record in the stage report: versions installed (from `npm ls`), any `EBADENGINE` / peer warnings, and audit summary.

## 5. Not planned

Chart.js (replaced by Recharts later), Redux/MobX, any CSS-in-JS library, any hosted-AI SDK, any backend or auth library, analytics. Adding any of these needs a new ADR entry.
