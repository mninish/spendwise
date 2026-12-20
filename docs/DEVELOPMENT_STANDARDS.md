# SpendWise 2.0 — Development Standards

**Date:** 2026-12-20 · **Status:** Proposed with Phase 2A. Short on purpose: these are the rules that prevent the problems found in the v1 audit. Anything not here is a judgment call.

## 1. Git workflow (you run all Git commands)

| Rule | Detail |
|---|---|
| Branches | `main` = original, untouched. `develop` = integration. Work on short branches from `develop`, one per stage, e.g. `feat/v2-scaffold-2b`. Merge into `develop` when the stage's acceptance criteria pass. |
| Commits | Small, one purpose each. Format: `type(scope): summary`, types `feat`, `fix`, `docs`, `test`, `chore`, `refactor`. Example: `chore(v2): scaffold Vite react-ts template`. |
| Never commit | `node_modules/`, build output, `.env*`, and **any backup or export file containing real financial records** (see `.gitignore` proposal). |
| Never edit | `personal-finance-tracker/**`. |
| Tags | `v1-final` exists. Tag each finished phase (e.g. `phase-2-done`) if you want restore points. |
| Me | I do not commit or push. I may suggest commit messages. |

## 2. Naming

| Thing | Convention | Example |
|---|---|---|
| React component file | `PascalCase.tsx` | `LedgerRow.tsx` |
| Hook | `useCamelCase.ts` | `useMonthSummary.ts` |
| Other source files | `kebab-case.ts` | `calendar-date.ts` |
| Tests | Next to the file, `*.test.ts(x)` | `money.test.ts` |
| Types / interfaces | `PascalCase`, no `I` prefix | `Transaction` |
| Zod schemas | `camelCase` + `Schema` | `transactionSchema` |
| Constants | `UPPER_SNAKE_CASE` | `MAX_AMOUNT_MINOR` |
| Dexie tables | plural `camelCase` | `transactions` |
| Money fields | suffix `Minor` | `amountMinor` |
| Date fields | type `CalendarDate`; name `date`, `monthKey` | `2026-12-20`, `2026-12` |
| Branded id values | `cat_food`-style stable ids for system categories | |

## 3. Folders and boundaries

Structure: `PHASE_2A_BASELINE_REPORT.md` §5. Create folders only when the first file needs them.

1. `domain/` — pure TypeScript. No React, no Dexie, no `Date.now()`, no `new Date(string)`.
2. `data/` — may import `domain/` only.
3. `features/` and `ui/` — do not reach into each other's internal files; import from a folder's `index.ts` only.

## 4. TypeScript

- `strict` on (**[V]** confirmed in 2B–2C: on by default in TypeScript 7.0.2 and now set explicitly in both tsconfig files). No `any` without a comment saying why. Prefer `unknown` plus a Zod parse at boundaries.
- Formatting is Prettier (`.prettierrc.json`). Run `npm run format` before committing and `npm run format:check` to verify. Oxlint does not check formatting. Use the `@/` alias for imports across folders (see `APPLICATION_ARCHITECTURE.md`).
- Validate **data entering the app** (forms, imports, migration) with Zod. Do not re-validate data the app wrote itself on every read.
- Return explicit results for expected failures (e.g. `{ ok: false, error }`) instead of throwing for validation problems.

## 5. Money, dates, currency (the correctness rules)

1. Money is `amountMinor`: an integer. Never use `number` arithmetic on decimal rupees.
2. Parse user text as a **decimal string** (`"123.45"`), never `Number(text)`. Reject more than the currency's decimals. Enforce a maximum (proposal: ₹100 crore).
3. Format only through the shared formatter built on `Intl.NumberFormat`; never string-concatenate `₹`.
4. Amounts are positive. `kind` (`income` / `expense`) carries the sign meaning.
5. Dates are `YYYY-MM-DD` strings. Month key is `YYYY-MM`. Never `new Date('YYYY-MM-DD')`; all date maths goes through the date module.
6. Anything that needs "now" takes a clock parameter. Tests pass a fixed clock.
7. Every financial function has tests that include: month boundaries (1st and last day), leap day, midnight (00:30 and 23:30), and at least three timezones (`UTC`, `Asia/Kolkata`, `America/Los_Angeles`).

## 6. State and data access

- Records come from Dexie live queries. Zustand holds transient UI state only (ADR-006).
- Components never call Dexie directly; they use repository functions or hooks in `data/`.
- All writes to multiple tables use one Dexie transaction.
- Soft-delete (with undo) for user deletions; hard delete only inside explicit "clear data" and rollback flows.

## 7. Security and privacy

- Never `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or inline event strings. Render user text as text.
- No third-party requests at runtime: self-host fonts and libraries; no analytics; no CDN scripts.
- Treat every import file as hostile: size limit, Zod validation, no formula execution.
- CSV export neutralizes cells starting with `=`, `+`, `-`, `@` (Phase 1 SEC-05).
- Do not log financial records to the console in committed code.
- Backups contain personal data: never inside the repository, never in screenshots shared publicly.

## 8. Accessibility (every UI change)

- Every form control has a programmatic label (`<label htmlFor>` or equivalent). No placeholder-only fields.
- Everything usable by keyboard; visible focus indicator that is never removed.
- Text contrast ≥ 4.5:1 (3:1 for large text and UI borders). Check new colour pairs against the Phase 1 contrast table. Meaning is never colour-only.
- Icon-only buttons have an accessible name. Dynamic results (saved, deleted, error) are announced through a live region, not `alert()`.
- Charts have a text or table alternative.
- Respect `prefers-reduced-motion`. Motion only for state changes (row added/removed, panel open, value change); nothing decorative.
- An automated accessibility scan (axe, Phase 2D) runs on every main screen; zero serious/critical findings is the bar.

## 9. UI and design rules (from the brief)

Editorial hierarchy and whitespace; hairline rules instead of stacks of cards; no gradients, glass effects, or decorative animation; Instrument Serif for large headings only, never for amounts (it has no ₹ glyph **[V-P1]**); amounts in IBM Plex Mono, UI in Manrope; load the latin-ext font subsets so ₹ renders.

## 10. Testing (proportionate)

| Area | Required |
|---|---|
| Money / date / currency functions | Thorough table-driven tests (the cases listed in Phase 3) |
| Budget and income/net calculations | Tests for each formula, including zero income, zero budget, negative net |
| Validation and migration | Fixture-based tests: good rows, each bad-row type, duplicates, re-run, rollback |
| Security-relevant code | Tests that hostile text (`<img onerror>`, `=cmd`, huge input) stays inert |
| Insights | For each rule: one test where it fires, one where it must not |
| UI | A few Playwright journeys (add, edit, delete+undo, set budget, export, import/migrate) plus an axe scan per screen |
| Not required | Snapshot tests of every component; numeric coverage targets; multi-browser runs before the hardening phase |

Test data is always **synthetic**. Real records never enter tests, fixtures, or screenshots.

## 11. Documentation

- `docs/` holds the project documents. Update the affected document **in the same stage** as the change.
- Decisions that change direction get a new entry in `ARCHITECTURE_DECISION_RECORD.md`.
- Each phase ends with a short report: what was done, what was verified and how, what is open.
- Comments explain *why*, not *what*. Public functions in `domain/` get a one-line doc comment with the rule they implement.
- Keep `README.md` current: what v2 is, how to run it on Windows, how to back up data.

## 12. Dependencies

- Only what the current stage's plan lists (`DEPENDENCY_INSTALLATION_PLAN.md`). A new package needs a stated reason and your approval.
- Commit `package-lock.json`; install with `npm ci` for reproducibility once the lockfile exists.
- Run `npm audit` at the end of each phase and record the result.
- Prefer built-in browser APIs (`Intl`, `crypto.subtle`, `structuredClone`) before adding a package.

## 13. Windows notes

- Use PowerShell commands as written in the plans. If PowerShell reports that running scripts is disabled when you run `npm`, either use `npm.cmd` or allow scripts for your user once: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` **[ASSUMPTION — well-known behavior, not verified here]**.
- Line endings: `v2/` uses LF (`.gitattributes`); configure VS Code with `"files.eol": "\n"` for the workspace. Leave `personal-finance-tracker/` alone.
- Keep the repository path short and outside OneDrive-synced folders if possible (long paths and file locking can break `node_modules`) **[ASSUMPTION]**.
- Backups go in a folder outside the repository.

## 14. Stage checklist (use before saying a stage is done)

- [ ] Acceptance criteria for the stage met, with the evidence recorded
- [ ] `git diff --exit-code v1-final -- personal-finance-tracker` returns 0
- [ ] Build and lint pass; tests pass
- [ ] No new dependency beyond the stage plan
- [ ] Accessibility checks (if UI changed)
- [ ] Docs updated; open decisions listed
- [ ] No real data or backup files in the repository
