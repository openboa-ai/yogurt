# Engineering Standards

This document binds Yogurt's concrete repository boundaries, executable gates, scoped exceptions, and pre-flight verification workflow downstream of the repository's governing stack: [`TASTE.md`](../../TASTE.md) → [`WHITEPAPER.md`](../../WHITEPAPER.md) → [`PRINCIPLES.md`](../../PRINCIPLES.md) → [`AGENTS.md`](../../AGENTS.md). Concrete compiler and linter flags live authoritatively in `tsconfig.json`, `tsconfig.workspace.json`, and `biome.json`—never duplicated line-by-line here.

---

## 1. System Architecture & Design-System Invariants

### 1.1 Single Authoritative Source vs. Derived Outputs *(Principles 1, 2)*
1. **Token & Catalog Sources of Truth:** `design/tokens/brand.json` (primitives), `design/tokens/ui.json` (semantic roles, materials, densities, contrast overrides, motion, typography, elevation), `catalog/*.json`, and `design/content/*.json` are the sole editable sources of truth.
2. **Generated Artifacts (Never Hand-Edited):** `design/styles/tokens.css`, `design/styles/ui-tokens.css`, `design/styles/tailwind-theme.css`, `design/tokens/tokens.dtcg.json`, `design/tokens/native/*`, `packages/web/src/index.ts`, `packages/web/src/entries/*.ts`, `packages/web/src/foundation/words.ts`, `packages/web/src/foundation/motion-cells.ts`, `packages/web/src/identity/{art-data,agent-motion-data}.ts`, `registry/*.json`, and `apps/guide/generated/*` MUST be regenerated exclusively by repository scripts (`npm run tokens`, `npm run build`, `npm run gallery`) and verified fresh via `npm run check:tokens`.
3. **One Owner per Interaction:** Shared React controls live in `packages/web/src`. Reusable compositions live in `packages/recipes`. The guide (`apps/guide`), templates, and examples are consumers of the public SDK entries and MUST NOT duplicate control styling, focus management, or internal private imports.

### 1.2 Strict Acyclic 4-Layer SDK Topology *(Principles 1, 3)*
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

- **Forbidden Reverse & Sibling Edges:** `foundation/` has zero internal layer imports; `controls/` and `identity/` import `foundation/` only; `patterns/` never imports public entry barrels; zero circular imports anywhere in `packages/web/src/`.
- **Public Consumer Boundary:** `packages/recipes/**` and hosted guide surfaces under `apps/guide/**` MUST import Yogurt components through public `@openboa/yogurt` / `@openboa/yogurt/*` package entries, never reaching into private `packages/web/src/{foundation,controls,identity,patterns}/*` paths.

### 1.3 Pure Imports, Host Authority Separation & CSS Cascade *(Principles 3, 4)*
1. **Pure JS/TS Imports:** Library modules under `packages/web/src/` MUST remain free of import-time side effects (`package.json` `sideEffects` permits CSS and guide assets only). Module top-level code MUST NOT mutate `document`, register global `window` listeners, or perform network/storage I/O.
2. **Host Authority Separation:** Controls present state, keyboard navigation, focus management, and accessible announcements; consuming hosts own routing, permissions, persistence, and command commitment. Async confirmation controls (`HoldButton`, `ConfirmDialog`) MUST NOT display completion before the host action resolves.
3. **Layered CSS & Token Integrity:** All component stylesheets live inside Yogurt's 6-sublayer cascade (`@layer theme, base, components, utilities;` and `theme.yg, components.ui-sdk, components.yg-base, components.yg, components.yg-patterns, utilities.yg;`). Tier 2 Core (`core.css`) MUST remain free of Tier 3 Agent-Kit styles (`agent-kit.css`). All font roles enforce an integer `>= 11px` floor, zero `overflow-wrap: anywhere`, zero dead CSS from retired controls, and WCAG AA contrast across Light/Dark and all materials (`neutral`, `paper`, `mist`).

### 1.4 Deliberately Omitted Ceremony & Scoped Exceptions *(Principle 8 & Force Collisions)*
- **Deliberately Omitted Ceremony:** Because Yogurt is a stateless design-token and React UI SDK without backend persistence, worker leases, or multi-tenant storage, it deliberately omits distributed fencing tokens, transactional outboxes, crash-only process supervision, and multi-cell partitioning. Likewise, the small Python CI helpers (`.github/scripts/*.py`) remain stdlib-only and verified via `run_required_tests.py` without adding a separate Python linter/typecheck stack.
- **No Blunt File LOC Ceilings:** Yogurt refuses arbitrary per-file line-count quotas. Cohesion is governed by function-level cognitive complexity in `biome.json`, strict 4-layer acyclic boundaries in `checks/architecture.mjs`, and typed `cssVars()` helpers.
- **Upstream-Gated `exactOptionalPropertyTypes`:** `tsconfig.json` and `tsconfig.workspace.json` omit `exactOptionalPropertyTypes` solely because upstream headless primitive typings (`@ui-sdk/react` `PartProps` combined with `@types/react` HTML attribute spreads) omit `| undefined` on optional props, which would otherwise force unsafe type assertions at dozens of wrapper boundaries. **Re-enable trigger:** enable `exactOptionalPropertyTypes: true` once `@ui-sdk/react` publishes `exactOptionalPropertyTypes`-compatible declarations.
- **WCAG 2.1.1 Scrollable-Region `tabIndex={0}` Override (`biome.json`):** `packages/web/src/controls/data.tsx` (`Table`), `packages/web/src/patterns/legacy-chat.tsx` (`Transcript`), and `packages/web/src/patterns/editorial.tsx` (`CodeBlock`) render CSS `overflow: auto` scroll containers (`<section className="yg-table-scroll" tabIndex={0}>`, `<section className="yg-scroll" tabIndex={0}>`, and `<pre tabIndex={0}>`) that require `tabIndex={0}` under WCAG 2.1.1 (`scrollable-region-focusable`) so keyboard users can focus and scroll overflowing tables, transcripts, and code blocks. Because static JSX linting cannot detect CSS overflow, `noNoninteractiveTabindex` is scoped off strictly for those three files and verified in Chromium by `checks/web-data-long-content.cjs` and `checks/web-conversation-media-layout.cjs`. **Removal trigger:** remove the override if Biome adds CSS-aware scrollable-region detection or these containers migrate to a headless scroll-region primitive.
- **DOM-Synchronization `useLayoutEffect` Allowlist (`checks/architecture.mjs`):** Pure foundation, recipe, and guide presentation modules forbid both `useEffect()` and `useLayoutEffect()`. Only two dedicated DOM-synchronization files are permitted to use `useLayoutEffect()` (while still forbidding `useEffect()`): `packages/web/src/foundation/ink-arrival.tsx` (pre-paint `<canvas>` surface measurement shared by `controls/` and `patterns/`) and `packages/recipes/agent-workspace/web.tsx` (programmatic `[data-agent-heading]` focus transfer on agent switch). **Removal trigger:** remove `agent-workspace/web.tsx` if heading focus moves into a shared SDK focus primitive.
- **External CLI & Optional Maintainer Rasterizer (`knip.json`):** `knip.json` ignores the external `codex` CLI binary (invoked by opt-in adoption/eval harnesses under `checks/evals/` and `checks/plugin-{adoption,catalog}.mjs`) and the optional local `sharp` dependency used only by `scripts/brand/rasterize-emoji.cjs`.
- **Scoped Exception Protocol:** Any temporary deviation from a standard or gate MUST record (1) exact bounded file/export scope, (2) technical rationale, (3) compensating verification preserving runtime/accessibility safety, and (4) a concrete removal or burn-down trigger. Undocumented suppressions or permanent bypasses are prohibited.

---

## 2. Authoritative Executable Gate Map *(Principles 6, 7)*

Exact compiler options, Biome rules, and exclusions live exclusively in their executable configs (`tsconfig.json`, `tsconfig.workspace.json`, `biome.json`, `knip.json`):

- **Formatting & Linting (`biome.json`):** Single-toolchain `@biomejs/biome` formatting, import sorting, React hook safety, type-aware async safety (`noFloatingPromises`, `noMisusedPromises`), accessibility (`a11y`), security (`noBlankTarget`, `noDangerouslySetInnerHtml`), style (`noEnum`, `noDefaultExport`), complexity bounds, and strict lint checks across authored TS/TSX/JS/MJS/CJS (`packages/web/src`, `packages/recipes`, `apps/guide`, `plugins`, `scripts`, `bin`, `checks`), excluding generated outputs, CSS (owned by `scripts/sdk/check-ui.mjs`), and Markdown (owned by `checks/docs-hygiene.mjs`).
- **Workspace-Wide Hardened TypeScript (`tsconfig.json` + `tsconfig.workspace.json`):** Strict type checking covering the published SDK (`packages/web/src`) and in-repo consumers (`packages/recipes`, `apps/guide`).
- **Dead Code, Export & Dependency Guard (`knip.json`):** `npm run check:dead` (`knip`) verifies zero dead files, unused internal exports, or unlisted dependencies across SDK, recipes, guide, CLI, plugins, scripts, and checks.
- **AST Architecture Fitness Guard (`checks/architecture.mjs`):** Built on Node's `node:test` and the TypeScript Compiler API (zero extra test-runner dependencies). Enforces structural invariants Biome cannot check: the 4-layer acyclic SDK DAG, public consumer imports, zero inline suppression directives (`@ts-*`, `biome-ignore`, `eslint-disable`), zero unsafe type assertions (`as Type` / `<Type>expr`) and zero untyped `Record<string, unknown>` across SDK, recipes, and guide, CSS-variable-only JSX inline styles (including conditional, logical, and non-null expressions), pure SDK imports, zero direct `fetch()`, centralized guide routing (`apps/guide/routing.ts`), and zero `useEffect()`/`useLayoutEffect()` imports or calls in pure foundation, recipe, and guide view modules.
- **Evergreen Documentation & Governance Hygiene (`checks/docs-hygiene.mjs`):** Verifies required canonical governing files (`TASTE.md`, `WHITEPAPER.md` with no starter draft callout, `PRINCIPLES.md`, `DESIGN.md`, `AGENTS.md`, `docs/README.md`), zero broken local Markdown links/anchors across the repository, and zero private workspace path leaks.

---

## 3. Single-Command Pre-Flight, CI Parity & Remediation Diagnostics

### 3.1 Local Pre-Flight (`scripts/verify.mjs`)
Contributors and coding agents run one command before committing or pushing:

```sh
# Fast pre-flight (~10s): docs & governance hygiene, token freshness, Biome format/lint,
# hardened TypeScript (SDK + recipes + guide), AST architecture guard, knip dead-export guard,
# design-sources, CLI/plugin/eval contract tests, UI tokens/contrast/layers, and CI Python tests
npm run verify

# Full pre-flight (mirrors PR-blocking CI + full browser regression matrix):
npm run verify:all
```

### 3.2 Mechanical CI Gate Summary (`.github/workflows/repository.yml`)

| Job | Command / Gate | Enforced Scope |
|---|---|---|
| **Contribution names** | `run_required_tests.py` + `check_conventions.py` | Branch/PR Conventional Commits + `.github/scripts` Python tests |
| **Repository hygiene** | `check_pr_budget.py` + `git diff --check` + `actionlint` + `zizmor` + `gitleaks` | Small-batch PR budget, whitespace hygiene, workflow syntax & security, secret scanning |
| **OSV vulnerability scan** | `osv-scanner` (`pull_request` + `push` to `main`) | Lockfile vulnerability scanning across workspace manifests |
| **Code quality and architecture** | `npm run verify` + `npm run build` freshness check | Docs/governance hygiene, token parity, Biome v2 (`plugins/**` + async safety), hardened `tsc`, AST guard, `knip`, `design-sources.mjs`, CLI/plugin/eval contract tests, `check:ui`, and `dist/`+`registry/` freshness |
| **Shared UI sources** | `checks/design-sources.mjs` + `guide:build` + `web-guide-shell.cjs` + `npm run check:web:ci` | End-to-end Vite guide build, live Chromium guide shell, and core Yogurt 2.0 Chromium regression suite |
| **WebKit interactions** | `web-otp-motion.cjs` + `web-spring-dropdown-motion.cjs` | Real macOS WebKit interaction & motion verification |

### 3.3 Remediation-Injecting Diagnostics
Every custom architecture guard (`checks/architecture.mjs`) MUST format failures using the self-teaching template from the managed TypeScript contract in `AGENTS.md`:

```text
<file>:<line>: [Principle #N] <exact violation> -> HOW TO FIX: <concrete structural repair> See docs/engineering/standards.md.
```
