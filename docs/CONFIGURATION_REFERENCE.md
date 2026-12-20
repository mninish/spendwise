# SpendWise 2.0 — Configuration Reference (Phase 2C)

**Date:** 2026-12-20 · **Status:** Phase 2C deliverable. One entry per configuration file in `v2/` (and the two root files that affect it), with the decision and the reason. Tags: **[V]** verified by a command you ran · **[V-S]** verified in my sandbox copy only · **[REC]** recommendation. Run all commands from `v2/`. In PowerShell use `npm.cmd` instead of `npm`.

---

## 1. `package.json`

| Script | Runs | Notes |
|---|---|---|
| `dev` | `vite` | Development server (default `http://localhost:5173/`) **[V]** |
| `build` | `tsc -b && vite build` | Type-check first, then bundle. Fails if either fails **[V]** |
| `lint` | `oxlint` | Linting only; no formatting rules |
| `preview` | `vite preview` | Serves the built `dist/` |
| `format` | `prettier --write .` | Rewrites files |
| `format:check` | `prettier --check .` | Read-only; exits 1 if any file would change |

`"type": "module"`, `"private": true`. Package versions are in `DEPENDENCY_INSTALLATION_REPORT.md`.

## 2. `.npmrc`

```
save-exact=true
```

Packages added from now on are pinned to an exact version. The nine template packages keep their `^`/`~` ranges; `package-lock.json` pins what is actually installed. See the report for this inconsistency (R-39).

## 3. TypeScript: `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`

`tsconfig.json` only references the other two (no source of its own). `tsconfig.app.json` covers `src/`; `tsconfig.node.json` covers `vite.config.ts`.

| Setting | Value | Why |
|---|---|---|
| `strict` | `true` (both files) | On by default in TypeScript 7.0.2 (probe **[V]**) and now **explicit**, so it is documented and survives a default change |
| `paths` | `"@/*": ["./src/*"]` (app only) | The `@/` alias. No `baseUrl`, which is deprecated |
| `erasableSyntaxOnly` | `true` (template) | Bans `enum`, `namespace`, constructor parameter properties. Kept: use union types instead of enums |
| `verbatimModuleSyntax` | `true` (template) | Type imports must use `import type` |
| `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch` | `true` (template) | Kept |
| `moduleResolution` | `bundler` | Matches Vite |
| `target` / `lib` | `es2023` / `ES2023`, `DOM` | Template defaults, kept |
| `types` | `["vite/client"]` (app), `["node"]` (node) | Kept |
| `noEmit` | `true` | `tsc` only type-checks; Vite builds |

Nothing in the template was weakened.

## 4. `vite.config.ts`

- Plugins: `@vitejs/plugin-react` and `@tailwindcss/vite`.
- `resolve.alias`: `'@'` → `src/` (via `fileURLToPath(new URL('./src', import.meta.url))`). **Keep in sync with `paths`.**
- No other options.

## 5. Oxlint: `.oxlintrc.json`

- Plugins: `react`, `typescript`, `oxc`. Explicit rules: `react/rules-of-hooks` (error), `react/only-export-components` (warn, constant exports allowed). Oxlint's default rule set (116 rules in the last run **[V]**) also applies.
- `ignorePatterns`: `node_modules`, `dist`, `coverage`. Added in 2C to make explicit what `.gitignore` already did; without a Git repository Oxlint otherwise scans `node_modules` **[V-S]**.
- **Retained** as the linter: no technical incompatibility was found (ADR-003 fallback not triggered).
- **Not configured:** import-boundary and accessibility rules. Whether Oxlint can enforce them is open (D-18, Stage 2D).

## 6. Prettier: `.prettierrc.json`, `.prettierignore`

| Option | Value | Why |
|---|---|---|
| `semi` | `false` | Matches the template's code style |
| `singleQuote` | `true` | Same |
| `printWidth` | `100` | Readable with Tailwind class lists |
| `endOfLine` | `lf` | Matches `.gitattributes` for `v2/**` |

`.prettierignore`: `node_modules`, `dist`, `coverage`, `package-lock.json`, `*.tsbuildinfo`.

**Oxlint and Prettier do not conflict:** Oxlint checks correctness and has no formatting rules enabled, so no "config-prettier" package is needed. Run both **[V]**.

Quirk: Prettier lowercases hex colors in CSS (`#101A16` becomes `#101a16`); the values are identical.

## 7. `index.html`

`lang="en"`, `viewport`, `color-scheme` = `dark`, `theme-color` = `#101A16`, a description, an SVG favicon (`public/favicon.svg`, an original "A" mark in Forest and Champagne), and the title `AUREUS · SpendWise 2.0`. Fonts are not linked (see R-40).

## 8. Styles: `src/index.css`, `src/ui/tokens.css`

- `index.css`: `@import 'tailwindcss'`, `@import './ui/tokens.css'`, then base styles (dark `color-scheme`, surface/ink body colors, font family, visible `:focus-visible` ring).
- `tokens.css`: one `@theme` block with the palette, semantic roles and font stacks.

| Role | Token | Palette | Contrast on Obsidian **[V-S]** |
|---|---|---|---|
| Page background | `surface` | Obsidian `#101A16` | n/a |
| Raised surface | `raised` | Forest `#193B2D` | n/a (not used by the shell yet) |
| Text | `ink` | Ivory `#F3F0E7` | 15.60:1 |
| Muted text | `ink-muted` | Sage `#829589` | 5.59:1 (**not** for text on Forest: 3.88:1) |
| Accent | `accent` | Champagne `#C4B18B` | 8.47:1 |
| Positive | `positive` | Emerald `#4CBF91` | 7.76:1 |
| Negative | `negative` | Terracotta `#D47D70` | 5.90:1 |
| Hairline | `line` | Ivory at 14% | decorative |

Light theme: **not built** (ADR-010). It will override the semantic roles, not the components.

## 9. Git files (repository root)

- `.gitignore` (root): dependencies, build and test output, env files, logs, OS noise, and **personal financial data** (`spendwise-v1-backup-*.json`, `spendwise-2-export-*.json`, `*.spendwise-backup.json`, `private/`). `v2/.gitignore` (from the template) also ignores `node_modules` and `dist` **[V]**.
- `.gitattributes`: `v2/** text=auto eol=lf`. v1 is never re-normalized.

## 10. How to change things

| To… | Edit | Then run |
|---|---|---|
| Add a path alias | Both `tsconfig.app.json` `paths` and `vite.config.ts` `alias` | `npm run build` |
| Change a color | The matching token in `src/ui/tokens.css` | `npm run build`, look at the page |
| Change formatting | `.prettierrc.json` | `npm run format`, review the diff, commit separately |
| Add a lint rule | `.oxlintrc.json` | `npm run lint` |
| Add a package | Raise it as a decision first (ADR-002) | `npm.cmd install <pkg>` (exact-pinned by `.npmrc`), then build, lint, audit |
