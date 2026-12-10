# Engineering Standards

This document is Yogurt's single evergreen Tier 2 engineering standard covering design-system architecture, strict TypeScript and Biome v2 mechanical gates, AST boundary guards, evergreen documentation hygiene, single-command local pre-flight verification, and remediation-injecting diagnostics.

---

## 1. System Architecture & Design-System Invariants

### 1.1 Single Authoritative Source vs. Derived Outputs
1. **Token & Catalog Sources of Truth:** `design/tokens/brand.json` (primitives), `design/tokens/ui.json` (semantic roles, materials, densities, contrast overrides, motion, typography, elevation), `catalog/*.json`, and `design/content/*.json` are the sole editable sources of truth.
2. **Generated Artifacts (Never Hand-Edited):** `design/styles/tokens.css`, `design/styles/ui-tokens.css`, `design/styles/tailwind-theme.css`, `design/tokens/tokens.dtcg.json`, `design/tokens/native/*`, `packages/web/src/index.ts`, `packages/web/src/entries/*.ts`, `packages/web/src/foundation/words.ts`, `packages/web/src/identity/{art-data,agent-family-data,agent-motion-data,avatar-pose-data}.ts`, `registry/*.json`, and `apps/guide/generated/*` MUST be regenerated exclusively by repository scripts (`npm run tokens`, `npm run build`, `npm run gallery`) and verified fresh via `npm run check:tokens`.
3. **One Owner per Interaction:** Shared React controls live in `packages/web/src`. Reusable compositions live in `packages/recipes`. The guide (`apps/guide`), templates, and examples are consumers of the public SDK entries and MUST NOT duplicate control styling, focus management, or internal private imports.

### 1.2 Strict Acyclic 4-Layer SDK Topology
All authored TypeScript modules under `packages/web/src/` MUST follow a strict acyclic dependency graph:

```text
foundation/  (pure utilities, tokens/formatting, core layout & icons; zero internal layer deps)
   ^
   +-- controls/   (Tier 2 Core interactive primitives; may import foundation/ only)
   +-- identity/   (marks, agent silhouettes, transcript/message primitives; may import foundation/ only)
          ^
          +-- patterns/   (Tier 3 Agent-OS, workbench, motion, and workspace compositions; may import foundation/, controls/, identity/)
                 ^
                 +-- public entries (index.ts, agent-kit.ts, agent.ts, entries/*.ts)
```

- **Forbidden Reverse & Sibling Edges:**
  - `foundation/` MUST NOT import from `controls/`, `identity/`, `patterns/`, `entries/`, `index.ts`, or `agent-kit.ts`.
  - `controls/` MUST NOT import from `identity/`, `patterns/`, `entries/`, `index.ts`, or `agent-kit.ts`.
  - `identity/` MUST NOT import from `controls/`, `patterns/`, `entries/`, `index.ts`, or `agent-kit.ts`.
  - `patterns/` MUST NOT import from `entries/`, `index.ts`, or `agent-kit.ts`.
  - Zero circular imports anywhere in `packages/web/src/`.
- **Public Consumer Boundary:** `packages/recipes/**` and hosted guide surfaces under `apps/guide/**` MUST import Yogurt components through public `@openboa/yogurt` / `@openboa/yogurt/*` package entries, never reaching into private `packages/web/src/{controls,patterns,identity,foundation}/*` paths.

### 1.3 Pure Imports, Host Authority Separation & CSS Cascade
1. **Pure JS/TS Imports:** Library modules under `packages/web/src/` MUST remain free of import-time side effects (`package.json` `sideEffects` permits CSS and guide assets only). Module top-level code MUST NOT mutate `document`, register global `window` listeners, or perform network/storage I/O.
2. **Host Authority Separation:** Controls present state, keyboard navigation, focus management, and accessible announcements; consuming hosts own routing, permissions, persistence, and command commitment. Async confirmation controls (`HoldButton`, `ConfirmDialog`) MUST NOT display completion before the host action resolves.
3. **Layered CSS & Token Integrity:** All component stylesheets live inside Yogurt's 6-sublayer cascade (`@layer theme, base, components, utilities;` and `theme.yg, components.ui-sdk, components.yg-base, components.yg, components.yg-patterns, utilities.yg;`). Tier 2 Core (`core.css`) MUST remain free of Tier 3 Agent-Kit styles (`agent-kit.css`). All font roles enforce an integer `>= 11px` floor, zero `overflow-wrap: anywhere`, zero dead CSS from retired controls, and WCAG AA contrast across Light/Dark and all materials (`neutral`, `paper`, `mist`).

### 1.4 Cohesion Without Blunt File LOC Caps
- **No Arbitrary File LOC Ceilings:** Yogurt does NOT enforce blunt per-file line-count caps. Splitting cohesive component families solely to satisfy a line counter fragments shared state helpers and adds shallow pass-through wrappers.
- **What Governs Cohesion Instead:** Function-level cognitive complexity (`noExcessiveCognitiveComplexity <= 15`), strict 4-layer acyclic boundaries, typed CSS variable helpers (`cssVars`), and clear separation between durable public contracts (`packages/web/src/`, `catalog/`, `design/tokens/`) and locally deletable demos (`apps/guide/`).

### 1.5 Deliberately Omitted Ceremony & Scoped Exceptions
- **Deliberately Omitted Ceremony:** Because Yogurt is a stateless design-token and React UI SDK without backend persistence, worker leases, or multi-tenant storage, it deliberately omits distributed fencing tokens, transactional outboxes, crash-only process supervision, and multi-cell partitioning. Likewise, the small Python starter/CI helpers (`.github/scripts/*.py`, `tools/*.py`) remain stdlib-only and verified via `run_required_tests.py` without introducing a Python linter/typecheck toolchain.
- **Upstream-Gated `exactOptionalPropertyTypes`:** `tsconfig.json` enables all strict TypeScript compiler checks except `exactOptionalPropertyTypes` because upstream headless primitive typings (`@ui-sdk/react` `PartProps` combined with `@types/react` HTML attribute spreads) omit `| undefined` on optional props, which would otherwise force unsafe type assertions at dozens of wrapper boundaries. **Re-enable trigger:** enable `exactOptionalPropertyTypes: true` once `@ui-sdk/react` publishes `exactOptionalPropertyTypes`-compatible declarations.
- **Scrollable-Region `tabIndex={0}` Override (`biome.json`):** `packages/web/src/controls/data.tsx` (`Table`) and `packages/web/src/patterns/editorial.tsx` (`CodeBlock`) render CSS `overflow: auto` scroll containers (`<section className="yg-table-scroll" tabIndex={0}>` and `<pre tabIndex={0}>`) that require `tabIndex={0}` under WCAG 2.1.1 (`scrollable-region-focusable`) so keyboard users can focus and horizontally scroll overflowing tables and code lines. Because static JSX linting cannot detect CSS overflow, `noNoninteractiveTabindex` is scoped off strictly for those two files and verified in Chromium by `checks/web-data-long-content.cjs`. **Removal trigger:** remove the override if Biome adds CSS-aware scrollable-region detection or these containers migrate to a headless scroll-region primitive.
- **Scoped Exception Protocol:** Any temporary deviation from a standard or gate MUST record (1) exact bounded file/export scope, (2) technical rationale, (3) compensating verification preserving runtime/accessibility safety, and (4) a concrete removal or burn-down trigger. Undocumented suppressions or permanent bypasses are prohibited.

---

## 2. TypeScript, React 19 & Biome v2 Mechanical Gates

### 2.1 Single-Toolchain Formatting & Linting (`biome.json`)
Yogurt uses `@biomejs/biome` as its sole formatter and linter across authored TypeScript, TSX, and JavaScript/MJS/CJS code (`packages/web/src/**`, `packages/recipes/**`, `apps/guide/**`, `scripts/**`, `bin/**`, `checks/**`), excluding generated artifacts (`packages/web/dist`, `packages/web/src/index.ts`, `packages/web/src/entries`, `packages/web/src/foundation/words.ts`, `packages/web/src/identity/{art-data,agent-family-data,agent-motion-data,avatar-pose-data}.ts`, `apps/guide/generated`, `site`, `registry`, `design/assets`, and `*.css` which are governed by `scripts/sdk/check-ui.mjs`).

- **Formatting:** 2-space indentation, 100-column line width, automatic import organization (`organizeImports: "on"`).
- **Zero-Tolerance Lint Rules (`error` severity across authored production code):**
  - Correctness & React: `useHookAtTopLevel`, `noComponentHookFactories`, `useJsxKeyInIterable`, `useExhaustiveDependencies`, `noUnusedImports`, `noUnusedVariables`.
  - Type & Safety: `noExplicitAny`, `noDangerouslySetInnerHtml`, `noControlCharactersInRegex`, `noArrayIndexKey`, `noNonNullAssertion`, `useImportType`.
  - Style & Structure: `noDefaultExport` (named exports only across SDK, recipes, and guide modules; scoped exception strictly for tool configs such as `apps/guide/vite.config.mjs` that require a default export), `noEnum` (prefer string literal unions / `as const` objects), `useTemplate`, `useOptionalChain`, `noUselessSwitchCase`.
  - Accessibility: `noStaticElementInteractions`, `useAriaPropsSupportedByRole`, `useKeyWithClickEvents`, `useSemanticElements`.
  - Complexity: `noExcessiveCognitiveComplexity` (`maxAllowedComplexity: 15`) across production SDK and recipes (with scoped overrides only for test/check harnesses under `checks/**`).

### 2.2 Hardened TypeScript Across the Full Workspace
TypeScript checks run across both the published SDK and its in-repo consumers (`npm run typecheck`):

- **`tsconfig.json` (`packages/web/src`):** `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, `noImplicitReturns`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `isolatedModules`, `declaration`.
- **`tsconfig.workspace.json` (`packages/recipes/**` + `apps/guide/**`):** Extends the same hardened compiler flags (`noEmit: true`) mapped to local `@openboa/yogurt*` entries so dead props, invalid spacing/token values, and broken consumer typings fail immediately in `typecheck`.

---

## 3. Zero-Tolerance AST Architecture & Doc Hygiene Guards

### 3.1 TypeScript AST Architecture Guard (`checks/architecture.mjs`)
Built directly on Node's built-in `node:test` and the repository's `typescript` compiler API (zero additional test-runner dependencies), `checks/architecture.mjs` enforces:

1. **4-Layer Acyclic SDK DAG:** Verifies the directional import rules in Section 1.2 and zero cycles across `packages/web/src/**`.
2. **Public Consumer Boundary:** Verifies `packages/recipes/**` and `apps/guide/**` never import private `packages/web/src/{foundation,controls,identity,patterns}/*` internals.
3. **Zero Escape Hatches:** Rejects `@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`, TypeScript `enum`, `dangerouslySetInnerHTML`, and unauthorized `export default` across authored TS/TSX modules.
4. **Type-Assertion Hygiene (`as Type`):** Rejects unsafe non-`as const` type assertions (`AsExpression`) in `packages/web/src/**` and `packages/recipes/**`. Dynamic CSS custom properties use the typed `cssVars()` helper in `packages/web/src/foundation/foundation.tsx` instead of `as CSSProperties`; DOM event targets use `instanceof` narrowing instead of `as HTMLElement`.
5. **Pure-Import Side-Effect Guard:** Rejects module-top-level calls to `document.*`, `window.addEventListener`, `window.removeEventListener`, or `customElements.*` inside `packages/web/src/**`.
6. **Static Inline Style Guard:** Inside `packages/web/src/**` and `packages/recipes/**`, JSX `style={{ ... }}` objects may carry only dynamic CSS custom properties (`--*`) or runtime-computed geometric/animation values—never static color, typography, spacing, or layout declarations that belong in layered CSS.

### 3.2 Evergreen Documentation Hygiene (`checks/docs-hygiene.mjs`)
Runs unconditionally across `README.md`, `AGENTS.md`, `DESIGN.md`, `CONTRIBUTING.md`, `TASTE.md`, and `docs/**/*.md` to verify:

- Zero broken relative file links or missing local heading anchors.
- Zero stale internal scaffold markers or prohibited external-provenance patterns.

---

## 4. Single-Command Local Pre-Flight & PR-Blocking CI Parity

### 4.1 Local Pre-Flight (`scripts/verify.mjs`)
Contributors and coding agents run one command before committing or pushing:

```sh
# Fast pre-flight (~seconds): docs hygiene, token freshness, Biome format/lint,
# hardened TypeScript (SDK + recipes + guide), AST architecture guard,
# design-sources tests, UI/contrast/layer check, and Python repo-control tests
npm run verify

# Full pre-flight (mirrors PR-blocking CI + full browser suite):
# --fast + build + guide:build + check:agents + check:web + guide/template shell checks
npm run verify:all
```

### 4.2 Mechanical CI Gate Summary (`.github/workflows/repository.yml`)

| Job | Command / Gate | Enforced Scope |
|---|---|---|
| **Contribution names** | `run_required_tests.py` + `check_conventions.py` | Branch/PR Conventional Commits + starter/CI Python tests |
| **Repository hygiene** | `git diff --check` + `actionlint` + `gitleaks` | Whitespace hygiene, workflow syntax, secret scanning |
| **Code quality & architecture** | `npm run verify` (`node scripts/verify.mjs --fast`) | Docs hygiene, token parity, Biome v2 format+lint, hardened `tsc` (SDK + recipes + guide), AST architecture guard, `design-sources.mjs`, `check:ui` (612 contrast + CSS layer + dead CSS + catalog) |
| **Shared UI sources** | `checks/design-sources.mjs` + `guide:build` + `web-guide-shell.cjs` | End-to-end Vite guide build and live Chromium shell verification |
| **WebKit interactions** | `web-otp-motion.cjs` + `web-spring-dropdown-motion.cjs` | Real macOS WebKit interaction & motion verification |

### 4.3 Remediation-Injecting Diagnostics
Every custom guard (`checks/architecture.mjs`, `checks/docs-hygiene.mjs`, `scripts/sdk/check-ui.mjs`) MUST format failures with:

1. **Exact Location & Rule:** `<file>:<line>` (or `<file> [<rule>]`) and concise statement of the violated invariant.
2. **Actionable Fix (`HOW TO FIX:`):** Concrete structural repair guidance (never advising rule suppression).
3. **Canonical Pointer:** Explicit reference to `docs/engineering/standards.md`.
