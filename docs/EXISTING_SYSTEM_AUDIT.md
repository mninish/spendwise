# SpendWise v1 — Existing System Audit

**Date:** 2026-12-18 (revision 2: 2026-12-20) · **Subject:** `Personal-Expenses-Tracker.zip` (3 source files) · **Evidence tags:** see `PROJECT_CONTEXT.md` §1 (`[V-CODE]` read in source, `[V-TEST]` executed in headless Chromium with synthetic data, `[V-REG]` npm registry, `[ASSUMPTION]`, `[UNVERIFIED]`).

Severity scale: **Critical** (data loss or wrong money shown in normal use) · **High** · **Medium** · **Low**.

---

## Revision 2 change log (Phase 2A)

- §2.1: added the real location of v1 in your repository **[USER]**.
- §2.2 and §2.3: Git state and local environment are now **user-confirmed** rather than unverified.
- §14: removed the two items now confirmed.
- No audit finding (§§3–13) changed; all remain as originally verified.

## 1. Executive summary

SpendWise v1 is a small, clean, readable static web app (no build step, no framework, no server) that tracks expenses and one monthly budget in the browser's `localStorage`. It works for the simple case in the author's own timezone. It is a good *product sketch* but not a sound base to extend: money is held as floating-point numbers, dates are parsed in a way that makes several calculations timezone-dependent, user text is injected into the page as raw HTML, and a single corrupt storage value or an unavailable CDN stops the app from rendering.

**Headline findings, each reproduced by test:**

| # | Finding | Severity | Evidence |
|---|---|---|---|
| 1 | **Weekly chart shows the wrong day's spending between 00:00 and 05:30 IST.** At 04:39 IST on Fri 18 Dec, an expense of ₹100 dated today is missing and Thursday's ₹50 appears under "Fri". *(This is true at the moment this audit was written.)* | High | [V-TEST] |
| 2 | **"Total Spent" ignores expenses dated the 1st of the month in timezones behind UTC** (e.g. US Pacific: ₹40 shown instead of ₹140). "Today" filter shows nothing in the same zones. | High (if used outside India) | [V-TEST] |
| 3 | **Stored XSS:** an expense description such as `<img src=x onerror=…>` executes script when the list renders. | High | [V-TEST] |
| 4 | **If the Chart.js CDN is unreachable, the transactions list never renders** and the dashboard stops partway (`Chart is not defined`). | High | [V-TEST] |
| 5 | **Corrupt or wrongly shaped `expenses` value in `localStorage` breaks the entire app** with no recovery path. | High | [V-TEST] |
| 6 | **Multi-tab lost update:** with two tabs open, adding an expense in each leaves only the last tab's expense in storage. | High (data loss) | [V-TEST] |
| 7 | **"This Week" filter covers 8 days before ~05:30 IST and 7 days after**, and is not a calendar week. | Medium | [V-TEST] |
| 8 | Category doughnut omits unknown categories while the total includes them (₹150 total vs ₹100 chart). | Medium | [V-TEST] |
| 9 | Accessibility: axe-core reports 3 rule violations (2 critical) across 21 elements; no form control has a programmatically associated label. | High | [V-TEST] |
| 10 | Money stored as floating-point `Number`, with no rounding or upper bound. | Medium (latent) | [V-CODE] |

---

## 2. Repository state and environment

### 2.1 Repository contents [V-CODE]

> **Revision 2 [USER]:** in your Git repository the same three files live at `personal-finance-tracker/Personal-Expenses-Tracker/`. The tree below is the layout inside the zip I audited.

```
Personal-Expenses-Tracker/
├── index.html   671 lines   15,956 B
├── script.js  1,302 lines   20,201 B
└── style.css    831 lines    9,633 B
__MACOSX/…       (macOS resource-fork files, created by Finder when zipping; not part of the app)
```

Absent: `package.json`, lockfile, `README`, `LICENSE`, `.gitignore`, `.git`, tests, CI configuration, favicon, manifest, service worker. File modification times in the archive are 15 Sep (the author's clock).

### 2.2 Git status and branch — **[USER]-confirmed**

I cannot read your repository; these are your statements:

| Item | Value |
|---|---|
| Repository | `https://github.com/mninish/spendwise` |
| Active branch / original branch | `develop` / `main` |
| Preservation tag | `v1-final` |
| Original baseline commit | `8a4b09b` |
| Seven Phase 1 documents | Already in `docs/` |
| v1 vs the audited copy | Match after normalizing line endings |

Verification commands you can re-run at any time are in `PHASE_2A_BASELINE_REPORT.md` §6.1. Whether the repository is public is **[UNVERIFIED]** (see risk R-35).

### 2.3 Local development environment — **[USER]-confirmed**

Your machine: Windows, Visual Studio Code, Node.js v26.14.0, npm v11.21.3, Git v2.56.1.windows.2. (My own tests ran in a separate Linux cloud sandbox with Node 22.23.5; that is irrelevant to your machine.)

Against the Node ranges I recorded in Phase 1 **[V-P1]**: Vite `^20.19 || >=22.12`, Vitest `^22.12 || ^24 || >=26`, `react-router` `>=22.22.0`, `vite-plugin-pwa` `>=20.19`, Playwright `>=20` — Node 26.14.0 satisfies each by reading the range. Other packages are checked by npm at install time (`EBADENGINE`).

---

## 3. Architecture and technology (as-built)

### 3.1 Technologies [V-CODE]

| Layer | Implementation |
|---|---|
| Markup | One HTML5 page, `lang="en"`, no `<form>` elements, 671 lines |
| Styling | One hand-written CSS file; no variables, no preprocessor; Arial font stack |
| Logic | One classic (non-module) script; top-level `let` state and 17 global functions |
| Charts | **Chart.js loaded unpinned from `cdn.jsdelivr.net/npm/chart.js`** (`index.html:13`); no integrity hash. Latest on npm today is 4.6.3 **[V-REG]**; "unpinned" means a future major release would load automatically. |
| Storage | `localStorage` keys `expenses` and `budget` |
| Hosting | **[UNVERIFIED]** |

### 3.2 Shape of the application [V-CODE]

A single scrolling page. The sidebar items are plain anchor links to sections on the same page (`#dashboard`, `#expenses`, `#analytics`, `#budget-section`, `#settings`); there is no router or view switching. State is module-level variables (`expenses`, `budget`, `expenseChart`, `weeklyChart`). Every mutation writes the whole array to `localStorage`, then re-renders by imperative DOM updates. Event handlers are inline attributes (`onclick=`, `oninput=`, `onchange=` at `index.html:178, 498, 531, 547, 553, 597, 654` and in generated markup at `script.js:304, 526`).

### 3.3 Function map (`script.js`)

| Function | Line | Role |
|---|---|---|
| `formatMoney` | 28 | `toLocaleString("en-IN", {maximumFractionDigits: 2})` |
| `setBudget` | 41 | Validate `> 0`, store scalar, re-render |
| `addExpense` | 80 | Validate, `Date.now()` id, push, persist, re-render |
| `deleteExpense` | 159 | `confirm()`, filter by id, persist, re-render |
| `getCurrentMonthExpenses` | 192 | Filter by month/year of `new Date(expense.date)` |
| `calculateTotal` | 217 | `reduce` over `Number(amount)` |
| `displayExpenses` | 232 | **Dead code — never called** (grep confirms the only occurrence is its definition) |
| `filterExpenses` | 325 | Apply search/category/date filters |
| `displayFilteredExpenses` | 451 | Render list (near-duplicate of `displayExpenses`) |
| `updateDashboard` | 547 | Cards + calls the four below |
| `updateCategoryChart` | 601 | Chart.js doughnut, destroy-and-recreate |
| `updateBudgetProgress` | 711 | Bar + 4 status tiers |
| `updateWeeklyChart` | 840 | 7-day Chart.js bar, destroy-and-recreate |
| `updateInsights` | 969 | Highest category, average daily, count, tip |
| `exportCSV` | 1136 | Blob download of all expenses |
| `clearAllData` | 1206 | Confirm, remove both keys |
| `setTodayDate` | 1251 | Local-date string for the date input |

---

## 4. Persistent data: `localStorage` keys and schemas

Derived from code **[V-CODE]** (reads `script.js:11–15`; writes `:61, :127, :176`; removals `:1224–1230`). **Only two keys are used.** Values below describe *shape*; no personal records were available or exposed.

### 4.1 Key `expenses` — JSON-serialised array

```jsonc
[
  {
    "id":          1766000000000,    // number; Date.now() at creation (ms epoch)
    "description": "string",         // trimmed, non-empty, UNBOUNDED length, free text
    "amount":      123.45,           // JS number; > 0 enforced at input; no max, no decimal limit
    "category":    "Food",           // one of 8 fixed strings (see below) — NOT enforced on read
    "date":        "2026-12-18"      // 'YYYY-MM-DD' string from <input type=date>; local calendar date
  }
]
```

Fixed categories (duplicated in three places: `index.html` form `<select>`, filter `<select>`, and the `categories` object at `script.js:607`): `Food, Transport, Shopping, Bills, Entertainment, Education, Health, Other`.

**Invariants the code assumes but never checks on load:** value parses as JSON; it is an array; each element is an object with a string `description`, finite numeric `amount`, valid `date`; `id` is a unique number. Violations were tested (§6.5).

### 4.2 Key `budget` — stringified number

`localStorage.setItem("budget", budget)` stores e.g. `"5000"`. Read as `Number(localStorage.getItem("budget")) || 0`. **A single global scalar: no month, no history, no category.** `NaN`, a missing key, and `"0"` all become `0`.

### 4.3 Storage characteristics

- Scoped per **origin** (scheme + host + port). Origin implications for migration are in `DATA_MIGRATION_STRATEGY.md` §3.
- The generic key names `expenses` and `budget` could collide with any other app on the same origin **[V-CODE]**. On a shared host (e.g. several projects under one `username.github.io`), they would be shared **[ASSUMPTION: standard same-origin rules; confirm against your host]**.
- No versioning, no timestamps (`createdAt`/`updatedAt`), no soft delete. Delete is permanent.
- `localStorage` is synchronous, string-only, and typically capped at roughly 5 MB per origin **[ASSUMPTION]**. At roughly 100 bytes per expense that is tens of thousands of rows, so capacity is not a near-term concern.
- User-clearable storage with no backup path other than "Export CSV" (§9, FEAT-12).

---

## 5. Financial calculations and date handling

### 5.1 Calculation review

| ID | Calculation | Verdict | Evidence |
|---|---|---|---|
| CALC-01 | **Monthly total** — sum of amounts whose `new Date(date)` has the current month/year (`:192–225`) | ❌ Timezone-dependent (see DATE-01). Also includes **future-dated** expenses (₹500 dated 28 Dec counted on 18 Dec) | [V-TEST] |
| CALC-02 | **Remaining** = `budget − total` | ✅ arithmetic correct. ❌ Displays negatives as `₹-400`, not `-₹400`/`(₹400)`. With no budget it shows `₹-total` | [V-TEST] |
| CALC-03 | **Budget progress %** = `total / budget × 100`; bar capped at 100% | ✅ correct. Tiers: <50 "On Track", <80 "Watch Spending", ≤100 "Almost Full", >100 "Exceeded". At exactly 100% (₹0 remaining) it says "Almost Full" | [V-CODE] |
| CALC-04 | **Average daily spend** = `total / today.getDate()` | ✅ reasonable for the current month, ❌ is inflated/deflated by future-dated entries and treats all spend as if it happened within elapsed days | [V-CODE] |
| CALC-05 | **Smart tip** thresholds: exceeded; ≥80%; else "within budget" | ⚠️ Inconsistent with the progress tiers (no 50% tier; "close" wording starts at 80% but at 50–80% the bar says "Watch Spending" while the tip says "Nice!") | [V-CODE] |
| CALC-06 | **Highest category** — max of per-category sums | ✅ correct. Ties resolved by first-seen; no tie indication | [V-CODE] |
| CALC-07 | **Category doughnut** — fixed 8 buckets | ❌ Silently drops unrecognised categories: with Food ₹100 + "Groceries" ₹50, total says ₹150, chart sums to ₹100 | [V-TEST] |
| CALC-08 | **Weekly chart** — last 7 days, daily sums | ❌ Wrong day in some hours (DATE-02) | [V-TEST] |
| CALC-09 | **Sum arithmetic** — IEEE-754 `Number` | ⚠️ latent: e.g. 0.1 + 0.2 = 0.30000000000000004. Hidden today because `formatMoney` rounds to 2 dp for display, but comparisons (`total > budget`, `percentage`) use unrounded values and amounts with >2 decimals are accepted | [V-CODE] |
| CALC-10 | **Delete by id** — `filter(e => e.id !== id)` | ⚠️ If two rows share an id, both are deleted. `Date.now()` ids can collide (e.g. in a future bulk import) | [V-CODE] |
| CALC-11 | **Budget scope** | ⚠️ One global number, no per-month history; changing it silently reinterprets all months | [V-CODE] |
| CALC-12 | **Dashboard "Total Transactions"** | ⚠️ Counts the current month only but is labelled generically | [V-CODE] |

### 5.2 Date-handling analysis

The root problem: `expense.date` is a **calendar date string** (`'2026-12-18'`). JavaScript's `new Date('2026-12-18')` parses a date-only string as **UTC midnight**, while `getMonth()`, `getDate()`, `toDateString()` and `setDate()` work in **local time**. Mixing them makes results depend on the viewer's timezone and the time of day.

| ID | Where | Defect | Observed |
|---|---|---|---|
| DATE-01 | `getCurrentMonthExpenses` (`:199–206`), month filter (`:416–428`) | `new Date(date).getMonth()` in local time. In UTC-negative zones, `2026-12-01` becomes 30 Nov local | **LA, 5 Dec 12:00: Total Spent ₹40; expected ₹140** (same data in IST: ₹140 ✅) [V-TEST] |
| DATE-02 | `updateWeeklyChart` (`:857–870`) | Builds each day with local `setDate`, converts with `toISOString()` (**UTC**), compares to the stored local date string. Labels use local weekday names | **IST 04:39: bars read `Sat…Fri` with data `[0,0,0,0,0,0,50]` — today's ₹100 is lost and Thursday's ₹50 sits under "Fri".** At 14:00 IST the same data renders correctly (`…, 50, 100`) [V-TEST] |
| DATE-03 | "Today" filter (`:391–397`) | `toDateString()` of a UTC-midnight date vs local today | **LA: 0 results for an expense dated today** [V-TEST]. Correct in IST (UTC+5:30 puts UTC-midnight on the same local day) |
| DATE-04 | "This Week" filter (`:400–413`) | Compares UTC-midnight to `now − 7 days` *including time of day*. Window length therefore varies | **IST: 8 days at 04:39, 7 days at 14:00** [V-TEST]. Also labelled "This Week" but is a rolling window, not a calendar week |
| DATE-05 | Sorting (`:262, :483`) | `new Date(a) − new Date(b)` per comparison; NaN for invalid dates gives undefined ordering | [V-CODE] |
| DATE-06 | `setTodayDate` (`:1251`) | ✅ **Correct** — builds `YYYY-MM-DD` from local components. This is the one pattern to keep | [V-CODE] |
| DATE-07 | Date validation | No bounds: `<input type=date>` accepts years far in the past/future; invalid calendar dates in stored data (e.g. `2026-02-30`) are never detected | [V-CODE] |

**Because the author is in IST (UTC+5:30), DATE-01/03 are invisible in normal use, while DATE-02 hits only between midnight and 05:30.** That is why these bugs have survived.

**Recommended direction for v2** (detail in `PROPOSED_ARCHITECTURE.md` §6): treat the date as a timezone-free calendar value; never construct `Date` objects from date-only strings; do all period maths in one tested module; inject "now" so tests can pin the clock.

---

## 6. Security audit

| ID | Finding | Sev. | Evidence |
|---|---|---|---|
| SEC-01 | **Stored XSS.** `description` and `category` are interpolated into `innerHTML` templates (`script.js:279–311, :500–533`) without escaping. A description of `<img src=x onerror="…">` executed script on render | High | [V-TEST] |
| SEC-02 | **Inline-handler injection via `id`.** `onclick="deleteExpense(${expense.id})"` (`:304, :526`) injects the stored id unquoted into JavaScript. Safe only while ids are numbers; a tampered or imported string id becomes code | High | [V-CODE] |
| SEC-03 | **Third-party script with no integrity pin.** Chart.js loaded from a CDN at a floating version, no `integrity`/`crossorigin`. A compromised or changed upstream runs with full access to the page and all stored finance data. Also sends every visitor's IP to the CDN, which conflicts with a privacy-first positioning | Med–High | [V-CODE] |
| SEC-04 | **No Content-Security-Policy.** Inline `on*` handlers make a strict CSP impossible without refactoring | Medium | [V-CODE] |
| SEC-05 | **CSV formula injection.** `exportCSV` (`:1136–1199`) quotes the description but does not neutralise values starting `=`, `+`, `-`, `@`; opened in Excel/Sheets, a crafted description can execute a formula. Category and date are emitted unquoted | Medium | [V-CODE] |
| SEC-06 | **Plaintext data at rest** in `localStorage`; any script on the origin (see SEC-01/03) can read and exfiltrate everything | Medium (inherent) | [V-CODE] |
| SEC-07 | **Generic storage keys** (`expenses`, `budget`) shared with anything else on the origin | Low–Med | [V-CODE] + [ASSUMPTION] on host |
| SEC-08 | No input length limits; no upper bound on amount | Low | [V-CODE] |
| SEC-09 | No credentials, API keys, tokens or secrets in any file | ✅ none found | [V-CODE] |
| SEC-10 | Destructive actions use `confirm()`; there is no undo and no backup before "Clear All Data" | Medium | [V-CODE] |

---

## 7. Robustness and data-integrity audit

| ID | Finding | Sev. | Evidence |
|---|---|---|---|
| ROB-01 | **Unguarded `JSON.parse`** at load (`script.js:11–12`). Input `{bad` throws `Expected property name…`; the whole script aborts; dashboard stays at ₹0 and the list is empty | High | [V-TEST] |
| ROB-02 | **Valid JSON of the wrong shape** (e.g. `{"a":1}`) throws `expenses.filter is not a function` | High | [V-TEST] |
| ROB-03 | **One bad row breaks all rows.** `description: null` throws `Cannot read properties of null (reading 'toLowerCase')` in the filter, so the list never renders | High | [V-TEST] |
| ROB-04 | **CDN failure cascades.** `Chart is not defined` is thrown inside `updateDashboard()` called from the `load` handler, so `filterExpenses()` is never reached: **0 of 1 expenses rendered**, progress stuck at 0%, insights not updated. Cards for budget/total still update because they run before the chart calls | High | [V-TEST] |
| ROB-05 | **Multi-tab lost update.** Each tab holds `expenses` in memory and overwrites the whole key on every write; there is no `storage` event listener. Tab 1 adds A, tab 2 adds B → storage contains only B | High | [V-TEST] |
| ROB-06 | `localStorage` quota/availability errors (private mode, disabled storage) are not caught | Low–Med | [V-CODE] |
| ROB-07 | No schema version, so no way to evolve the format safely | Medium | [V-CODE] |

---

## 8. Accessibility audit

Automated: **axe-core 4.14.1**, rules WCAG 2.0/2.1 A + AA + best-practice, run against the rendered page with one seeded expense **[V-TEST]**. Manual checks by DOM inspection **[V-TEST]** and code reading **[V-CODE]**.

### 8.1 axe-core violations

| Rule | Impact | Elements |
|---|---|---|
| `color-contrast` | serious | 17 |
| `label` | critical | 1 (the date input) |
| `select-name` | critical | 3 (category, category filter, date filter) |

### 8.2 Findings

| ID | Finding | WCAG | Evidence |
|---|---|---|---|
| A11Y-01 | **No form control has a programmatically associated label.** All 4 `<label>` elements in the expense form lack `for`; the budget and search inputs have no label at all. 8 of 8 inputs/selects have no `label`-derived accessible name; some fall back to `placeholder`, which is not a substitute | 1.3.1, 3.3.2, 4.1.2 | [V-TEST] |
| A11Y-02 | **Contrast failures.** `#777` on white = 4.48:1 (secondary text, used widely); `#6366f1` on white = 4.47:1 (`#budgetStatus`); white on `#6366f1` = 4.47:1 (**Set Budget** button) — all fractionally under 4.5:1. Input borders `#ddd` on white = 1.36:1, below the 3:1 required for UI components | 1.4.3, 1.4.11 | [V-TEST] (computed) |
| A11Y-03 | **Icon-only buttons have no accessible name:** notification bell `🔔` and delete `🗑️`. The bell has **no handler at all** (non-functional) | 4.1.2 | [V-TEST] / [V-CODE] |
| A11Y-04 | **Focus indication removed.** `outline: none` on all text inputs/selects (`style.css:284, 511, 628`); replaced only by a 1px border-colour change (`#ddd`→`#6366f1`) | 2.4.7, 1.4.11 | [V-CODE] |
| A11Y-05 | **Navigation state is static.** `.active` is hard-coded on "Dashboard" and never changes; after clicking "Settings" the active item is still "🏠 Dashboard" | 2.4.8 / 4.1.2 | [V-TEST] |
| A11Y-06 | **Charts are `<canvas>` with no text alternative**, no `role="img"`, no data table | 1.1.1 | [V-CODE] |
| A11Y-07 | **No live regions.** Totals, progress, and tips update silently; outcomes are announced only through blocking `alert()` dialogs | 4.1.3 | [V-CODE] |
| A11Y-08 | **Progress bar is a `div`**, with no `role="progressbar"` or values | 4.1.2 | [V-CODE] |
| A11Y-09 | No skip link; no `<form>` elements, so **Enter does not submit** the expense or budget forms; keyboard users must tab to the button | 2.4.1, 2.1.1 | [V-TEST] |
| A11Y-10 | **Emoji as UI icons** read aloud as their names ("money bag", "target") in headings and cards | 1.1.1 noise | [V-CODE] |
| A11Y-11 | Meaning conveyed by colour only in chart segments (default Chart.js palette, no patterns/labels) | 1.4.1 | [V-CODE] |
| A11Y-12 | No `prefers-reduced-motion` handling (progress bar uses `transition: 0.4s`; low risk) | 2.3.3 | [V-CODE] |
| A11Y-13 | Positive: `lang="en"` is set; a `<main>` landmark exists; heading hierarchy is mostly sensible; viewport meta is correct; layout reflows at 1000px and 700px | — | [V-TEST]/[V-CODE] |

---

## 9. Performance and scalability

No profiling was run; findings are from code **[V-CODE]** unless noted. For a personal dataset these are low practical impact today but they constrain growth.

| ID | Finding |
|---|---|
| PERF-01 | **Full re-render on every change.** Each add/delete/filter clears and rebuilds the entire list via `innerHTML`. No pagination or virtualisation; every keystroke in search re-filters and re-renders (no debounce). |
| PERF-02 | **Both charts are destroyed and recreated** on each update rather than updated in place. |
| PERF-03 | **Repeated work:** `getCurrentMonthExpenses()` is called 4× per dashboard update; each call re-parses every date string; sorts re-parse dates per comparison. |
| PERF-04 | **Entire dataset re-serialised** to `localStorage` on each mutation (synchronous, main thread). |
| PERF-05 | **Render-blocking third-party script** (`<script src=cdn…>` in `<head>`, no `defer`); and no offline capability — the app depends on the CDN being reachable (see ROB-04). |
| PERF-06 | Full Chart.js bundle loaded though only two chart types are used (tree-shaking impossible via CDN). |
| PERF-07 | No caching strategy, service worker, or asset fingerprinting. |

---

## 10. Maintainability

| ID | Finding |
|---|---|
| MAINT-01 | **Business logic and DOM are entangled** in every function (e.g. `updateInsights` computes and writes to 6 elements). Nothing is unit-testable without a browser. |
| MAINT-02 | **Duplicated code:** `displayExpenses` and `displayFilteredExpenses` differ only in input (~80 near-identical lines; the first is dead). Category list repeated in 3 places. The "current month" rule is repeated 4×. |
| MAINT-03 | **Global mutable state** and global functions; inline handlers couple HTML to function names. |
| MAINT-04 | **No tests, no linting, no types, no build, no CI, no README.** |
| MAINT-05 | **Hard-coded locale and currency** (`en-IN`, `₹`) across `index.html` and `script.js`. |
| MAINT-06 | **Hard-coded presentation values:** no design tokens; colour literals repeated throughout the stylesheet; Arial; `alert()` for all feedback. |
| MAINT-07 | **Placeholder UI:** hard-coded avatar "V", static greeting, non-functional bell. |
| MAINT-08 | Positive: consistent naming and commenting, small enough to read in one sitting, clear section banners, sensible defaults (e.g. `en-IN` grouping), and a sound validation pattern for required fields. |

---

## 11. Reusable functionality and components

v1 is too small, and its logic too coupled to the DOM, to port as *code*. What is reusable is *knowledge*:

| Asset | Reuse in v2 |
|---|---|
| The 8 category names | Seed set of system categories (mapped by migration; unknowns preserved) |
| Budget-progress tiers and tip wording | Starting point for the deterministic insight rules, after fixing CALC-05 inconsistency |
| `setTodayDate()` local-date pattern | Keep the *principle* (local calendar date) |
| `en-IN` grouping and `₹` default | Default locale/currency; implement via `Intl.NumberFormat` |
| CSV column order `Description, Amount, Category, Date` | Keep as the export baseline (add injection-safe quoting, BOM option, ISO date) |
| Filter semantics (search, category, today/week/month) | Preserve as user-visible behaviour, redefined with correct period maths |
| Information architecture (Dashboard, Expenses, Analytics, Budget, Settings) | Informs the v2 workspace sections |
| Required-field validation idea | Re-express as Zod schemas |

Nothing in `style.css` is worth carrying over (no tokens, generic card-grid aesthetic that the brief explicitly moves away from).

---

## 12. Test evidence log (reproducibility)

All executed in headless Chromium (Playwright) against an extracted copy of the source, using the browser clock and timezone emulation, with Chart.js stubbed to capture chart configuration (or blocked, for ROB-04). Data was synthetic.

| Test | Setup | Observed |
|---|---|---|
| Weekly chart IST 04:39 | Expenses 18 Dec ₹100, 17 Dec ₹50 | labels `Sat…Fri`, data `[0,0,0,0,0,0,50]` |
| Weekly chart IST 14:00 | same | data `[0,0,0,0,0,50,100]` |
| Month total, LA vs IST | Expenses 1 Dec ₹100, 5 Dec ₹40; "now" 5 Dec noon | LA `₹40`; IST `₹140` |
| "Today" filter, LA | one expense dated today | 0 items |
| "This Week" window, IST | one expense/day 8–18 Dec | 8 items at 04:39; 7 at 14:00 |
| XSS | description `<img src=x onerror="window.__xss=1">` | `window.__xss === 1` → **true** |
| CDN blocked | 1 expense, budget ₹1,000 | 0 items rendered; progress `0%`; `Chart is not defined` |
| Corrupt storage | `{bad` / `{"a":1}` / `description:null` | three distinct uncaught exceptions; app non-functional |
| Two tabs | add one expense in each | storage holds only the second |
| Unknown category | Food ₹100 + Groceries ₹50 | total `₹150`, doughnut sum `100` |
| Future-dated | ₹500 dated +10 days, budget ₹100 | total `₹500`, remaining `₹-400` |
| axe-core | 1 seeded row | 3 violations / 21 nodes (§8.1) |

---

## 13. Positive findings

The audit is not all negative. v1 has: a clear, understandable feature set; sensible empty states; sensible currency formatting for its audience; a coherent responsive layout at two breakpoints; sound CSV quoting of embedded double-quotes; correct handling of a missing/zero budget (no division by zero); a correct local-date helper; and no secrets. It is a legitimate, working MVP, and the right place to start is its **requirements**, not its code.

## 14. What this audit could not establish

The real stored data (counts, anomalies, size); the hosting origin; behaviour in Safari/Firefox (tests ran in Chromium only); real-device performance; screen-reader behaviour (only automated + DOM checks were run); and whether Chart.js's current major version still renders v1's configuration (it was stubbed).
