# SpendWise 2.0 — Proposed Architecture

**Date:** 2026-12-18 · **Status:** Proposal for approval. No code written, no dependency installed. Evidence tags: `PROJECT_CONTEXT.md` §1. Items marked **proposed** are my recommendations, not facts about your environment.

---

## 1. Architectural principles

1. **Local-first, privacy-first.** All financial data lives on the device (IndexedDB). No server, no account, no analytics, no third-party requests at runtime.
2. **Pure core, thin shell.** Money, dates, budgets, analytics, and insights are **pure TypeScript with no React, no Dexie, no `Date.now()`** — time is injected. This is the direct answer to v1's entangled, untestable logic (MAINT-01) and timezone bugs (DATE-01…04).
3. **One source of truth for data:** IndexedDB, observed live. UI state is separate and small.
4. **Correctness before polish.** Integer money, calendar-date strings, validated boundaries.
5. **Explainable intelligence.** Every insight shows its evidence and arithmetic; no black box.
6. **Accessible and editorial by construction.** Tokens, typography, and charts are built with contrast, keyboard, and reduced-motion rules from day one.
7. **Static output.** The build is a folder of static files that any free host can serve (zero recurring cost), and it works offline.

---

## 2. Technology stack — verified compatibility

All versions are the registry's `latest` on 2026-12-18 **[V-REG]**. A **lockfile-only dependency resolution** (nothing installed) was run twice in a scratch folder: (a) your stack, (b) your stack plus the recommended additions with `typescript@~6.0.3`. Both resolved with **no peer conflicts**. A third run with `typescript@7.1.2` plus `typescript-eslint` **failed** (`ERESOLVE`).

### 2.1 Your proposed stack

| Package | Version | Verified constraints | Verdict |
|---|---|---|---|
| `react`, `react-dom` | 19.3.1 | — | ✅ |
| `typescript` | `latest` = 7.1.2; 6.0.3 is the newest 6.x | `typescript-eslint@8.76.0` accepts only `>=4.8.4 <6.1.0` | ⚠️ **Pin `~6.0.3` (D-02)** |
| `vite` | 8.4.4 | Node `^20.19 \|\| >=22.12` | ✅ |
| `@vitejs/plugin-react` | 6.3.1 | peer `vite ^8` | ✅ (tightly coupled to Vite 8) |
| `tailwindcss` + `@tailwindcss/vite` | 4.3.5 | plugin peer `vite ^5.2 … ^8` | ✅ (CSS-first config via `@theme`) |
| `motion` | 15.0.3 | peer `react ^18 \|\| ^19` | ✅ (import path `motion/react` — **[ASSUMPTION]**, confirm in spike) |
| `recharts` | 3.11.3 | peers `react`, `react-dom`, `react-is`, `@types/react` | ✅ (`react-is@19.3.1` auto-resolved) |
| `zustand` | 5.1.0 | peer `react >=18` | ✅ (UI state only; see §8) |
| `dexie` | 4.4.7 | — | ✅ |
| `zod` | 4.6.7 | — | ✅ |
| `react-hook-form` | 7.93.0 | — | ✅ |
| `@hookform/resolvers` | 7.0.22 | peers `react-hook-form ^7.55`, `zod ^3.25 \|\| ^4` | ✅ |
| `lucide-react` | 1.94.0 | peer `react ^16.5 … ^19` | ✅ |
| `date-fns` | 4.4.0 | — | ✅ (used only for formatting/navigation helpers; see §6) |
| `vite-plugin-pwa` | 2.0.0 | peer `vite … ^8`; `workbox-build` / `workbox-window` 7.4.1; Node `>=20.19` | ✅ |
| `vitest` | 5.1.2 | **Node `^22.12 \|\| ^24 \|\| >=26`**; peer `vite ^6.4 \|\| ^7 \|\| ^8` | ✅ (raises the Node floor to 22.12) |
| `@playwright/test` | 1.66.0 | Node `>=20` | ✅ |

### 2.2 Additions I recommend (each needs your approval — D-12)

| Package | Version | Why | Notes |
|---|---|---|---|
| `dexie-react-hooks` | 4.4.0 | `useLiveQuery` — makes IndexedDB the live source of truth and syncs tabs | peer `dexie >=4.2.0-alpha.1 <5` ✅ |
| `fake-indexeddb` | 6.2.9 | Test Dexie and the migration in Vitest without a browser | |
| `jsdom` (or `happy-dom` 21.0.4) | 31.3.0 | DOM environment for component tests | |
| `@testing-library/react`, `/dom`, `/user-event`, `/jest-dom` | 16.3.3 / — / 14.6.15 / 8.0.0 | Component tests | jest-dom 8 peer `vitest >=5 <6` ✅ |
| `@vitest/coverage-v8` | 5.1.2 | Coverage gates on the domain core | must match Vitest exactly |
| `@axe-core/playwright` | 4.14.1 | Accessibility gate in every E2E run | |
| `eslint` + `typescript-eslint` | 10.17.0 / 8.76.0 | Lint incl. boundary and a11y-adjacent rules | only with TS `<6.1` |
| `prettier` | 3.10.3 | Formatting | |
| Router: `react-router` **or** `@tanstack/react-router` | 8.5.5 / 1.171.0 | Real routes replace v1's anchor links | `react-router@8` needs Node **≥ 22.22.0** and React ≥ 19.2.7; TanStack lists no Node floor. Hash routing is simplest on static hosts (§15) |
| `@fontsource/instrument-serif`, `@fontsource-variable/manrope`, `@fontsource/ibm-plex-mono` | 5.3.1 / 5.3.2 / 5.3.2 | **Self-hosted** fonts (no Google Fonts request) | OFL-1.1 licensed **[V-REG]**; ₹ requires latin-ext subsets (below) |
| `fast-check` | 5.0.1 | Property-based tests for money/date maths | optional; table tests are the fallback |
| Virtualised list (candidate `@tanstack/react-virtual`) | **not verified** | 10,000-row ledger | verify version/peers before proposing |

### 2.3 Rejected or deferred

| Item | Decision |
|---|---|
| Any hosted AI API | Excluded by the brief. Insights are deterministic. |
| Backend, database server, auth | Excluded (zero-cost, privacy-first). |
| Redux/MobX/Context for data | Not needed; Dexie + `useLiveQuery` + small Zustand store. |
| A CSS-in-JS library | Tailwind v4 + CSS variables are enough. |
| Chart.js | Replaced by Recharts (React-native, tree-shakeable) — still a **lazy-loaded** chunk. |

### 2.4 Verified font facts that affect the architecture

| Font | ₹ glyph | Consequence |
|---|---|---|
| Instrument Serif (400, 400 italic only) | **absent** from latin and latin-ext | Display text only; **never** monetary figures |
| Manrope (variable) | present in **latin-ext** subset only | Load latin-ext; keep `tnum` (tabular figures — present in the latin subset) for UI numerals |
| IBM Plex Mono | present in **latin-ext** subset only | Primary face for amounts |

---

## 3. Layers and dependency rules

```
        ┌──────────────────────────────────────────────┐
        │  app/            shell, providers, routes     │
        └───────────────┬──────────────────────────────┘
                        │ imports
        ┌───────────────▼──────────────────────────────┐
        │  features/       expenses · budgets · …       │   React + hooks
        └──────┬────────────────┬──────────────────────┘
               │                │
   ┌───────────▼──────┐  ┌──────▼───────────────────┐
   │ design-system/   │  │ data/  Dexie · repos ·   │   I/O boundary
   │ (aureus)         │  │ migration · backup       │
   └──────────────────┘  └──────┬───────────────────┘
                                │ imports
                        ┌───────▼──────────────────┐
                        │ domain/  PURE TypeScript  │   no React, no Dexie,
                        │ money · time · budgets ·  │   no Date.now()
                        │ analytics · insights      │
                        └──────────────────────────┘
```

**Enforced rules** (ESLint `no-restricted-imports`, **proposed**):

- `domain/**` imports **nothing** from `data`, `features`, `design-system`, `app`, React, or Dexie.
- `data/**` may import `domain` only.
- `features/**` may import `domain`, `data` (through repository hooks), `design-system`, and `state`; **never another feature's internals** (only its public `index.ts`).
- `design-system/**` imports nothing from `features`, `data`, or `domain` (it is presentation only).
- No `dangerouslySetInnerHTML` anywhere (SEC-01).
- No `new Date(string)` and no `Date.now()` outside `lib/clock.ts` (DATE-01…04).

---

## 4. Recommended folder structure

```
spendwise-2/                       (D-05: sibling of v1; v1 left untouched)
├── index.html
├── package.json            package-lock.json (committed, exact pins)
├── vite.config.ts   tsconfig.json   eslint.config.js   playwright.config.ts
├── public/                        icons (maskable), manifest assets, robots
├── docs/                          these documents + ADRs
├── e2e/                           Playwright specs (journeys, a11y, tz, offline, migration)
└── src/
    ├── main.tsx
    ├── app/                       App.tsx, providers, router, shell/ (adaptive layout), error boundary
    ├── design-system/             "AUREUS"
    │   ├── tokens/                aureus.css (@theme variables), motion.ts, breakpoints
    │   ├── typography/            fonts.css (self-hosted), <Display/>, <Figure/> (mono tabular amounts)
    │   ├── primitives/            Button, Field, Select, Sheet, Popover, Toast, Tabs, Table, Meter, Dialog
    │   ├── charts/                Bars, Sparkline, Trend, ChartTable (text alternative)
    │   └── motion/                transitions, presence helpers (reduced-motion aware)
    ├── domain/                    PURE
    │   ├── money/                 Money type, parse/format, rounding, allocation
    │   ├── time/                  CalendarDate, periods (month/week/range), clock interface
    │   ├── ledger/                Transaction, Category types; Zod schemas
    │   ├── budgets/               status, pace, projection
    │   ├── analytics/             aggregates (by month/category/day), trends, medians
    │   └── insights/              engine.ts, rule contract, rules/*.ts, catalogue (copy keys)
    ├── data/
    │   ├── db.ts                  Dexie schema + versions
    │   ├── repositories/          transactions, categories, budgets, settings
    │   ├── migration/legacy-v1/   detect, backup, validate, transform, fingerprint, commit, verify, rollback
    │   ├── backup/                v2 export/import (versioned, checksummed)
    │   └── storage/               persistence request, quota estimate, locks
    ├── state/                     Zustand: ui, filters, preferences (UI state only)
    ├── features/
    │   ├── ledger/                list, add/edit form, undo, search
    │   ├── overview/              month header, budget meter, headline figures
    │   ├── analytics/             category/weekly/trend views
    │   ├── budgets/
    │   ├── insights/              insight list, evidence panel
    │   ├── settings/              data, backup, appearance, about/privacy
    │   └── onboarding-migration/  M0–M7 wizard
    ├── lib/                       clock.ts, ids.ts, result.ts, a11y helpers, csv.ts
    └── test/                      fixtures (synthetic), factories, setup, tz helpers
```

---

## 5. Data model (Dexie / IndexedDB)

```ts
// proposed
db.version(1).stores({
  transactions:  'id, date, monthKey, categoryId, [monthKey+categoryId], &sourceHash, migrationId, deletedAt',
  categories:    'id, order, archivedAt',
  budgets:       'id, [scope+monthKey+categoryId]',     // sentinel strings, see note
  settings:      'key',
  migrations:    'id, status, startedAt',
  legacyBackups: 'id, createdAt',
});
```

| Table | Key fields |
|---|---|
| `transactions` | `id` (UUID/ULID) · `kind: 'expense'` (extensible to `'income'`, D-07) · `amountMinor` (safe integer) · `currency` · `date` (`YYYY-MM-DD`) · `monthKey` (`YYYY-MM`) · `categoryId` · `description` · `note?` · `createdAt`/`updatedAt` · `deletedAt?` (soft delete → undo) · `source` (`manual` \| `legacy-v1` \| `import`) · `legacy?` · `sourceHash?` · `migrationId?` · `reviewFlags?` |
| `categories` | `id` (stable, e.g. `cat_food`) · `name` · `system: boolean` · `colorToken` · `icon` · `order` · `archivedAt?` |
| `budgets` | `id` · `scope: 'overall' \| 'category'` · `categoryId` · `monthKey` · `amountMinor`. **Use sentinel strings (`'*'`) for "all months / overall", not `null`:** `null`, `undefined`, and booleans are not valid IndexedDB key values, so records with them would silently drop out of indexes **[ASSUMPTION — confirm in a `fake-indexeddb` test]** |
| `settings` | `locale`, `currency`, `weekStart`, `theme`, `density`, `dismissedInsights`, `lastBackupAt`, `defaultMonthlyBudgetMinor`, `schemaVersion` |
| `migrations`, `legacyBackups` | see `DATA_MIGRATION_STRATEGY.md` §8–9 |

**Rules:** schema changes only through new Dexie versions with tested upgrade functions (R-24); writes validated by Zod at the repository boundary; reads trusted in production and validated in development; soft-deleted rows excluded by repository queries.

---

## 6. Money and time (domain rules)

**Money** (fixes CALC-09, R-11)

- `Money = { minor: number /* safe integer */, currency: 'INR' }`. No floating-point arithmetic on amounts anywhere.
- Parse from the form as a **decimal string** (never `Number()` on user text); reject more than 2 decimal places on entry; configurable maximum.
- Display through `Intl.NumberFormat(locale, { style: 'currency', currency })`; negatives follow locale rules (fixes the `₹-400` format, CALC-02).
- Allocation/rounding helpers are explicit and tested.

**Time** (fixes DATE-01…07, R-10)

- `CalendarDate` is a branded `'YYYY-MM-DD'` string. Month key is `'YYYY-MM'`.
- **Never** `new Date('YYYY-MM-DD')`. Date arithmetic is done on integers (days-from-civil), or via UTC-only helpers, so results cannot depend on the viewer's timezone.
- `Clock = { now(): number; timeZone: string }` is injected; "today" is derived with `Intl.DateTimeFormat` in the user's timezone. Tests pin the clock.
- Periods (`thisMonth`, `last7Days` (inclusive), `calendarWeek(weekStart)`, `custom`) live in **one** module and are unit-tested around midnight, month-ends, leap days, and DST-bearing zones.
- `date-fns` is used for display formatting only, after conversion at the edge; whether its `parseISO` treats date-only strings as local is an **[ASSUMPTION — AS-7]** that the domain avoids depending on.
- Tests run under at least `UTC`, `Asia/Kolkata`, and `America/Los_Angeles` (the exact failing pairs reproduced in the audit).

---

## 7. Deterministic insight engine

```ts
// proposed contract
interface InsightContext {
  clock: Clock; today: CalendarDate;
  transactions: readonly Transaction[]; categories: readonly Category[];
  budgets: BudgetIndex; settings: InsightSettings; locale: string;
}
interface Insight {
  id: string; ruleId: string; severity: 'positive' | 'info' | 'watch' | 'alert';
  period: Period; subject?: { type: 'category' | 'transaction' | 'month'; id: string };
  headlineKey: string; params: Record<string, string | number>;   // copy is composed from templates
  evidence: ReadonlyArray<{ label: string; value: string; note?: string }>;  // "show the math"
  impactMinor?: number; dedupeKey: string;
}
interface InsightRule { id: string; evaluate(ctx: InsightContext): Insight[] }  // pure
```

**Behaviour:** the engine runs every rule, drops dismissed items, ranks by severity then impact, caps the list, and returns structured data. UI turns `headlineKey + params` into text. No network, no randomness, no model.

**Initial rule set (proposed thresholds are defaults, configurable, to be ratified in Phase 7):**

| Rule | Logic | Parity / New |
|---|---|---|
| `budget-status` | Spent ÷ budget tiers `<50 / <80 / ≤100 / >100%` with one consistent vocabulary (fixes CALC-05) | Parity (FEAT-05/08) |
| `budget-pace` | Projected month-end = spent ÷ elapsed days × days in month; **alert** if projected > budget; **watch** if spend share exceeds elapsed share by > 10 pp | New |
| `top-category` | Highest category and its share of month spend | Parity (FEAT-08) |
| `average-daily` | Month-to-date spend ÷ elapsed days, excluding future-dated rows (fixes CALC-04) | Parity |
| `category-spike` | Category month-to-date vs median of the same span in the previous 3 months; flag if ≥ +40 % **and** ≥ ₹500 absolute (needs ≥ 3 months of history) | New |
| `large-transaction` | Amount > max(3 × median of the last 90 days, ₹ floor) | New |
| `possible-duplicate` | Same amount and normalised description within 1 day | New |
| `recurring-candidate` | ≥ 3 occurrences of similar description, amount within ±5 %, ~28–31 day spacing | New |
| `uncategorised-backlog` | Count of rows in Uncategorised | New (supports migration) |
| `backup-stale` | Last full backup older than 30 days (critical for local-first, R-03) | New |
| `data-quality` | Rows carrying migration `reviewFlags` | New (migration) |
| `logging-gap` | No entries for ≥ 3 days (off by default) | New |

**Quality bar:** each rule has golden-fixture tests (including "should **not** fire" cases), and every user-visible number is reproducible from its `evidence` list.

---

## 8. State management

| Concern | Tool | Rule |
|---|---|---|
| Persistent data (transactions, budgets, categories, settings) | **Dexie + `useLiveQuery`** | The only source of truth; no copies in Zustand |
| Ephemeral UI state (selected item, open panel, active filters, period, search text, toasts, theme/density once hydrated from settings) | **Zustand** | Small slices; never hold domain records |
| Forms | **React Hook Form + Zod resolver** | Schema shared with the repository boundary |
| Derived analytics | Pure `domain` functions, memoised by inputs | Time injected |

---

## 9. Adaptive workspace — proposed definition

"Adaptive" is not yet precisely defined in the brief, so this is a **proposal (D-13)** that keeps it explainable and testable.

**Axis 1 — Viewport / input (layout):**

| Mode | Width | Layout |
|---|---|---|
| Compact | < 640 px | Bottom navigation; full-screen sheets for add/edit and details; single column |
| Medium | 640–1023 px | Navigation rail; single main pane; contextual panel as a slide-over |
| Wide | ≥ 1024 px | Three panes: navigation · ledger/analysis · **contextual panel** (persistent) |

Implemented with CSS container queries where possible, so panes adapt to *their* width.

**Axis 2 — Data lifecycle (what the workspace foregrounds):**

| State (derived deterministically) | Workspace emphasis |
|---|---|
| No data | Calm onboarding: import from v1 or add the first expense |
| Few entries (< 10) | Capture-focused; analytics hidden behind "needs more data" |
| Established, no budget | Budget setup prompt |
| Normal | Month overview + top insights |
| Last 3 days of month / first 3 days | Month-end review / previous-month recap |
| Backup stale | Non-intrusive backup prompt |

**Axis 3 — User control:** density (comfortable/compact), week start, pinned views, dismissed insights. Automatic adaptation never hides a feature; it only changes emphasis and order, and the rule that caused it is inspectable.

**Contextual panel:** selecting a transaction, category, day, or insight shows its evidence, a small history, related transactions, and available actions (edit, recategorise, dismiss, create budget). It replaces v1's repeated summary cards (A "repetitive cards" anti-goal from the brief).

---

## 10. AUREUS design system plan

### 10.1 Tokens (Tailwind v4 `@theme` + CSS variables)

Raw palette (from the brief) → **semantic roles**; components use only roles.

| Role | Dark-first mapping (proposed) | Verified contrast |
|---|---|---|
| `surface` | Obsidian `#101A16` | — |
| `surface-raised` | Forest `#193B2D` (use sparingly) | — |
| `text` | Ivory `#F3F0E7` | 15.60 on Obsidian, 10.81 on Forest |
| `text-muted` | Sage `#829589` | 5.59 on Obsidian ✅; **3.88 on Forest ❌ (large text only)** |
| `accent` / emphasis | Champagne `#C4B18B` | 8.47 on Obsidian, 5.87 on Forest |
| `positive` | Emerald `#4CBF91` | 7.76 on Obsidian, 5.38 on Forest |
| `negative` | Terracotta `#D47D70` | 5.90 on Obsidian ✅; **4.09 on Forest ❌ (large text only)** |
| `watch` | Champagne (no amber is in the palette) | as above |
| Filled controls | Obsidian text on Champagne/Emerald/Terracotta | 8.47 / 7.76 / 5.90 |
| Light "paper" mode (D-03) | Ivory surface with **only Obsidian/Forest text**; accents re-derived darker and contrast-tested | Champagne 1.84, Sage 2.79, Emerald 2.01, Terracotta 2.65 on Ivory — **all fail** |

All figures **[V-TEST]** (computed from the hex values). CI will check every declared text/surface token pair.

### 10.2 Typography

| Use | Face | Rule |
|---|---|---|
| Display / editorial headings | Instrument Serif | Large sizes only; regular and italic only; **never for amounts** (no ₹) |
| UI and body | Manrope (variable) | 15–16 px base; tabular figures where numbers align |
| Amounts, dates, tabular data | IBM Plex Mono | `<Figure>` component; consistent decimals; ₹ via latin-ext |

Self-hosted via `@fontsource*`, `font-display: swap`, preload the critical subset. A Playwright screenshot test asserts ₹ renders in the intended face (R-13).

### 10.3 Layout and components (anti-patterns from the brief)

- **Ruled editorial layout**, not card grids: hairline dividers, generous whitespace, one **hero figure** per view (e.g., "Remaining this month"), small radii, no drop shadows, no gradients, no glass.
- Components are data-first: a **ledger table** (grouped by day) is the centrepiece; panels are contextual, not decorative.
- Icons: Lucide (outline, consistent stroke); no emoji as UI.

### 10.4 Data visualisation

- Direct labels, top-N plus "Other", minimal gridlines, monospace numerals. Prefer ranked bars to doughnuts (FEAT-07).
- Meaning is never colour-only (Emerald/Terracotta are paired with sign, icon, or label).
- Every chart has a **"View as table"** alternative and a text summary (A11Y-06).
- Recharts is **lazy-loaded** per route; chart colours come from tokens.

### 10.5 Motion (purposeful only)

Allowed: row enter/exit in the ledger, undo-toast, panel open/close, number change transitions on the hero figure, chart value transitions when data changes. Duration tokens 120 / 200 / 320 ms; one easing curve. Prohibited: parallax, looping decoration, entrance animations on static content. **All motion honours `prefers-reduced-motion`.**

---

## 11. PWA and offline

- `vite-plugin-pwa` with `registerType: 'prompt'` (no silent activation — R-16); precache the app shell; **no runtime caching of remote resources** (there are none).
- Manifest theme colour Obsidian; maskable icons (assets to be designed).
- Update flow: "A new version is ready — Reload" with a schema-version handshake before opening the database.
- E2E test: load once, go offline, add and edit expenses, reload — all work.
- iOS/Safari storage behaviour is an **[ASSUMPTION]** to verify on real devices (R-03).

---

## 12. Security and privacy

- **No third-party requests** at runtime (fonts and libraries bundled). Playwright asserts zero external requests (R-21).
- **CSP:** `default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'`, delivered by `<meta http-equiv>` if the host cannot set headers **[ASSUMPTION: some static hosts cannot]** (a `<meta>` CSP cannot express `frame-ancestors`).
- React's escaping replaces v1's `innerHTML`; CSV export neutralises `= + - @` prefixes; every import is Zod-validated with a size limit.
- Dependency hygiene: committed lockfile, `npm ci`, `npm audit` in CI, minimal additions.
- Optional later: passphrase-encrypted export using WebCrypto (not in 2.0 unless requested).

---

## 13. Testing strategy

| Layer | Tooling | Gate (proposed) |
|---|---|---|
| Domain (money, time, budgets, analytics, insights) | Vitest (+ `fast-check`) | ≥ 95 % line and branch coverage; all fixtures pass under 3 timezones |
| Data / migration | Vitest + `fake-indexeddb` | Migration criteria M-1…M-9 |
| Components | Vitest + Testing Library | Critical components covered; no a11y regressions |
| End-to-end | Playwright (Chromium, Firefox, WebKit) | User journeys, offline, timezone (`timezoneId`), clock (`page.clock`), migration |
| Accessibility | `@axe-core/playwright` | **0** serious/critical violations on every route; manual screen-reader pass before release |
| Contrast / tokens | Script over token pairs | All text pairs ≥ 4.5:1 |
| Privacy | Playwright request log | 0 third-party requests |

Playwright's `timezoneId` and `page.clock` were exercised in this audit to reproduce v1's timezone bugs **[V-TEST]**, so the approach is proven in this environment.

---

## 14. Performance budgets (proposed — to be measured, not yet verified)

| Metric | Budget |
|---|---|
| Initial route JS (gzip) | ≤ 170 KB, Recharts and heavy panels lazy |
| LCP on a throttled mid-tier mobile profile | ≤ 2.5 s |
| INP | ≤ 200 ms |
| Ledger with 10,000 rows | Scrolls smoothly; add/edit visible in ≤ 100 ms (virtualised) |
| Migration of 10,000 rows | ≤ 5 s end-to-end |

---

## 15. Hosting (zero recurring cost)

- Output is `dist/` static files. Any static host works; **provider terms and limits were not verified (D-09, AS-3)**.
- For hosts without SPA fallback rules, use **hash routing** or a `404.html` fallback **[ASSUMPTION]**; set Vite `base` for project-page subpaths.
- Because the app is static and offline-capable, switching hosts is a re-upload, but **data does not move** (origin changes make IndexedDB empty) — see R-01 and the backup/import flow.

---

## 16. Architecture decisions (summary ADR list)

| ADR | Decision | Reason |
|---|---|---|
| 001 | Pure `domain` layer with injected clock | Testability; eliminates timezone defects |
| 002 | Integer minor units for money | Exactness; reconciliation |
| 003 | Dates stored as calendar strings | Timezone independence |
| 004 | Dexie as sole data source; Zustand for UI only | One source of truth; cross-tab updates |
| 005 | Deterministic, explainable rule engine | Brief requires no paid AI; trust |
| 006 | Migration is read-only on legacy data, journaled, atomic, idempotent | Safety |
| 007 | TypeScript pinned `~6.0.3` until tooling supports 7 | Verified peer conflict |
| 008 | Self-hosted fonts; no third-party runtime requests | Privacy; offline |
| 009 | Dark-first AUREUS; light mode via re-derived tokens | Verified contrast |
| 010 | v2 built beside v1; v1 untouched until cutover | Preservation constraint |
