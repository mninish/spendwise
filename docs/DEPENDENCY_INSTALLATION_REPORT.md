# SpendWise 2.0 — Dependency Installation Report (through Phase 2C)

**Date:** 2026-12-20 · **Status:** Phase 2C deliverable. Records what is **actually installed**, taken from `npm ls --depth=0` output you pasted, and how it got there. Tags: **[V]** verified by a command you ran and pasted · **[V-R]** verified from the registry (by me, and re-run by you in the 2C preflight) · **[V-S]** my sandbox only · **[REC]** recommendation. Plan: `DEPENDENCY_INSTALLATION_PLAN.md`.

Environment: Node v26.14.0, npm 11.21.3, Windows PowerShell, repository at `C:\dev\spendwise` (outside OneDrive) **[V]**.

---

## 1. Installed top-level packages **[V]**

| Package | Installed | `package.json` spec | Kind | Added in |
|---|---|---|---|---|
| `react` | 19.3.1 | `^19.3.1` | dependency | 2B (template) |
| `react-dom` | 19.3.1 | `^19.3.1` | dependency | 2B (template) |
| `@types/node` | 26.6.12 | `^26.6.12` | dev | 2B (template) |
| `@types/react` | 19.3.4 | `^19.3.3` | dev | 2B (template) |
| `@types/react-dom` | 19.3.0 | `^19.3.0` | dev | 2B (template) |
| `@vitejs/plugin-react` | 6.3.1 | `^6.3.1` | dev | 2B (template) |
| `oxlint` | 1.98.0 | `^1.97.0` | dev | 2B (template) |
| `typescript` | 7.0.2 | `~7.0.2` | dev | 2B (template) |
| `vite` | 8.4.4 | `^8.4.3` | dev | 2B (template) |
| `tailwindcss` | 4.3.5 | `4.3.5` (exact) | dev | 2C / C1 |
| `@tailwindcss/vite` | 4.3.5 | `4.3.5` (exact) | dev | 2C / C1 |
| `prettier` | 3.10.3 | `3.10.3` (exact) | dev | 2C / C1 |

Twelve top-level packages: the nine from the template plus the three added in C1. Nothing else was installed.

## 2. Install history

| Step | Command | Result **[V]** |
|---|---|---|
| 2B | `npm install` (template as generated) | 29 packages added, 30 audited, 0 vulnerabilities |
| 2C / C1 | `npm install -D tailwindcss "@tailwindcss/vite" prettier` (with `.npmrc` `save-exact=true` in place first) | 17 packages added, 53 audited, 0 vulnerabilities |
| 2C, after cleanup | `npm audit` | 0 vulnerabilities, exit 0 |

Commits: C1 `213c467`. The lockfile (`package-lock.json`) is committed and records every resolved version, including transitive ones.

## 3. Compatibility checks

| Check | Result |
|---|---|
| `@tailwindcss/vite` 4.3.5 peer range | `vite ^5.2.0 \|\| ^6 \|\| ^7 \|\| ^8`, which includes the installed Vite 8.4.4 **[V-R]** |
| `tailwindcss` 4.3.5 engines | No restriction listed **[V-R]** |
| `prettier` 3.10.3 engines | `node >=14`; 4.x is alpha only **[V-R]** |
| Peer/engine problems after C1 | `npm ls` filtered for `invalid`, `UNMET`, `missing`, `ERESOLVE`, `EBADENGINE` printed nothing **[V]** |
| Build, lint, format check with all packages | **Final run** (after cleanup): exit 0 each **[V]**. Earlier format checks failed only on starter files; history in `PHASE_2C_COMPLETION_REPORT.md` §2.1.1 |
| TypeScript 7.0.2 with the toolchain | `tsc -b`, Vite 8 and Oxlint all work; ADR-003 fallback (TypeScript 6 + ESLint) **not needed** **[V]** |

## 4. Limits of what was verified

- **No `EBADENGINE` was seen**, but the 2B install output you pasted began at "added 29 packages", so a warning above it cannot be ruled out. The per-package Node 26 engine check I attempted in Phase 2A was blocked and not re-run. **Status: unverified for the full tree.** A clean `npm ci` in Stage 2E is the natural confirmation (R-41).
- My sandbox copy installed 45 packages on Linux; your install is 53 on Windows. Platform-specific optional binaries differ. I did not compare the two lists; **your lockfile is the record**.

## 5. Findings and recommendations

- **Mixed pinning.** New packages are exact; the nine template packages still use `^`/`~`. The lockfile makes builds reproducible either way, and the brief said not to touch existing packages without justification, so I left them. **[REC]** Decide in Stage 2D or 2E whether to pin them too (a one-line change plus `npm install`); otherwise, document that `npm ci` is the install command.
- **Patch drift is real but small.** `@types/react` resolved to 19.3.4, `oxlint` to 1.98.0 and `vite` to 8.4.4, all newer than the versions I recorded in Phase 2A. The lockfile now fixes them.
- **Dev versus runtime dependency.** Tailwind and Prettier are dev dependencies: they run at build time and the deployed app is static CSS and JS.
- **Not installed on purpose:** Motion, Recharts, Zustand, Dexie, Zod, React Hook Form, Lucide, date-fns, Vite PWA, Vitest, Playwright, font packages. Each arrives in the stage that first needs it (ADR-002).
- **Fonts.** Instrument Serif, Manrope and IBM Plex Mono are not installed. **[REC]** Self-host them in Phase 5 (a font package per family) rather than loading from a font CDN, which fits "privacy-first" and offline use. This needs your approval as a new dependency decision.

## 6. Rollback

- Undo C1 entirely: `git revert 213c467`, then `npm.cmd install`.
- Remove a single package: `npm.cmd uninstall <package>`.
- Reset `node_modules` without touching the lockfile: delete `v2\node_modules`, then `npm.cmd ci`.
