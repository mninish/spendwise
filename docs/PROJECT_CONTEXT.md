# SpendWise 2.0 — Project Context

| | |
|---|---|
| **Document status** | Phase 1 (Discovery and Technical Audit) — awaiting approval |
| **Date** | 2026-12-18 |
| **Scope of this phase** | Read-only audit and documentation. No implementation, no redesign, no dependency installation. |
| **Companion documents** | `EXISTING_SYSTEM_AUDIT.md` · `FEATURE_INVENTORY.md` · `TECHNICAL_RISK_REGISTER.md` · `DATA_MIGRATION_STRATEGY.md` · `PROPOSED_ARCHITECTURE.md` · `DEVELOPMENT_ROADMAP.md` |

---

## 1. How to read the evidence tags

Every factual claim in this documentation set carries one of these tags, so verified findings are never confused with assumptions.

| Tag | Meaning |
|---|---|
| **[V-CODE]** | Verified by reading the supplied source files (file and line given). |
| **[V-TEST]** | Verified by executing SpendWise v1 in headless Chromium inside my sandbox, using **synthetic** data only. |
| **[V-REG]** | Verified against the public npm registry on 2026-12-18 (metadata, peer dependencies, engines, and a lockfile-only dependency resolution). |
| **[ASSUMPTION]** | Reasoned or recalled from general knowledge; not verified here. Must be confirmed before it drives a decision. |
| **[UNVERIFIED]** | Cannot be known from the supplied material (needs access, information, or a decision from you). |

## 2. What was and was not inspected

**Inspected [V-CODE]:** the uploaded archive `Personal-Expenses-Tracker.zip` — three source files (`index.html` 671 lines, `script.js` 1,302 lines, `style.css` 831 lines; 45,790 bytes total) plus macOS `__MACOSX` resource-fork metadata files.

**Not available, and therefore not verified:**

- **Git status and current branch.** The archive contains no `.git` directory, so repository state, branch, remotes, and history cannot be read. This was not guessed. Read-only commands for you to run are in `EXISTING_SYSTEM_AUDIT.md` §2.
- **Your local development environment** (Node, npm, git, OS, editor). My tests ran in a separate cloud sandbox (Linux, Node 22.23.5, npm 10.9.9, git 2.43.0). That says nothing about your machine. A checklist for you is in `EXISTING_SYSTEM_AUDIT.md` §2.
- **Your actual stored financial data.** It lives in your browser's `localStorage`, which I cannot reach. The archive contains no data records. The schema in this documentation is derived from the code, not from your data. A read-only profiling snippet that prints counts only is provided in `DATA_MIGRATION_STRATEGY.md` Appendix A.
- **Where v1 is hosted** (local file, localhost, GitHub Pages, etc.). This matters for migration. See `DATA_MIGRATION_STRATEGY.md` §3.

## 3. Finalized product direction (preserved as given)

| Dimension | Decision |
|---|---|
| Product | Intelligent personal finance workspace |
| Design system | AUREUS |
| Visual identity | Luxury editorial fintech |
| Architecture | Hybrid local-first |
| Workspace experience | Adaptive intelligent workspace |
| Hosting | Zero recurring hosting cost for the initial release |
| Intelligence | Deterministic, rule-based insights; no mandatory paid AI API |
| Privacy | Privacy-first: financial data stays on the user's device by default |

**Design emphasis:** editorial typography, refined data visualization, purposeful whitespace, contextual panels, adaptive layouts, meaningful micro-interactions.

**Explicitly avoided:** generic AI-generated dashboard aesthetics, excessive gradients, unnecessary glassmorphism, repetitive cards, decorative animation.

### Proposed technology stack (as given)

React · TypeScript · Vite · Tailwind CSS · Motion · Recharts · Zustand · IndexedDB with Dexie.js · Zod · React Hook Form · Lucide React · date-fns · Vite PWA · Vitest · Playwright

Compatibility verification results are in `PROPOSED_ARCHITECTURE.md` §2. **One conflict was found** (TypeScript 7 versus `typescript-eslint`), plus several additions I recommend for your approval.

## 4. AUREUS palette and verified accessibility facts

| Token | Hex |
|---|---|
| Obsidian | `#101A16` |
| Forest | `#193B2D` |
| Champagne | `#C4B18B` |
| Ivory | `#F3F0E7` |
| Sage | `#829589` |
| Emerald | `#4CBF91` |
| Terracotta | `#D47D70` |

WCAG contrast ratios, computed directly from the hex values **[V-TEST]** (AA requires 4.5:1 for body text, 3:1 for large text and UI components):

| Text on → | Obsidian | Forest | Ivory |
|---|---|---|---|
| **Ivory** | 15.60 ✅ | 10.81 ✅ | — |
| **Champagne** | 8.47 ✅ | 5.87 ✅ | **1.84 ❌** |
| **Sage** | 5.59 ✅ | **3.88 ❌ (large text only)** | **2.79 ❌** |
| **Emerald** | 7.76 ✅ | 5.38 ✅ | **2.01 ❌** |
| **Terracotta** | 5.90 ✅ | **4.09 ❌ (large text only)** | **2.65 ❌** |
| **Obsidian** | — | — | 15.60 ✅ |
| **Forest** | — | — | 10.81 ✅ |

Obsidian text also passes on Champagne (8.47), Emerald (7.76) and Terracotta (5.90) fills, so those work well as filled buttons or badges with dark labels.

**Design implications (recommendations):**

1. The palette is naturally **dark-first**. On the Ivory surface, only Obsidian and Forest are usable as text; Champagne, Sage, Emerald, and Terracotta fail even the 3:1 bar for non-text UI. A light theme would need *derived darker accent tokens*, which is a decision for you (see Open Decision D-03).
2. **Sage on Forest** and **Terracotta on Forest** must not be used for small text.
3. Emerald (positive) and Terracotta (negative) must never carry meaning by colour alone. Pair them with sign, icon, or label, for colour-blind users.
4. The palette has seven colours, but v1 has eight categories and the app may grow. A categorical chart scheme (tints and direct labelling) needs to be designed (D-04).

## 5. Typography — verified facts

Checked by downloading the `@fontsource` packages to a scratch folder and inspecting the font files' character maps **[V-REG]/[V-TEST]**:

| Font | Licence | ₹ (U+20B9) glyph | Notes |
|---|---|---|---|
| Instrument Serif | OFL-1.1 | **Absent** from both the latin and latin-ext subsets | Only Regular (400) and Italic exist. Use for display headlines only. **Never set currency amounts in it.** |
| Manrope | OFL-1.1 | Present, but only in the **latin-ext** subset file | Variable weight available. Has `tnum` (tabular figures) in the latin subset. |
| IBM Plex Mono | OFL-1.1 | Present, but only in the **latin-ext** subset file | Monospaced, so figures align by nature. |

**Implication:** since v1 uses ₹ throughout, the latin-ext subsets of Manrope and IBM Plex Mono must be loaded, and Instrument Serif must stay away from monetary values. Self-hosting via npm packages (no Google Fonts CDN) is also what makes a privacy-first, offline-capable PWA possible. The `@fontsource` package names exist at the versions above, but their use requires your approval to install.

## 6. Constraints and how Phase 1 honoured them

| Constraint | Status |
|---|---|
| Preserve the existing working application | ✅ Nothing in the uploaded source was modified. All tests ran on an extracted copy in a scratch folder. |
| Do not delete, overwrite, or migrate existing financial data | ✅ No data was touched; none was available. |
| Do not expose credentials or personal records | ✅ None present in the archive. All test data is synthetic. |
| Do not install dependencies without approval | ✅ No dependency was installed into any project. For compatibility checking I ran a **lockfile-only** resolution (`--package-lock-only`) in a throwaway scratch folder, and downloaded font/axe-core/Chart.js tarballs there to inspect them. No `node_modules` was created and nothing was added to your project. |
| Do not modify existing source during this phase | ✅ |
| Distinguish verified findings from assumptions | ✅ Evidence tags throughout. |
| Do not introduce paid services | ✅ Everything proposed is free/open-source. Free-tier hosting claims are tagged **[ASSUMPTION]** and need confirming at decision time. |
| Do not commit or push | ✅ No git repository was available, and no commit was made. |

## 7. Decisions already made vs. decisions still open

**Made (from your brief):** the table in §3, the palette in §4, the three typefaces, and the proposed stack (subject to the compatibility findings).

**Open (need your input before or during later phases):** full list with owners and deadlines in `TECHNICAL_RISK_REGISTER.md` §3. The five that gate the next phase:

| ID | Decision | Why it blocks |
|---|---|---|
| D-01 | Where is v1 hosted/served today (exact origin, or `file://`)? | Determines whether v2 can read v1 data directly or needs an export/import path. |
| D-02 | TypeScript: pin to 6.0.x (recommended) or drop `typescript-eslint`? | Toolchain cannot be scaffolded until resolved. |
| D-05 | Repository layout: v2 beside v1 in the same repo (recommended) or a new repo? | Affects Phase 2 scaffolding and v1 preservation. |
| D-06 | Currency scope: INR-only for 2.0 or multi-currency? | Changes the money data model. |
| D-07 | v2 scope beyond v1 parity: income, accounts, recurring, per-category budgets in 2.0 or later? | Changes the data model and roadmap size. |

## 8. Document map

| File | Answers |
|---|---|
| `EXISTING_SYSTEM_AUDIT.md` | What v1 is, how it is built, and what is wrong with it (security, calculations, dates, accessibility, performance, maintainability). |
| `FEATURE_INVENTORY.md` | Every v1 feature, its location, and what happens to it in v2. |
| `TECHNICAL_RISK_REGISTER.md` | Ranked risks, mitigations, and open decisions. |
| `DATA_MIGRATION_STRATEGY.md` | Safe `localStorage` → IndexedDB migration: backup, validation, dedupe, rollback. |
| `PROPOSED_ARCHITECTURE.md` | Verified stack, folder structure, data model, insight engine, design-system plan. |
| `DEVELOPMENT_ROADMAP.md` | Phased plan with measurable acceptance criteria. |
