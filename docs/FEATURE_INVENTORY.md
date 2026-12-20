# SpendWise v1 — Feature Inventory

**Date:** 2026-12-18 (revision 2: 2026-12-20) · All entries **[V-CODE]** unless tagged; behaviours marked **[V-TEST]** were exercised in headless Chromium with synthetic data.

**v2 disposition key:** **Keep** (same behaviour) · **Fix** (keep, correct the defect) · **Upgrade** (keep, materially better) · **Replace** (different design) · **Drop** · **Parity gate** = must exist in v2 before v1 can be retired.

---

## Revision 2 change log (Phase 2A)

- **Income** is now in scope for v2 (approved amendment 3): it moves from "gap" to a planned core capability (§3, §4).
- Currency, theme, and layout rows in §3 updated to the approved direction (INR default with extensible model; dark-first; adaptive with overrides).
- Parity gate unchanged: FEAT-01…13 and FEAT-14. Income is a new capability, not a v1 parity item.

---

## 1. Implemented features

| ID | Feature | Where | Behaviour (as built) | Known defects | v2 disposition |
|---|---|---|---|---|---|
| FEAT-01 | **Add expense** | `index.html:391–505`, `script.js:80–152` | Description (text), amount (number, min 0), category (8 options), date (defaults to today). Requires non-empty description, amount > 0, date. Id = `Date.now()`. Persists whole array. Resets form, re-renders, `alert()` | No labels (A11Y-01), no Enter-to-submit (A11Y-09), unbounded length/amount, float money, `alert()` feedback | **Upgrade · Parity gate.** Zod-validated form (React Hook Form), integer minor units, inline confirmation + undo, keyboard-first |
| FEAT-02 | **Delete expense** | `script.js:159–185` | `confirm()` then permanent delete by id | No undo; deletes all rows sharing an id (CALC-10); icon button has no name | **Upgrade · Parity gate.** Soft delete with undo toast |
| FEAT-03 | **Set monthly budget** | `index.html:154–184`, `script.js:41–73` | One positive number, stored globally | Not per month; no history; `alert()` | **Upgrade · Parity gate.** Default monthly budget + per-month overrides (see migration §6.2) |
| FEAT-04 | **Summary cards** (Budget / Total Spent / Remaining) | `index.html:95–147`, `script.js:547–594` | Current-month figures | Timezone and future-date errors (CALC-01/DATE-01); `₹-400` format | **Fix · Parity gate.** Re-expressed as editorial header figures, not repeated cards |
| FEAT-05 | **Budget progress** | `index.html:195–244`, `script.js:711–833` | Bar, percentage, 4 status tiers with messages | Bar is a plain `div`; tier/tip inconsistency (CALC-05) | **Upgrade.** Accessible meter + the budget-pace insight rule |
| FEAT-06 | **Weekly spending chart** (bar, last 7 days) | `index.html:249–265`, `script.js:840–962` | Chart.js bar, `en-IN` weekday labels | Wrong day 00:00–05:30 IST (DATE-02); canvas without alternative | **Fix · Parity gate.** Recharts + text alternative; period selectable |
| FEAT-07 | **Category chart** (doughnut, current month) | `index.html:274–290`, `script.js:601–704` | Fixed 8 buckets, legend at bottom | Drops unknown categories (CALC-07); default colours | **Replace.** Ranked horizontal bars/direct labels (more legible than doughnut); includes "Uncategorised" |
| FEAT-08 | **Smart insights** — highest category, average daily spend, remaining, transaction count, one tip | `index.html:297–384`, `script.js:969–1129` | Four tiles + one message; message depends on budget state only | Redundant "Remaining" tile; averaging includes future entries; tip logic coarse | **Replace · Parity gate on *information*, not layout.** Becomes the deterministic insight engine (`PROPOSED_ARCHITECTURE.md` §7) |
| FEAT-09 | **Transactions list** | `script.js:451–540` | Date-descending, each row: description, `category • date`, amount, delete | `innerHTML` injection (SEC-01/02); no edit; no pagination; ISO date shown raw | **Upgrade · Parity gate.** Virtualised ledger, grouped by day, edit-in-place |
| FEAT-10 | **Search** | `index.html:543–548`, `script.js:346–373` | Case-insensitive substring match on description only | Not debounced; no category/amount search | **Upgrade · Parity gate** |
| FEAT-11 | **Filters** — category, date (All / Today / This Week / This Month) | `index.html:551–616`, `script.js:352–437` | Applied together with search | Timezone-dependent (DATE-01/03); "week" is rolling and 7–8 days (DATE-04) | **Fix · Parity gate.** Calendar-correct periods; add custom range and month picker |
| FEAT-12 | **Export CSV** | `script.js:1136–1199` | Downloads *all* expenses (not the filtered view) as `SpendWise_Expenses.csv`, columns `Description,Amount,Category,Date` | Formula injection (SEC-05); category/date unquoted; ignores filters; no budget | **Fix · Parity gate.** Same columns first; injection-safe; option for filtered view; JSON full backup added |
| FEAT-13 | **Clear all data** | `index.html:634–659`, `script.js:1206–1244` | Confirm, then removes both keys | No backup first; irreversible | **Upgrade.** Forces/offers backup first; typed confirmation; recoverable window |
| FEAT-14 | **Local-only storage notice** | `index.html:645` | Text: "Your data is stored locally in this browser." | — | **Keep (strengthen).** Becomes a visible privacy statement and storage-health indicator |
| FEAT-15 | **Responsive layout** | `style.css:742–832` | Breakpoints at 1000px and 700px; sidebar becomes top strip ≤700px | Navigation becomes a horizontally scrolling strip; no touch-optimised entry | **Replace.** Adaptive shell (rail / bottom navigation / three-pane) |
| FEAT-16 | **Sidebar navigation** | `index.html:22–53` | Anchor links to sections of one page | Active state static (A11Y-05) | **Replace.** Real routes |
| FEAT-17 | **Indian-locale money formatting** | `script.js:28–34` | `toLocaleString('en-IN', {maximumFractionDigits: 2})` with `₹` prefix | Negative shows `₹-400`; no currency setting | **Keep → Intl.NumberFormat**, per-user locale/currency settings |

## 2. Placeholder / non-functional UI

| ID | Element | Notes |
|---|---|---|
| STUB-01 | Notification bell (`index.html:74`) | Has no handler; no accessible name. **Drop**, or later become the insights inbox |
| STUB-02 | Avatar "V" (`index.html:78`) | Hard-coded initial. **Replace** with an optional profile name in settings |
| STUB-03 | Greeting "Good day! 👋" (`index.html:69`) | Static text. **Replace** with a time-aware, editorial header |
| STUB-04 | `displayExpenses()` (`script.js:232`) | Dead code. **Drop** |

## 3. Capabilities v1 does *not* have

Confirmed absent **[V-CODE]**. These are candidate scope for v2 and are the substance of Open Decision D-07.

| Gap | Note |
|---|---|
| Edit an expense | Only delete + re-add today |
| Income | v1 is expenses-only. **In scope for 2.0:** income transactions, income categories, and income/spent/net and savings-rate figures |
| Transfers, accounts, net worth | v1 has none; **not** in 2.0 scope |
| Per-category budgets; budget history by month | Single global scalar |
| Browse past/future months | Dashboard is locked to "now" |
| Recurring / subscription expenses | — |
| Tags, notes, payment method, merchant | Only description + one category |
| Custom categories | Fixed list of 8 |
| Import (CSV or backup) | Export only |
| Full-fidelity backup/restore | CSV is lossy (drops ids, budget) |
| Undo | — |
| Currency model | `₹` hard-coded in v1. v2: INR default, currency code on every record, extensible registry; no currency conversion in 2.0 |
| Offline use / installability | Depends on a CDN script; no manifest or service worker |
| Dark mode, theming | v2 is dark-first; accessible light theme later; adaptive layout with manual override |
| Keyboard shortcuts / command palette | — |
| Multi-device sync | Out of scope for the local-first initial release; see risk register R-18 |
| Authentication | Not needed for a local-only app |

## 3.1 Parity gate (what must exist before v1 can be retired)

FEAT-01, 02, 03, 04, 05 (as information), 06, 07 (as information), 08 (as information), 09, 10, 11, 12 and 13 must all be present and covered by an automated test in v2. FEAT-14 must be present as visible copy. The list is also the Phase 6 acceptance checklist in `DEVELOPMENT_ROADMAP.md`. Income tracking is delivered in Phase 6 alongside parity but is not a v1 parity item.

## 4. Categories (seed data)

`Food · Transport · Shopping · Bills · Entertainment · Education · Health · Other` — 8 strings, no colours or icons. In v2 these become **system categories** with stable ids (so renaming the label never breaks data), plus an **Uncategorised** system category for anything the migration cannot map. v2 also has **income categories** (seed list to be decided, D-14). All migrated v1 rows are expenses.

## 5. Behavioural details worth preserving

- New expenses default to **today's date** in the user's local calendar.
- Form clears and category resets to the first option after adding.
- Empty-state messages distinguish "no expenses yet" from "no matches for your filters".
- Remaining budget is allowed to go **negative** (shown, not clamped), while the progress bar clamps at 100%.
- The list sorts newest-first by date, with insertion order as the stable tiebreaker.
- Search matches only the description today; v2 should at least match this and may extend it.
