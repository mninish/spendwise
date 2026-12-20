# SpendWise 2.0 — Project Context

| | |
|---|---|
| **Document status** | Revision 2 (Phase 2A amendments incorporated) — awaiting approval |
| **Date** | 2026-12-20 (revision 2; original 2026-12-18) |
| **Scope** | Phase 1: read-only audit and documentation. Revision 2 (Phase 2A): reconciliation with the approved amendments; documentation only. No implementation, no scaffold, no installs. |
| **Companion documents** | `EXISTING_SYSTEM_AUDIT.md` · `FEATURE_INVENTORY.md` · `TECHNICAL_RISK_REGISTER.md` · `DATA_MIGRATION_STRATEGY.md` · `PROPOSED_ARCHITECTURE.md` · `DEVELOPMENT_ROADMAP.md` · Phase 2A: `PHASE_2A_BASELINE_REPORT.md` · `ARCHITECTURE_DECISION_RECORD.md` · `DEVELOPMENT_STANDARDS.md` · `DEPENDENCY_INSTALLATION_PLAN.md` · `PHASE_2B_EXECUTION_PLAN.md` |

---

## Revision 2 change log (Phase 2A)

- Evidence tags extended: **[USER]** (a fact you confirmed; I cannot check your laptop) and **[REC]** (my recommendation).
- Environment, repository, branch, tag, and baseline commit are now user-confirmed facts (§2).
- Product direction extended with the approved amendments: income in core scope, INR default with an extensible currency model, dark-first theme, adaptive layout with manual overrides (§3).
- The TypeScript finding is partly superseded: the official Vite template uses TypeScript 7 with oxlint (see `ARCHITECTURE_DECISION_RECORD.md`, ADR-003).
- Decision tracking moved to the ADR and the Phase 2A baseline report (§7).
- Paths updated: v1 is at `personal-finance-tracker/Personal-Expenses-Tracker/`; v2 goes in `v2/`.

## 1. How to read the evidence tags

Every factual claim in this documentation set carries one of these tags, so verified findings are never confused with assumptions.

| Tag | Meaning |
|---|---|
| **[V-CODE]** | Verified by reading the supplied source files (file and line given). |
| **[V-TEST]** | Verified by executing SpendWise v1 in headless Chromium inside my sandbox, using **synthetic** data only. |
| **[V-REG]** | Verified against the public npm registry on 2026-12-18 (metadata, peer dependencies, engines, and a lockfile-only dependency resolution). |
| **[ASSUMPTION]** | Reasoned or recalled from general knowledge; not verified here. Must be confirmed before it drives a decision. |
| **[UNVERIFIED]** | Cannot be known from the supplied material (needs access, information, or a decision from you). |
| **[USER]** | A fact you told me (Phase 2A onward). I have not accessed your laptop, repository, or terminal and cannot confirm it myself. |
| **[REC]** | My recommendation, not a fact. |

## 2. What was and was not inspected

**Inspected by me [V-CODE]:** the uploaded archive `Personal-Expenses-Tracker.zip` — three source files (`index.html` 671 lines, `script.js` 1,302 lines, `style.css` 831 lines; 45,790 bytes total) plus macOS `__MACOSX` metadata files. Reference SHA-256 hashes of these three files are in `PHASE_2A_BASELINE_REPORT.md` §6.4.

**Confirmed by you in Phase 2A [USER]** (I have not accessed your laptop, repository, or terminal):

| Item | Value |
|---|---|
| OS / editor | Windows / Visual Studio Code |
| Node.js / npm / Git | v26.14.0 / v11.21.3 / v2.56.1.windows.2 |
| Repository | `https://github.com/mninish/spendwise` |
| Branches | Active `develop`; original `main` |
| Preservation | Tag `v1-final`; baseline commit `8a4b09b` |
| v1 location | `personal-finance-tracker/Personal-Expenses-Tracker/` |
| v1 vs audited copy | All three files match after normalizing line endings |

**Still unconfirmed (open, non-blocking):**

- **Where v1 is hosted or served** (D-01). It matters only for the optional same-origin migration path.
- **Whether real financial records exist** (D-16), and what they look like. The archive contains no data; the schema is derived from the code. The read-only profiler in `DATA_MIGRATION_STRATEGY.md` Appendix A prints counts only, if records exist.
- Whether every proposed package supports Node 26 (I checked only some ranges; npm reports the rest at install time).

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
| Scope | Income tracking is part of the core financial workspace (approved amendment 3) |
| Currency | INR by default, with an extensible currency model; integer minor units |
| Theme | Dark-first; an accessible light theme is introduced later |
| Layout | Adaptive, with manual user overrides |

**Design emphasis:** editorial typography, refined data visualization, purposeful whitespace, contextual panels, adaptive layouts, meaningful micro-interactions.

**Explicitly avoided:** generic AI-generated dashboard aesthetics, excessive gradients, unnecessary glassmorphism, repetitive cards, decorative animation.

### Proposed technology stack (as given)

React · TypeScript · Vite · Tailwind CSS · Motion · Recharts · Zustand · IndexedDB with Dexie.js · Zod · React Hook Form · Lucide React · date-fns · Vite PWA · Vitest · Playwright

Packages are introduced **incrementally** (`DEPENDENCY_INSTALLATION_PLAN.md`). Compatibility results are in `PROPOSED_ARCHITECTURE.md` §2. Phase 1 found a conflict between TypeScript 7 and `typescript-eslint`; Phase 2A found that the official Vite template avoids it by using oxlint, so that finding is superseded in part (ADR-003).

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

## 7. Decisions

Decision status is tracked in `ARCHITECTURE_DECISION_RECORD.md` (including a table of every Phase 1 decision and its current status) and `PHASE_2A_BASELINE_REPORT.md` §8 (blocking versus non-blocking open decisions).

**Decided:** v2 lives in `v2/`; INR default with an extensible currency model; dark-first theme; income in the core ledger; adaptive layout with manual overrides; Dexie as source of truth with Zustand for transient UI only; backup-file migration first.
**Open and non-blocking:** v1 hosting (D-01), real records (D-16), free host (D-09), budget mapping (D-10), legacy retention (D-11), chart palette (D-04), income details (D-14), light-theme timing (D-15), router and `date-fns` (D-17), lint boundary enforcement (D-18).

## 8. Document map

| File | Answers |
|---|---|
| `EXISTING_SYSTEM_AUDIT.md` | What v1 is, how it is built, and what is wrong with it (security, calculations, dates, accessibility, performance, maintainability). |
| `FEATURE_INVENTORY.md` | Every v1 feature, its location, and what happens to it in v2. |
| `TECHNICAL_RISK_REGISTER.md` | Ranked risks, mitigations, and open decisions. |
| `DATA_MIGRATION_STRATEGY.md` | Safe `localStorage` → IndexedDB migration: backup, validation, dedupe, rollback. |
| `PROPOSED_ARCHITECTURE.md` | Verified stack, folder structure, data model, insight engine, design-system plan. |
| `DEVELOPMENT_ROADMAP.md` | Phased plan with measurable acceptance criteria. |
| `PHASE_2A_BASELINE_REPORT.md` | Baseline facts, reconciliation, preservation manifest, `.gitignore`, decisions. |
| `ARCHITECTURE_DECISION_RECORD.md` | Short log of architecture decisions (ADR-001…015). |
| `DEVELOPMENT_STANDARDS.md` | Workflow, naming, correctness, security, accessibility, testing rules. |
| `DEPENDENCY_INSTALLATION_PLAN.md` | Which package is installed in which stage, and how it is verified. |
| `PHASE_2B_EXECUTION_PLAN.md` | PowerShell steps and acceptance criteria for the scaffold stage. |
