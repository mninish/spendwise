# SpendWise 2.0 — Phase 2B Execution Plan: React, TypeScript and Vite Scaffold

**Date:** 2026-12-20 · **Status:** Plan only; **do not start until you approve Phase 2A.** I cannot run these commands on your laptop. You run them in PowerShell inside VS Code and paste the results back. Commands are **not executed by me**, and the exact prompts of the scaffolding tool are **not verified** (I could not run its help output; see the baseline report).

## 1. Goal

Create `v2/` from the official Vite `react-ts` template, **unchanged**, and prove: it installs, builds, lints, and runs on your Windows/Node 26 setup, and v1 is still byte-for-byte what it was. No other dependencies, no cleanup, no features.

## 2. Out of scope

Tailwind, Prettier, tests, folder skeleton (Stage 2C/2D); removing demo content (2C); fonts, routing, Dexie, any feature.

## 3. Preconditions

| # | Check | Expected |
|---|---|---|
| P-1 | Phase 2A approved; blocking items B-1…B-5 answered | — |
| P-2 | `node -v`, `npm -v`, `git --version` | v26.14.0 / 11.21.3 / 2.56.1 (as you reported) |
| P-3 | `git branch --show-current` | `develop` |
| P-4 | `git status --short` | empty (clean) |
| P-5 | New docs copied into `docs/`; `.gitignore` (and optional `.gitattributes`) added | files present |

## 4. Steps (PowerShell, from the repository root unless stated)

### Step 1 — Baseline checks and manifest

Run the commands in `PHASE_2A_BASELINE_REPORT.md` §6.1 and §6.2. Compare the first hash column with §6.4.

### Step 2 — Commit the planning files (you decide; recommended)

```powershell
git add docs .gitignore .gitattributes
git status --short                       # review: only docs, .gitignore, .gitattributes
git commit -m "docs: phase 2A baseline, standards and plans"
git switch -c feat/v2-scaffold-2b
```

### Step 3 — Scaffold the template

```powershell
npm create vite@latest v2 -- --template react-ts
```

Expected prompts **[ASSUMPTION — newer `create-vite` versions may ask extra questions]**: if it asks whether to install and start now, answer **No** (we install explicitly in Step 4). If it offers experimental or alternative bundler options, choose the **default/stable** option. Write down every prompt and the answer you gave.

### Step 4 — Install, build, lint, run

```powershell
Set-Location v2
npm install
npm ls --depth=0
npm run build
npm run lint
npm audit
npm run dev
```

`npm run dev` prints a local address (Vite's default is `http://localhost:5173/` **[ASSUMPTION]**). Open it, confirm the template page appears, then stop the server with `Ctrl+C`.

### Step 5 — Repository checks

```powershell
Set-Location ..
git status --short                                   # expect: only v2/ (untracked)
git diff --exit-code v1-final -- personal-finance-tracker
"v1 diff exit code: $LASTEXITCODE"                   # expect 0
git check-ignore -v v2/node_modules v2/dist          # both should be reported as ignored
Get-ChildItem v2 -Force | Select-Object Name         # list top level
Get-ChildItem v2\src -Recurse | Select-Object FullName
Get-Content v2\package.json
Get-Content v2\package-lock.json -TotalCount 15      # confirms lockfile exists
```

Re-run the manifest from §6.2 into a temporary comparison and confirm no differences (§6.3).

### Step 6 — Stop and report (do not commit yet)

Paste back, as plain text: the outputs of `node -v`, Step 3 prompts and answers, `npm install` output (especially any warnings: `EBADENGINE`, peer, deprecations), `npm ls --depth=0`, build and lint results, `npm audit`, the Step 5 outputs, and anything that failed or looked odd. I will review and, if it all passes, give you the commit commands for 2B.

## 5. Acceptance criteria

| ID | Criterion | Evidence required |
|---|---|---|
| A-1 | v1 identical to the tag | `git diff --exit-code v1-final -- personal-finance-tracker` exit code 0, before and after |
| A-2 | Manifest recorded and consistent | `docs/V1_SHA256_MANIFEST.txt` exists; LF-normalized hashes equal the reference table; re-check shows no differences |
| A-3 | Scaffold is the unmodified template | You made no edits inside `v2/` except what `npm` generated |
| A-4 | Clean install | `npm install` exits 0; every warning recorded (none, or listed) |
| A-5 | Only template packages | `npm ls --depth=0` equals the nine template packages named in the dependency plan, nothing more |
| A-6 | Build passes | `npm run build` exits 0 |
| A-7 | Lint passes | `npm run lint` exits 0 |
| A-8 | App runs | Dev server shows the template page in a browser |
| A-9 | Ignore rules work | `node_modules` and `dist` are reported ignored; `git status` shows no build/dependency files |
| A-10 | Lockfile exists | `v2/package-lock.json` present |
| A-11 | Audit recorded | `npm audit` summary captured; any high/critical items listed with decision |
| A-12 | No collateral changes | Outside `v2/`, only `docs/`, `.gitignore`, `.gitattributes` differ from `develop` |
| A-13 | Template facts captured | `package.json`, `tsconfig*.json`, oxlint config, and `src/` file list pasted, so 2C can be written against reality |

## 6. Risks and how they show up

| Risk | Symptom | Response |
|---|---|---|
| Template is newer than my notes (prompts, files) | Different questions or files | Paste them; plan adjusts, nothing breaks |
| Package needs a Node range excluding 26 | `EBADENGINE` warning | Record; decide fallback per dependency plan §1.4 |
| TypeScript 7 / tooling friction | Build or lint error | Report; trigger the fallback (`typescript ~6.0.3` + ESLint) as a **separate**, documented step |
| PowerShell blocks `npm` scripts | "running scripts is disabled" | Use `npm.cmd`, or `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` **[ASSUMPTION]** |
| Repository in a synced folder | Random file-lock/permission errors | Move the repository to a local, non-synced path |
| Accidentally editing v1 | Non-zero exit from the diff check | `git restore personal-finance-tracker` (the tag is the source of truth) |

## 7. Rollback

Nothing outside `v2/` is changed by the scaffold, so rollback is deleting it. **Check the path first.**

```powershell
Set-Location C:\path\to\spendwise
git status --short                              # confirm you are in the right repository
Remove-Item -Recurse -Force .\v2                # deletes only the scaffold
git switch develop                              # if you want to abandon the branch too
git branch -D feat/v2-scaffold-2b
```

v1 and the tag are unaffected.

## 8. What I deliver after your report

If everything passes: a short 2B report and commit message suggestion; then the Stage 2C plan written against the real template files you pasted (Tailwind, Prettier, alias, strict TypeScript, placeholder cleanup). I will not proceed to 2C without your approval.
