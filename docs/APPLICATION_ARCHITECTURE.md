# SpendWise 2.0 — Application Architecture (as built in Phase 2C)

**Date:** 2026-12-20 · **Status:** Phase 2C deliverable. This document describes what exists **now** and what is planned. The decisions behind it are in `ARCHITECTURE_DECISION_RECORD.md` (ADR-001…017) and `PROPOSED_ARCHITECTURE.md`. Where this file and `PROPOSED_ARCHITECTURE.md` disagree, this file describes the code and the proposal describes the intent.

Tags: **[V]** verified by a command you ran and pasted · **[V-S]** verified in my sandbox copy only · **[REC]** recommendation · **[PLAN]** planned, not built.

---

## 1. Shape of the application

A static single-page app. `npm run build` produces a folder of plain files (`v2/dist/`) that any free static host can serve **[V]**. There is no server, no account, no network call at runtime.

```
index.html ──► src/main.tsx ──► src/app/App.tsx
                  │
                  └──► src/index.css ──► Tailwind + src/ui/tokens.css
```

1. `index.html` holds the page metadata (title, description, dark color scheme, theme color, favicon) and one `#root` element.
2. `src/main.tsx` finds `#root`, fails loudly if it is missing, and renders `<App />` inside `StrictMode`.
3. `src/app/App.tsx` is the application shell. Today it is the AUREUS placeholder page.
4. `src/index.css` imports Tailwind CSS and the design tokens, and sets page-level base styles (dark color scheme, focus ring).

## 2. Directory structure

### 2.1 What exists now **[V]**

```
v2/
├── .gitignore  .npmrc  .oxlintrc.json  .prettierignore  .prettierrc.json
├── README.md  index.html  package.json  package-lock.json
├── tsconfig.json  tsconfig.app.json  tsconfig.node.json  vite.config.ts
├── public/
│   └── favicon.svg
└── src/
    ├── main.tsx          entry point
    ├── index.css         Tailwind entry and base styles
    ├── app/
    │   └── App.tsx       application shell
    └── ui/
        └── tokens.css    AUREUS design tokens
```

### 2.2 Planned folders **[PLAN]**

A folder is created **only when its first real file exists**. No placeholder modules and no empty folders.

| Folder | Holds | First needed |
|---|---|---|
| `src/domain/` | Pure TypeScript: money, dates, ledger rules, budgets, analytics, insights | Phase 3 |
| `src/data/` | Dexie database, repositories, migration, backup | Phase 4 |
| `src/ui/` (grows) | Primitives and charts, beside the existing `tokens.css` | Phase 5 |
| `src/features/` | One folder each: ledger, overview, budgets, insights, settings, migration | Phase 6 |
| `src/state/` | Zustand slices for transient UI state only | Phase 5–6 |
| `src/lib/` | Small helpers (clock, ids, csv) | Phase 3 |
| `src/test/` | Synthetic fixtures and test helpers | Stage 2D / Phase 3 |
| `e2e/` | Playwright tests (outside `src/`) | Stage 2D |

## 3. Layers and import rules

```
 app/ ──► features/ ──► data/ ──► domain/      (domain = pure TypeScript)
   │          │
   └──────────┴──────► ui/                      (AUREUS tokens, primitives, charts)
```

Three rules (ADR-014). They are **rules of review today**; the folders they govern do not exist yet, so nothing can break them.

1. `domain/` imports nothing from the app: no React, no Dexie, no `Date.now()`, no `new Date(<string>)`. Time is injected.
2. `data/` imports only `domain/`.
3. `features/` and `ui/` import each other only through a folder's `index.ts`.

**Enforcement status:** whether Oxlint can enforce these is **open (D-18)** and is answered in Stage 2D. The fallback is a small script test. Oxlint is configured with only two explicit rules today (`react/rules-of-hooks`, `react/only-export-components`) **[V]**.

## 3.1 Where state and data will live (unchanged decisions)

- Persistent records: Dexie/IndexedDB is the source of truth (ADR-006). Not built yet.
- Transient UI state only: Zustand. Not installed yet.
- Money is integer minor units, dates are `YYYY-MM-DD` strings, and time is injected (ADR-004, ADR-005). Nothing implements these yet.

## 4. Styling approach

- **Tailwind CSS v4, CSS-first.** There is no `tailwind.config.*` file. Theme values live in an `@theme` block in `src/ui/tokens.css` **[V]**. The Vite plugin is registered in `vite.config.ts`.
- **Two token layers.** Raw palette (`--color-obsidian`, `--color-forest`, `--color-champagne`, `--color-ivory`, `--color-sage`, `--color-emerald`, `--color-terracotta`) and **semantic roles** (`surface`, `raised`, `ink`, `ink-muted`, `accent`, `positive`, `negative`, `line`).
- **Convention [REC]:** components use the semantic roles only (`bg-surface`, `text-ink`, `text-ink-muted`, `text-accent`, `border-line`). Raw palette names are used only inside `tokens.css`.
- **Why:** the semantic roles are written as `var()` references and are not "inlined" by Tailwind, so a later light theme can override the roles at runtime without touching any component. In the built CSS, utilities such as `.text-ink` reference `var(--color-ink)` and `:root` maps `--color-ink` to `--color-ivory` **[V-S]**. Light-theme contrast itself is **not yet verified** (ADR-010, D-15).
- **Typography.** Font stacks are defined (`--font-display`, `--font-sans`, `--font-mono`) but **web fonts are not loaded yet**, so the page uses fallbacks (Georgia, system sans, system mono). See risk R-40.

## 5. Import alias

- `@/` maps to `src/`. TypeScript: `"paths": { "@/*": ["./src/*"] }` in `tsconfig.app.json`, with **no `baseUrl`** (it is deprecated in current TypeScript). Vite: `resolve.alias` in `vite.config.ts`. The two must be kept in sync.
- **Verified [V]:** `main.tsx` imports `@/app/App`; the production build contains the app text (Vite resolves it), and a deliberately wrong import through `@/` produced `TS2305 … has no exported member` rather than `Cannot find module` (TypeScript resolves it).
- **Convention [REC]:** use `@/` for imports that cross folders; use relative imports inside one folder.
- **CSS `@import`** statements use relative paths (`./ui/tokens.css`). The alias inside CSS imports was **not tested**.

## 6. Accessibility and responsiveness baseline

Built into the shell: `lang="en"`, a landmark `main`, one `h1`, a skip link that appears on focus, a visible focus ring, a definition list for the facts, and no motion. Contrast of the text roles on the Obsidian surface (computed from the palette **[V-S]**): Ivory 15.60:1, Champagne 8.47:1, Emerald 7.76:1, Terracotta 5.90:1, Sage 5.59:1. Sage on Forest is 3.88:1, so **Sage text is not used on Forest**.

Layout: a single column that becomes three columns from the `sm` breakpoint. In my sandbox copy the page had no horizontal overflow at 360 px and 1280 px **[V-S]**. In your manual smoke test, desktop rendering and a **400 × 642 CSS px** mobile viewport passed (no horizontal overflow, the fact panel stacks, vertical scrolling works), and the skip link and its jump to `#main` worked by keyboard **[MANUAL]**.

**What this does not cover:** it was one browser (Chrome) and one phone-sized viewport, not a comprehensive responsive test (no tablet widths, landscape, other browsers or real devices). The automated accessibility scan (axe) is planned for Stage 2D and **has not run**. Screen-reader, zoom/reflow, forced-colors and reduced-motion testing have **not** been done, and contrast was computed from the palette rather than measured in a browser.

## 7. What is deliberately not built

Financial logic, transactions, income or expense tracking, IndexedDB/Dexie, migration, authentication, cloud sync, charts, AI, routing, animation, and any dashboard component. These belong to Phases 3–7.

## 8. Adding code later (short checklist)

1. Does a folder for it exist? If not, create it **with** its first real file.
2. Does the import respect the three rules in §3?
3. Colors and fonts come from semantic tokens, not raw hex values.
4. `npm run format`, `npm run lint`, `npm run build` all exit 0 before committing.
