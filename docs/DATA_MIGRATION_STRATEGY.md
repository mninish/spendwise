# SpendWise 2.0 — Data Migration Strategy (`localStorage` → IndexedDB)

**Date:** 2026-12-18 (revision 2: 2026-12-20) · **Status:** Design only. **Nothing in this document has been executed against real data**, and v2 does not yet exist. Evidence tags: `PROJECT_CONTEXT.md` §1.

---

## Revision 2 change log (Phase 2A)

- **Backup-file import (Path B) is now the primary path**; same-origin `localStorage` read (Path A) is optional (approved amendment 7). D-01 (hosting) is non-blocking.
- All migrated rows become **expenses** (`kind: 'expense'`); the model now includes income (ADR-007).
- Currency: every migrated amount is INR (default currency, ADR-004).
- The real-data rehearsal (M-10, P4-6) applies **only if real v1 records exist** (D-16, unconfirmed).
- Appendices A–D (the tested console snippets and file format) are unchanged.

## 1. Principles (non-negotiable)

1. **Never destroy the source.** v2 only *reads* v1's `localStorage`. It never modifies or deletes `expenses` or `budget`. Deletion of legacy data is a separate, user-initiated action, taken only after a verified backup (D-11).
2. **Backup before anything else**, in two independent places: a downloadable file and an internal copy.
3. **Dry-run first.** The user sees exactly what will happen (counts, totals, exceptions) before any write to the new database.
4. **Nothing is silently dropped.** Every source row ends up in exactly one of: *migrated*, *migrated with repair flags*, or *quarantined*. The three counts must add up to the source row count.
5. **Idempotent.** Running the migration twice produces the same database, not duplicates.
6. **Atomic commit.** All rows commit in one IndexedDB transaction, or none do.
7. **Reversible.** Every migrated record is tagged with the migration that created it, so it can be removed precisely.
8. **Exact reconciliation.** Totals computed from source and from target must match to the paisa (or the difference must be explained row by row).

---

## 2. Source and target

**Source (v1)** — `EXISTING_SYSTEM_AUDIT.md` §4:

- `localStorage["expenses"]`: JSON array of `{ id:number, description:string, amount:number, category:string, date:'YYYY-MM-DD' }`.
- `localStorage["budget"]`: stringified positive number (or absent).

**Target (v2)** — `PROPOSED_ARCHITECTURE.md` §5. Tables used by the migration: `transactions`, `categories`, `budgets`, `settings`, `migrations` (journal), `legacyBackups`.

---

## 3. The origin problem and the three paths

`localStorage` belongs to an **origin** (scheme + host + port), so v2 can read v1's data directly **only if v2 is served from the same origin** as v1 **[ASSUMPTION — standard browser behaviour]**. How v1 is hosted is **unconfirmed** (D-01), and so is whether real records exist (D-16). The design therefore does not depend on either.

| Path | When it works | Strengths | Weaknesses | Role |
|---|---|---|---|---|
| **B. Backup-file import** | Any origin, including `file://` | Works everywhere; the file doubles as disaster recovery | One manual step in v1's browser (the Appendix B snippet) — v1 itself is not modified | **Primary** (approved amendment 7) |
| **A. Same-origin direct read** | v2 is served from the origin where v1's data was created | One click | Fragile: any change of host, port, or protocol breaks it; shared hosts share storage (SEC-07) | **Optional** |
| **C. CSV import** | Last resort | Needs nothing special | **Lossy**: no ids, no budget, no schema version | Fallback |

All paths feed the **same pipeline** (§4). `file://` caveat **[ASSUMPTION]**: browsers differ in how they scope `localStorage` for `file://` pages, so data created by opening `index.html` from disk may not be readable from any web origin; Path B is the safe default.

If there are no real records, the migration feature is still built and tested with synthetic fixtures, and the rehearsal step is skipped.

---

## 4. Pipeline

```
 ┌────────┐   ┌────────┐   ┌──────────┐   ┌───────────┐   ┌─────────┐   ┌────────┐   ┌───────────┐   ┌─────────┐
 │ M0     │→ │ M1     │→ │ M2       │→ │ M3        │→ │ M4      │→ │ M5     │→ │ M6        │→ │ M7      │
 │ Detect │   │ Backup │   │ Validate │   │ Transform │   │ Dry-run │   │ Commit │   │ Verify    │   │ Finish  │
 │ source │   │ (raw)  │   │ & triage │   │ & dedupe  │   │ review  │   │ (1 tx) │   │ reconcile │   │ & guard │
 └────────┘   └────────┘   └──────────┘   └───────────┘   └─────────┘   └────────┘   └───────────┘   └─────────┘
     read-only        writes only a backup       pure functions, no I/O       user consent      single IDB tx    read-back        legacy untouched
```

| Stage | What happens | Writes to v2 DB? |
|---|---|---|
| **M0 Detect** | Accept a backup file (Path B, primary); optionally detect same-origin `localStorage` (Path A); CSV (Path C) as fallback. Check for an existing completed migration journal. Request persistent storage. | No |
| **M1 Backup** | Capture the **raw strings verbatim** (not re-serialised). Compute SHA-256. (a) Offer the JSON download (Appendix D format); (b) store the raw copy in `legacyBackups` (`id`, `createdAt`, `origin`, `rawExpenses`, `rawBudget`, `sha256`, `bytes`). Proceed only after (b) succeeds; the user must acknowledge (a). | **Yes** — backup row only |
| **M2 Validate** | Parse; run the lenient legacy schema row by row (§5). Produce `valid`, `repairable`, `quarantined`. A parse failure of the whole value → whole-source quarantine; stop and show the raw backup so nothing is lost. | No |
| **M3 Transform** | Pure functions: legacy row → v2 transaction (§6). Compute fingerprints and occurrence indices (§7). Map categories. Map budget. | No |
| **M4 Dry-run** | Show: source row count; to-migrate / with repairs / quarantined; already-present (idempotent skip); totals by month and by category (source vs. target); category mapping table; budget mapping. User can fix or exclude exceptions, and must press **Migrate**. | No |
| **M5 Commit** | One IndexedDB `rw` transaction across `transactions`, `categories`, `budgets`, `settings`, `migrations`. Journal row written with status `committed` in the **same** transaction. Failure rolls back everything automatically. | **Yes** |
| **M6 Verify** | Re-read from the database; recompute; compare with the dry-run numbers and with source (§10). Failure → mark journal `verification-failed` and offer rollback. | No |
| **M7 Finish** | Mark journal `verified`. Show a summary. Keep the legacy keys. Offer (never force) a later "Remove old v1 data from this browser" action, disabled until a backup file has been downloaded. | Journal only |

Concurrency guard: wrap M1–M7 in a Web Locks `navigator.locks.request('spendwise-migration', …)` **[ASSUMPTION: API availability; fall back to a journal-state check]** so two tabs cannot migrate at once.

---

## 5. Validation rules and triage

Principle: **repair only what is lossless and unambiguous; quarantine everything else; never guess.**

| # | Check | Result |
|---|---|---|
| V-01 | Raw `expenses` is valid JSON | Else: whole-source quarantine (raw backup retained, guided recovery) |
| V-02 | Parsed value is an array | Else: whole-source quarantine |
| V-03 | Row is a non-null object | Else: **quarantine** |
| V-04 | `date` matches `YYYY-MM-DD` **and** is a real calendar date (round-trip check, so `2026-02-30` fails) | Else: **quarantine** (can't guess the day) |
| V-05 | `amount` is a finite number > 0 | Numeric string (e.g. `"7"`): **repair + flag** (v1 itself coerced with `Number()`). Otherwise **quarantine** |
| V-06 | `amount` has ≤ 2 decimal places | >2 dp: **repair (round half-up) + flag** `rounded`, original kept in `legacy.rawAmount` |
| V-07 | `amount` ≤ configured maximum (proposed ₹100 crore) | Else: **quarantine** |
| V-08 | `description` is a string | Not a string: repair to `""`+flag; blank/whitespace: **repair + flag** `emptyDescription` |
| V-09 | `category` matches one of 8 known values (case/whitespace-insensitive) | Case/space variant: **repair silently**. Unknown: map to **Uncategorised**, preserve in `legacy.category`, **flag** `unknownCategory`, offer one-click "create category '…'" in the review step |
| V-10 | `id` is a number | Else keep as string in `legacy.id`; a new id is always generated, so no failure |
| V-11 | Duplicate `id` in source | Not an error (v2 generates new ids). Reported as info |
| V-12 | Date outside a plausible window (before 2000 or more than 1 year ahead) | **Migrate + flag** `implausibleDate` |
| V-13 | `budget` is a finite number > 0 | Else ignore with notice (v1 treats `0`/NaN as "no budget") |

Descriptions containing HTML such as `<img …>` are stored as **plain text**; React escapes on render and CSV export neutralises formula prefixes (SEC-01/05). No sanitising or altering of text is done at migration time.

---

## 6. Transformation rules

### 6.1 Row mapping

| v1 field | v2 field | Rule |
|---|---|---|
| *(none)* | `id` | New **UUID/ULID** (collision-free, sortable) |
| `id` | `legacy.id` | Kept for traceability; **not** used as the key |
| `description` | `description` | `trim()`; text unchanged |
| `amount` (float) | `amountMinor` (integer paise) | See §6.3 |
| *(none)* | `kind` | `'expense'` — v1 has no income (ADR-007) |
| *(none)* | `currency` | `INR` — default currency (ADR-004); every migrated amount is INR minor units |
| `category` | `categoryId` + `legacy.category` | System category id via map (§6.4) |
| `date` | `date` (`YYYY-MM-DD` string) + `monthKey` (`YYYY-MM`) | **Stored as a calendar string, never as a `Date`/timestamp** — avoids all timezone drift (DATE-01…04) |
| *(none)* | `createdAt`, `updatedAt` | Migration timestamp (original creation time is **not** recoverable; v1 stored none, except that `id` is a `Date.now()` value; see below) |
| *(none)* | `source` | `'legacy-v1'` |
| *(none)* | `migrationId` | Journal id, for precise rollback |
| *(none)* | `sourceHash` | Deterministic fingerprint (§7), **unique index** |
| *(none)* | `reviewFlags` | `['rounded' \| 'emptyDescription' \| 'unknownCategory' \| 'implausibleDate' \| 'coercedAmount']` |

> **Original entry time:** v1 ids are `Date.now()` at creation, so a numeric id that is a plausible epoch-ms **can** be used as an approximate `createdAt` **[ASSUMPTION — only for ids that look like epoch milliseconds; to be confirmed against your profile output]**. Treat as best-effort and never as truth.

### 6.2 Budget mapping (D-10)

v1 has one global scalar. v2 has `budgets` with `scope`, `period`, and `amountMinor`. Recommended mapping: a single **default monthly budget** (`period = null` = "every month unless overridden") with the migrated amount, plus a clear notice "applies to all months". Alternative: apply only from the migration month onward. The choice is yours.

### 6.3 Amount → integer minor units (no float arithmetic)

`Math.round(amount * 100)` is **not safe** (`1.005 * 100 = 100.49999999999999`). Rule: take the **shortest round-trip decimal string** that JavaScript gives for the number (e.g. `String(1.005) → "1.005"`), parse sign/digits/fraction exactly, and round the fraction half-up **on the decimal digits**. Values rendered in exponent form (e.g. `1e21`) are out of range → quarantine (V-07). The rule is covered by table-driven tests in Phase 3 (including `0.1`, `0.2`, `1.005`, `2.675`, `1e-7`, `123456789.99`).

### 6.4 Category mapping

| v1 | v2 system category | Notes |
|---|---|---|
| Food | `cat_food` | Stable ids, so renaming a label never breaks data |
| Transport | `cat_transport` | |
| Shopping | `cat_shopping` | |
| Bills | `cat_bills` | |
| Entertainment | `cat_entertainment` | |
| Education | `cat_education` | |
| Health | `cat_health` | |
| Other | `cat_other` | |
| anything else | `cat_uncategorised` | Original text kept; optionally promoted to a custom category by the user |

---

## 7. Duplicate prevention

**Goal:** re-running the migration, or importing the same backup twice, must add nothing — while *genuinely repeated* expenses (two identical lunches on one day) must **not** be collapsed.

**Fingerprint.** From the **normalised** row:

```
base  = SHA-256( legacyId | date | amountMinor | categoryKey | trimmedDescription )   // hex
n     = zero-based occurrence index of identical `base` values, in source array order
sourceHash = base + "#" + n
```

- `transactions.sourceHash` carries a **unique index**; manually entered rows leave it unset **[ASSUMPTION — IndexedDB ignores records with no key for an index; to be proven with a `fake-indexeddb` test]**.
- Re-run → every `sourceHash` already exists → **0 rows added**.
- Two identical rows in the source get `#0` and `#1` → both migrate once.
- Same `Date.now()` id with *different content* → different `base` → both migrate.
- **Partial re-import** (user kept using v1): new rows have new `sourceHash`es and are added; old rows are skipped. Edits made in v2 to migrated rows are **not** overwritten, because matching is on `sourceHash`, not on content.
- A row edited in v1 after migration will be seen as a *new* row (its content, and therefore `base`, changed). The dry-run flags this as "possible duplicate of an existing migrated row" using a looser key (`date`+`amountMinor`) and lets the user decide.

For v2-native backups (not legacy), dedupe is by the record `id`.

---

## 8. Backup design

**Two copies are made before any other write (M1):**

1. **File** — the Appendix D format. Raw strings, not re-serialised, so restoring yields byte-identical values. Filename `spendwise-v1-backup-YYYY-MM-DD.json`.
2. **Internal** — `legacyBackups` row with the same raw strings and SHA-256, so even if the user ignores the download there is still a recoverable copy **inside the browser** (note: this does **not** survive "clear site data"; the file is the real backup).

**Restore paths:** (i) back into v1's `localStorage` via the Appendix C snippet (disaster recovery of the old app); (ii) into v2 via the Path B importer; (iii) manual inspection — it is plain JSON.

**Ongoing:** v2 ships a first-class **full-fidelity export** (v2 JSON) with a backup-age indicator, independent of migration (R-03).

---

## 9. Commit and journal

`migrations` table (one row per attempt):

| Field | Meaning |
|---|---|
| `id` | Migration id (UUID) |
| `kind` | `legacy-v1-localstorage` · `legacy-v1-file` · `legacy-v1-csv` |
| `startedAt` / `finishedAt` | Timestamps |
| `status` | `dry-run` → `committed` → `verified` · or `verification-failed` · `rolled-back` · `aborted` |
| `sourceSha256` | Hash of the raw source (ties to `legacyBackups`) |
| `counts` | `{ source, migrated, repaired, quarantined, skippedDuplicate }` |
| `totals` | Source vs. target total in minor units, overall and per month |
| `quarantine` | The rejected rows with reason codes (so nothing is lost) |
| `appVersion`, `schemaVersion` | For diagnosing future issues |

The journal row and all data rows are written in the **same transaction**, so a crash can never leave "data without a journal" or the reverse.

---

## 10. Verification and reconciliation (M6)

All must hold:

| Check | Pass condition |
|---|---|
| Row accounting | `migrated + repaired + quarantined + skippedDuplicate = source rows` |
| Per-month totals | `Σ amountMinor` in v2 for each `monthKey` equals the sum computed independently from the validated source (exact integers) |
| Per-category totals | Same, per category |
| Reverse spot-check | 100 random migrated rows (or all if fewer) map back to a source row with identical date, description, and category |
| Rounding report | Any row where `amountMinor / 100 ≠ legacy amount` appears in the flagged list |
| Budget | v2 default budget equals v1 `budget` (if valid) |
| Idempotency | Re-running the dry-run reports **0** rows to add |
| Source integrity | SHA-256 of the *current* legacy `localStorage` value still equals `sourceSha256` (v2 did not alter it) |

Failure of any check → `verification-failed`, clear message, rollback offered, raw backup untouched.

---

## 11. Rollback and recovery

| Situation | Action | Result |
|---|---|---|
| Error before M5 | Abort. Nothing but the backup row was written | v2 DB has no transactions; v1 data untouched |
| M5 throws | IndexedDB aborts the transaction automatically | No partial data; journal stays `dry-run`/`aborted` |
| M6 fails or user is unhappy | **"Undo this migration"**: in one transaction delete all rows with this `migrationId` (transactions, categories created by it, the budget), set journal `rolled-back` | v2 returns to its pre-migration state; **v1 data was never modified** |
| User already edited migrated rows | Undo warns: "N rows have been edited since migration; undoing will discard those edits" and offers an export first | No surprise data loss |
| v2 database corrupted or cleared | Restore from the v2 export, or re-run the migration from the internal copy or the backup file (idempotent) | Recoverable |
| User cleared browser data entirely | Restore from the downloaded file (Path B importer, or Appendix C into v1) | Recoverable **only if the file was kept**, which is why M1 requires acknowledgement |
| Need v1 again | v1 is unchanged and still works | Zero-risk fallback |

The pipeline **never** performs a destructive operation on legacy data, so rollback of v2 cannot affect v1.

---

## 12. Edge-case test matrix (synthetic fixtures, Phase 4)

| Fixture | Expectation |
|---|---|
| Empty storage / only `budget` | Clean "nothing to migrate" state; budget mapped |
| 1 row; 10,000 rows | Pass; 10,000 within the time budget (roadmap) |
| Amounts `0.1, 0.2, 1.005, 2.675, 10.555, 1e-7, 123456789.99, 1e21, "7", -5, 0, NaN` | Correct rounding or quarantine per §5/§6.3 |
| Dates `2026-02-30, 2026-13-01, "", null, "2026-1-5", 2026-12-01T00:00Z` | Quarantine (V-04) |
| Dates on month boundaries (`…-01`, `…-31`) in runs under `TZ=UTC-8`, `UTC+5:30`, `UTC` | Identical results in all |
| Unknown / mixed-case / padded categories | Per V-09 |
| Duplicate ids; identical rows ×3; same `Date.now()` id, different content | Per §7 |
| HTML, quotes, newlines, emoji, 5,000-character descriptions | Stored verbatim; rendered as text |
| `{bad`, `{"a":1}`, `[null]`, `[{"id":1}]`, `"string"` | Whole-source or per-row quarantine; no crash |
| Running the migration twice; running in two tabs at once | 0 new rows; second tab blocked by lock |
| Crash injected before commit | No partial data |
| Migrate → edit in v2 → re-run | Edits preserved |
| Migrate → undo | Table row counts equal pre-migration; source checksum unchanged |
| Storage quota exceeded during commit | Transaction aborts; user-visible, actionable message |

---

## 13. User experience of migration

Plain language, one screen per decision, no jargon:

1. **"We found your SpendWise data"** — N expenses, date range, budget. *(counts only until the user chooses to look)*
2. **"First, a safety copy"** — Download backup *(required acknowledgement)*.
3. **"Here's what will happen"** — dry-run summary; exceptions listed with one-line fixes; category mapping; budget note.
4. **"Move my data"** — single primary action.
5. **"Done — and nothing was deleted"** — reconciliation summary; **Undo** available; legacy data kept.

No telemetry. All processing is local.

---

## 14. Acceptance criteria (Phase 4 exit)

| # | Criterion | Measure |
|---|---|---|
| M-1 | Every source row accounted for | `migrated + repaired + quarantined + skippedDuplicate = source` on **all** fixtures |
| M-2 | Exact money reconciliation | 0 minor-unit difference per month and per category on all fixtures (excluding flagged-rounded rows, which are listed) |
| M-3 | Idempotent | Second run adds 0 rows on all fixtures |
| M-4 | Source never mutated | SHA-256 of legacy values identical before/after on all fixtures |
| M-5 | Rollback restores pre-state | Row counts and a DB checksum equal pre-migration state |
| M-6 | Atomicity | Injected failure leaves 0 partial rows (all tables) |
| M-7 | Timezone independence | Results identical under at least three `TZ` values |
| M-8 | Corrupt input safe | No unhandled exception on any malformed fixture; raw backup retained |
| M-9 | Performance | 10,000-row dry-run + commit completes within **5 s** on a mid-range laptop **[proposed threshold; to be measured]** |
| M-10 | Real-data rehearsal — **only if real v1 records exist (D-16)** | You run the profiler (Appendix A) and a dry-run on your real data; exceptions reviewed by you before first commit |

---

## 15. Appendix A — Read-only data profiler (run in v1's browser console)

Prints **counts only**. No descriptions or amounts are printed. Does not write anything. **Tested** against synthetic data in headless Chromium (output shape verified; source unchanged).

```js
(() => {
  const KNOWN = ['Food','Transport','Shopping','Bills','Entertainment','Education','Health','Other'];
  const raw = localStorage.getItem('expenses');
  const out = {
    origin: location.origin,
    localStorageKeys: Object.keys(localStorage).join(', '),
    expensesChars: raw ? raw.length : 0,
    budgetRaw: localStorage.getItem('budget'),
  };
  let arr;
  try { arr = JSON.parse(raw || '[]'); }
  catch (e) { out.PARSE_ERROR = String(e.message); console.table(out); return; }
  if (!Array.isArray(arr)) { out.NOT_AN_ARRAY = typeof arr; console.table(out); return; }
  const n = {
    rows: arr.length, badShape: 0, badDate: 0, nonNumberAmount: 0, nonPositiveAmount: 0,
    moreThan2Decimals: 0, missingDescription: 0, nonNumericId: 0, duplicateIds: 0,
    unknownCategory: 0, futureDated: 0, identicalContentGroups: 0,
  };
  const ids = new Map(), content = new Map(), perMonth = {};
  const today = new Date().toLocaleDateString('en-CA');
  let minDate = null, maxDate = null;
  for (const e of arr) {
    if (e === null || typeof e !== 'object') { n.badShape++; continue; }
    const okDate = typeof e.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.date) &&
      new Date(e.date + 'T00:00:00Z').toISOString().slice(0, 10) === e.date;
    if (!okDate) n.badDate++;
    else {
      if (!minDate || e.date < minDate) minDate = e.date;
      if (!maxDate || e.date > maxDate) maxDate = e.date;
      if (e.date > today) n.futureDated++;
      const m = e.date.slice(0, 7); perMonth[m] = (perMonth[m] || 0) + 1;
    }
    if (typeof e.amount !== 'number' || !Number.isFinite(e.amount)) n.nonNumberAmount++;
    else {
      if (e.amount <= 0) n.nonPositiveAmount++;
      if (Math.abs(e.amount * 100 - Math.round(e.amount * 100)) > 1e-6) n.moreThan2Decimals++;
    }
    if (typeof e.description !== 'string' || e.description.trim() === '') n.missingDescription++;
    if (typeof e.id !== 'number') n.nonNumericId++;
    ids.set(e.id, (ids.get(e.id) || 0) + 1);
    if (!KNOWN.includes(e.category)) n.unknownCategory++;
    const k = [e.date, e.amount, e.category, e.description].join('|');
    content.set(k, (content.get(k) || 0) + 1);
  }
  n.duplicateIds = [...ids.values()].filter(c => c > 1).length;
  n.identicalContentGroups = [...content.values()].filter(c => c > 1).length;
  out.dateRange = minDate ? `${minDate} → ${maxDate}` : 'n/a';
  console.table(out);
  console.table(n);
  console.table(perMonth);
  console.log('Counts only. No descriptions or amounts were printed.');
})();
```

## 16. Appendix B — Raw backup (run in v1's browser console)

Downloads a JSON file containing the two raw `localStorage` strings, verbatim. Read-only with respect to your data. **Tested:** the downloaded values were byte-identical to the originals.

```js
(() => {
  const snapshot = {
    format: 'spendwise-v1-raw-backup', formatVersion: 1,
    exportedAt: new Date().toISOString(), origin: location.origin,
    keys: { expenses: localStorage.getItem('expenses'), budget: localStorage.getItem('budget') },
  };
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `spendwise-v1-backup-${new Date().toLocaleDateString('en-CA')}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
})();
```

> **Keep this file somewhere that is not the browser** (cloud drive, USB, email to yourself). It contains your personal financial records.

## 17. Appendix C — Guarded restore into v1 (disaster recovery only)

Run only if v1's data has been lost and you need the old app back. It asks before overwriting anything. **Tested:** backup → clear → restore returned byte-identical values (including quotes and HTML characters).

```js
(async () => {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = 'application/json';
  input.onchange = async () => {
    const file = input.files[0]; if (!file) return;
    let snap;
    try { snap = JSON.parse(await file.text()); } catch { return alert('Not a valid JSON file.'); }
    if (snap.format !== 'spendwise-v1-raw-backup' || !snap.keys) return alert('Not a SpendWise v1 backup.');
    const exists = ['expenses', 'budget'].some(k => localStorage.getItem(k) !== null);
    if (exists && !confirm('This browser already has SpendWise data. Overwrite it with the backup?')) return;
    for (const k of ['expenses', 'budget']) {
      if (snap.keys[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, snap.keys[k]);
    }
    alert('Restored. Reload the page.');
  };
  input.click();
})();
```

## 18. Appendix D — Backup file format

```jsonc
{
  "format": "spendwise-v1-raw-backup",
  "formatVersion": 1,
  "exportedAt": "2026-12-18T04:39:00.000Z",
  "origin": "https://example.invalid",      // where v1's storage lived
  "keys": {
    "expenses": "[{\"id\":…}]",             // RAW string exactly as stored, or null
    "budget": "5000"                         // RAW string, or null
  }
}
```

v2's own export (a later phase) will use a **different** `format` value (`spendwise-2-export`) with a schema version and a checksum.

---

## 19. Open decisions for this workstream

| ID | Decision | Status |
|---|---|---|
| D-01 | How v1 is hosted/opened (matters only for Path A) | Open, non-blocking |
| D-16 | Do real v1 records exist? | Open, non-blocking |
| D-06 | Currency | **Decided:** INR default, extensible (ADR-004) |
| D-10 | Budget mapping (default for all months vs from migration month) | Open, Phase 4 |
| D-11 | Legacy-data retention | Open, Phase 4 |
