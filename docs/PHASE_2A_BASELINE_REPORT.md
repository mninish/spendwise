# SpendWise 2.0 — Phase 2A Baseline Report

**Date:** 2026-12-20 · **Phase:** 2A — Repository baseline and architecture finalization · **Status:** Complete, awaiting your approval. Nothing was scaffolded, installed, committed, or pushed.

## 0. Evidence tags used from now on

| Tag | Meaning |
|---|---|
| **[USER]** | A fact you told me. I have **not** accessed your laptop, repository, or terminal and cannot confirm it myself. |
| **[V]** | Verified by me in my own cloud sandbox this phase (registry data, downloaded template files, computed hashes). |
| **[V-P1]** | Verified by me in Phase 1 (see the Phase 1 evidence tags). Still valid unless this report says otherwise. |
| **[REC]** | My recommendation. Not a fact. |
| **[ASSUMPTION]** | Reasoned, not verified. |

---

## 1. Baseline facts

| Item | Value | Status |
|---|---|---|
| OS / editor | Windows / Visual Studio Code | [USER] |
| Node.js / npm / Git | v26.14.0 / v11.21.3 / v2.56.1.windows.2 | [USER] |
| Repository | `https://github.com/mninish/spendwise` | [USER] |
| Active branch / original branch | `develop` / `main` | [USER] |
| Preservation tag / baseline commit | `v1-final` / `8a4b09b` | [USER] |
| v1 vs audited copy | All three files match after normalizing line endings | [USER] |
| v1 location in repo | `personal-finance-tracker/Personal-Expenses-Tracker/{index.html, script.js, style.css}` | [USER] |
| Phase 1 docs | Seven files already in `docs/` | [USER] |
| v1 hosting method | Unconfirmed | open, non-blocking |
| Presence of real financial records | Unconfirmed | open, non-blocking |

**What this changes from Phase 1:** the Git baseline (R-28) and Node version (R-31) risks are resolved. Node 26 satisfies the Node ranges I recorded for the Phase 1 stack (Vite `^20.19 || >=22.12`, Vitest `^22.12 || ^24 || >=26`, `react-router` `>=22.22`, `vite-plugin-pwa` `>=20.19`, Playwright `>=20`) **[V-P1]** by reading each range. I did **not** check every other package against Node 26; that happens during installation, where npm prints an `EBADENGINE` warning for any mismatch.

## 2. What I verified this phase

| Finding | Evidence |
|---|---|
| **The official Vite template changed.** `create-vite@9.4.1`, template `react-ts`, uses `typescript ~7.0.2` and **`oxlint ^1.97.0`** for linting (not ESLint). Its dependencies are `react ^19.3.1`, `react-dom ^19.3.1`; dev dependencies `@types/node ^26.6.12`, `@types/react ^19.3.3`, `@types/react-dom ^19.3.0`, `@vitejs/plugin-react ^6.3.1`, `oxlint ^1.97.0`, `typescript ~7.0.2`, `vite ^8.4.3`. Scripts: `dev`, `build` (`tsc -b && vite build`), `lint` (`oxlint`), `preview`. | [V] downloaded the package tarball and read the template's `package.json` |
| **This supersedes my Phase 1 TypeScript pin.** The Phase 1 conflict was `typescript-eslint` versus TypeScript 7. The template avoids it by not using ESLint. Following the template (TypeScript 7 + oxlint) removes dependencies and is simpler. A 2B/2D spike confirms it. Fallback remains `typescript ~6.0.3` + ESLint. | [V] + [REC] |
| The template contains these files: `README.md`, `_gitignore`, `_oxlintrc.json`, `index.html`, `package.json`, `public/`, `src/`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`. I could not read their contents or `src/`. | [V] file listing only |
| Reference hashes of the v1 files **as I audited them** (they are LF-only, no BOM, so raw and LF-normalized hashes are identical): see §6. | [V] computed from the Phase 1 upload |

### Blocked step (please read)

I tried to run one further command: re-run my Node 26 engine-compatibility script for ~37 candidate packages and read the template's `tsconfig`/oxlint files and its `--help` output. An automated safety check refused it. I did not retry or work around it. **Consequence:** the full per-package Node 26 check and the template's config contents are **not** verified. Both are covered by the 2B/2C verification steps, so nothing is blocked. If you want me to run it, ask again in a message that names it, for example: *"run the Node 26 engine check on the candidate packages and read the create-vite template config files in the scratch folder."*

---

## 3. Reconciliation: inconsistencies between Phase 1 and the approved direction

| # | Phase 1 said | Approved / now known | Resolution | Updated in |
|---|---|---|---|---|
| 1 | v2 in `spendwise-2/` | v2 goes in `v2/` | Use `v2/` everywhere | Architecture, Roadmap, Context |
| 2 | v1 at repo root (`Personal-Expenses-Tracker/`) | Under `personal-finance-tracker/Personal-Expenses-Tracker/` | Update all paths and the manifest commands | Audit, Context, Roadmap |
| 3 | Income was "Later" (D-07) | Income is in the core workspace | Add an income/expense `kind`, income categories, net metrics | Architecture, Feature Inventory, Migration, Roadmap |
| 4 | "Install dependencies" as one approval | Incremental installs | Stage-by-stage plan | Dependency plan, Roadmap |
| 5 | TS pinned `~6.0.3` for `typescript-eslint` | Template ships TS 7 + oxlint | Follow the template provisionally; spike confirms | ADR-003, Risk R-04 |
| 6 | Same-origin read (Path A) preferred | Backup-file path prioritized | Path B primary, Path A optional | Migration |
| 7 | Phase 2 = one big spike (install, PWA, fonts, offline, 3 browsers) | Phase 2 = stages 2A–2E | Re-scope; PWA, fonts, multi-browser moved to later phases | Roadmap |
| 8 | Phase names 6–9 (parity / intelligent / hardening / release) | New names (core workspace, intelligent and adaptive, QA and hardening, deployment and release) | Renamed; parity gate kept inside Phase 6 | Roadmap |
| 9 | D-01 and "real-data rehearsal" treated as gating | Hosting and real data unconfirmed, non-blocking | Rehearsal becomes conditional ("if records exist") | Migration, Roadmap, Risk register |
| 10 | Git state and Node unverified | Now [USER]-confirmed | Marked resolved | Audit, Risk register |
| 11 | ≥95% coverage gate; 3-browser E2E; 12 insight rules; layered lint rules | Proportionate to a student project | Targeted tests, Chromium-first, smaller starter rule set, 3 simple boundary rules | Architecture, Standards, Roadmap |
| 12 | Currency: "INR only vs multi" | INR default, extensible model | Currency code on every record plus a small registry | Architecture, ADR-004 |
| 13 | Adaptive layout was automatic | Manual user overrides required | Auto / manual layout setting | Architecture, ADR-011 |
| 14 | Light theme: "decide at Phase 5" | Dark-first; accessible light theme "later" | Light theme scheduled after Phase 6; not in 2.x scope until then | Architecture, Roadmap |
| 15 | Handoff D-08 open | You run commands locally on Windows | Default: I write files and commands, you run and report back | ADR-015 |

## 4. Where each approved amendment is incorporated

| # | Amendment | Incorporated in |
|---|---|---|
| 1 | Incremental dependencies | DEPENDENCY_INSTALLATION_PLAN; ADR-002 |
| 2 | Stable versions verified by a real spike | Dependency plan §2; 2B–2E acceptance criteria |
| 3 | Income tracking in core | ADR-007; Architecture §5–7; Feature Inventory |
| 4 | Integer minor units | ADR-004; Standards §5 |
| 5 | Dexie as source of truth | ADR-006 |
| 6 | Zustand only for transient UI state | ADR-006; Standards §6 |
| 7 | Backup-file migration first | ADR-008; Migration §3 |
| 8 | Preserve legacy records and sources | ADR-001, ADR-008; manifest in §6 below |
| 9 | INR default, extensible currencies | ADR-004 |
| 10 | Adaptive layout with manual overrides | ADR-011 |
| 11 | Prioritize correctness, security, accessibility, migration tests | Standards §10; ADR-013 |
| 12 | No mandatory paid APIs, auth, or cloud | ADR-012 |

---

## 5. Final `v2/` structure (created gradually, not all at once)

Phase 2B creates only what the Vite template generates. Folders below are added **when the first file needs them**.

```
spendwise/
├── .gitignore                 (proposal §7)
├── .gitattributes             (proposal §7, scoped to v2/)
├── README.md                  (existing)
├── docs/                      (existing + this phase's documents + V1_SHA256_MANIFEST.txt)
├── personal-finance-tracker/  (v1 — never edited)
└── v2/
    ├── index.html  package.json  package-lock.json  vite.config.ts  tsconfig*.json
    ├── public/
    ├── e2e/                   (Playwright, Phase 2D)
    └── src/
        ├── main.tsx
        ├── app/               shell, routes, providers
        ├── domain/            pure logic: money, dates, ledger, budgets, analytics, insights
        ├── data/              Dexie, repositories, migration, backup
        ├── features/          ledger, overview, budgets, insights, settings, migration
        ├── ui/                AUREUS tokens, primitives, charts
        ├── state/             Zustand (transient UI only)
        ├── lib/               clock, ids, csv
        └── test/              fixtures and helpers
```

This is a simplification of Phase 1: `design-system/` became `ui/`; sub-folders for typography and motion are dropped until needed; `lib/` and `test/` stay small.

---

## 6. Preservation manifest for the original source (Windows PowerShell)

I have **not executed** these commands. They are provided for you to run in PowerShell from the repository root. Run them **before** Phase 2B and again at the end of each phase.

### 6.1 Check the baseline with Git (simplest, independent of line endings)

```powershell
Set-Location C:\path\to\spendwise            # replace with your repository path
git status --short --branch                  # expect: ## develop...  and no changes under personal-finance-tracker
git rev-parse --short HEAD
git rev-parse --short "v1-final^{commit}"    # should print 8a4b09b if the tag points at the baseline commit
git diff --exit-code v1-final -- personal-finance-tracker
"exit code: $LASTEXITCODE"                   # 0 means the v1 folder is identical to the tag
```

### 6.2 Write a SHA-256 manifest file

The manifest records **two** hashes per file, because Windows may check files out with CRLF line endings: the hash after normalizing CRLF to LF, and the raw hash of your working copy.

```powershell
$src  = "personal-finance-tracker\Personal-Expenses-Tracker"
$root = (Resolve-Path -LiteralPath $src).Path

function Get-Sha256Hex([byte[]]$Bytes) {
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try   { -join ($sha.ComputeHash($Bytes) | ForEach-Object { $_.ToString('x2') }) }
    finally { $sha.Dispose() }
}

$lines = Get-ChildItem -LiteralPath $root -File -Recurse | Sort-Object FullName | ForEach-Object {
    $bytes = [System.IO.File]::ReadAllBytes($_.FullName)
    $text  = [System.Text.Encoding]::UTF8.GetString($bytes)
    $lf    = [System.Text.Encoding]::UTF8.GetBytes(($text -replace "`r`n", "`n"))
    $rel   = $_.FullName.Substring($root.Length + 1) -replace '\\', '/'
    "{0}  {1}  {2}  {3}" -f (Get-Sha256Hex $lf), (Get-Sha256Hex $bytes), $bytes.Length, $rel
}

"# columns: sha256(LF-normalized)  sha256(raw)  bytes  path" | Set-Content -Encoding ascii docs\V1_SHA256_MANIFEST.txt
$lines | Add-Content -Encoding ascii docs\V1_SHA256_MANIFEST.txt
$lines
```

### 6.3 Re-check later

Re-run §6.2 but write to a temporary file, then compare:

```powershell
# after re-running the block above with $lines recomputed:
Compare-Object (Get-Content docs\V1_SHA256_MANIFEST.txt | Select-Object -Skip 1) $lines
# no output = identical
```

### 6.4 Reference values from the copy I audited

Computed by me **[V]**. The first column of your manifest (LF-normalized hash) should equal these. If it does not, send me the manifest so we can find out why.

| File | Bytes (audited copy) | SHA-256 (LF-normalized = raw in my copy) |
|---|---|---|
| `index.html` | 15,956 | `030a811f5e30fa55635fd556329f60bc8ec1ec4b971006773300d022dcd9b82d` |
| `script.js` | 20,201 | `b9adaa5bf70a919caf342ce51edcf97403b66e107a5ea71e69208f59014ee849` |
| `style.css` | 9,633 | `4846fdc4030bc7db6b3fd53653fb7392b3727899826f4965a1ae47d04525ecba` |

Your raw byte counts may be larger if your checkout uses CRLF (one extra byte per line); that is expected and why two hashes are recorded.

---

## 7. Root `.gitignore` and `.gitattributes` proposal

**`.gitignore`** (new file at the repository root; adding it does not alter v1 files):

```gitignore
# --- dependencies and build output ---
node_modules/
dist/
dist-ssr/
coverage/
.vite/
*.tsbuildinfo

# --- test output ---
playwright-report/
test-results/
blob-report/
playwright/.cache/

# --- environment and secrets ---
.env
.env.*
!.env.example

# --- logs ---
*.log
npm-debug.log*

# --- OS and editor noise ---
.DS_Store
Thumbs.db
Desktop.ini
.idea/
.vscode/*
!.vscode/extensions.json
!.vscode/settings.json

# --- PERSONAL FINANCIAL DATA: never commit ---
spendwise-v1-backup-*.json
spendwise-2-export-*.json
*.spendwise-backup.json
private/
```

Notes:
- **Do not ignore `package-lock.json`.** It is the record of the verified versions.
- The last block matters: the backup files from the migration snippets contain real expenses. If the repository is public (unconfirmed) a committed backup would publish them. Keep backups outside the repository folder as well.
- The template provides its own `_gitignore` (becomes `v2/.gitignore`); both can coexist.

**`.gitattributes`** (optional, recommended). Scoped to `v2/` **on purpose**, so Git never re-normalizes the v1 files:

```gitattributes
v2/** text=auto eol=lf
```

Do **not** use a global `* text=auto eol=lf` rule: on some setups it makes Git report v1 files as modified, which would break the preservation guarantee. **[ASSUMPTION]** about that effect; the scoped rule avoids the question.

---

## 8. Decisions

### 8.1 Blocking for Phase 2B (need your answer before I start 2B)

| ID | Decision | Recommendation |
|---|---|---|
| B-1 | Approve this Phase 2A document set and the scope of Phase 2B | — |
| B-2 | Approve the `.gitignore` and `.gitattributes` proposals (you add and commit them) | Approve as written |
| B-3 | Confirm handoff mode (ADR-015): I write files and PowerShell commands, you run them and paste results | Confirm |
| B-4 | Confirm the toolchain baseline = Vite template as generated (TypeScript 7 + oxlint), with TypeScript `~6.0.3` + ESLint as the fallback if the spike fails | Confirm |
| B-5 | Confirm you will run the preservation checks in §6 and report the output | Confirm |

### 8.2 Non-blocking (can be settled later; foundation work continues)

| ID | Decision | Needed by |
|---|---|---|
| D-01 | How v1 is hosted/opened today | Phase 4 (migration UI), optional path only |
| D-09 | Free host choice | Phase 9 |
| D-10 | Mapping of v1's single budget (default for all months vs from migration month) | Phase 4 |
| D-11 | Legacy data retention | Phase 4 |
| D-04 | Categorical chart scheme beyond the 7 brand colours | Phase 5 |
| D-14 | Income model details: seed income categories, whether refunds are negative expenses or income, recurring salary | Phase 3 |
| D-15 | When the accessible light theme is built (recommended: right after Phase 6) | After Phase 6 |
| D-16 | Whether real v1 records exist and need migrating (affects only the rehearsal step) | Phase 4 |
| D-17 | Router choice (`react-router` or `@tanstack/react-router`), and whether `date-fns` is needed at all | Phase 5 / Phase 3 |
| D-18 | Whether oxlint can enforce the 3 boundary rules; otherwise a small script test | Phase 2D |

---

## 9. Phase 2B acceptance criteria

Summarized here; the full plan and commands are in `PHASE_2B_EXECUTION_PLAN.md`.

1. v1 folder identical to `v1-final` (`git diff --exit-code` returns 0) before and after.
2. `docs/V1_SHA256_MANIFEST.txt` exists and its LF-normalized hashes equal §6.4.
3. `v2/` contains the unmodified Vite `react-ts` template and nothing else added by hand.
4. `npm install` succeeds; any `EBADENGINE` or peer warnings are recorded.
5. `npm run build` and `npm run lint` exit 0; `npm run dev` serves the template page.
6. `git status` shows no `node_modules`, `dist`, or backup files.
7. `npm ls --depth=0` lists only the template's packages.
8. `npm audit` output recorded.
9. Nothing outside `v2/`, `docs/`, `.gitignore`, `.gitattributes` changed.

## 10. Deliverables of Phase 2A

New: `PHASE_2A_BASELINE_REPORT.md` (this file), `ARCHITECTURE_DECISION_RECORD.md`, `DEVELOPMENT_STANDARDS.md`, `DEPENDENCY_INSTALLATION_PLAN.md`, `PHASE_2B_EXECUTION_PLAN.md`.
Revised (complete files): all seven Phase 1 documents, each with a change log at the top.
