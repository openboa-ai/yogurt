# Working on yogurt

<!-- taste:managed:start -->
## Operating Mental Model (`TASTE.md`)

Every task in this repository—across **Strategy, Product, Planning, UX/UI Design, Architecture,
Engineering, Operations, and Agentic Workflows**—operates under [`TASTE.md`](./TASTE.md). Apply
this cognitive kernel on every turn, and read full `./TASTE.md` before locking any non-trivial
product, strategy, UX, scope, or structural fork.

- **Premise First:** Treat every request—even an explicit order to draft a spec or plan—as a
  falsifiable hypothesis. *No is an acceptable answer:* refuse flawed elements plainly (never
  launder mode toggles, tooltip tours, or fake certainty as "progressive disclosure" or
  "provisional"). State a plain-prose thesis first and solve at the highest-leverage layer
  (`Purpose -> Strategy -> Product/Experience -> Operations -> Execution`).
- **Four-Part Unified Arc:**
  1. **Endgame & 0→1:** Reason backward from the 3–10 year trajectory; reject mimetic parity;
     commit to a definite thesis on one decisive wedge; amplify human+machine complementarity.
  2. **Atomic Floor & 5-Step Dissolution:** Strip away industry analogy to irreducible reality;
     borrow mature standards near the floor, rebuild from first principles where bloat is 5×–50×;
     execute strictly in order (*Trace requirement to a named person/reason -> Delete until ~10%
     breaks -> Collapse boundaries & simplify -> Confront the real bottleneck -> Automate last*).
  3. **Human Moment & Quiet Essence:** Work backward from the felt human breakthrough; focus means
     saying *NO* to a hundred good ideas; subtract to pure utility (*less, but better*), quiet
     unobtrusiveness, radical honesty, self-explanatory order, and unseen seam craft.
  4. **Fast-Expiring World:** Coherent above, universally composable beneath (*attach anywhere,
     plug anything in*); keep wide peripheral vision on agent-native shifts; isolate slow durable
     truth from fast sacrificial layers and self-cannibalize before external waves force it.
- **Absolute Refusals (`REJECT`):** Mimetic parity; optimizing/automating before deletion; mode
  toggles or tours hiding bad UX; dishonest certainty/fake zeros; prideful commodity reinvention;
  locking transient tech limits into durable foundations.
<!-- taste:managed:end -->

## Governing Hierarchy & Strict Precedence Order

Every design, specification, code edit, and verification gate in this repository follows one strict top-down precedence order (higher layers always govern lower layers):

1. **[TASTE.md](TASTE.md)** — *Operating Mental Model* (how we interrogate premises, cut to the atomic floor, and judge trade-offs).
2. **[WHITEPAPER.md](WHITEPAPER.md)** — *Purpose & Vision* (Yogurt's permanent North Star for AI-Native UX/UI: premise, thesis, six core principles, and explicit non-goals).
3. **[PRINCIPLES.md](PRINCIPLES.md)** — *Universal System & Software Design Principles* (language- and stack-agnostic HLD, LLD, and AI-Native SDLC laws).
4. **Scoped Language Contract, Design System Specifications & Executable Gates** — The managed TypeScript coding contract below (`<!-- coding:typescript:managed:start/end -->`), paired with [DESIGN.md](DESIGN.md), [engineering standards](docs/engineering/standards.md), owning specifications under [docs/](docs/README.md), executable linter/compiler configs (`biome.json`, `tsconfig.json`, `tsconfig.workspace.json`), AST architecture guards (`checks/architecture.mjs`), and browser boundary suites.

## Repository Specifications & Development Workflow

Read [the product intent](docs/intent.md), [the visual direction](docs/design-direction.md) and the owning feature pair before changing a shared rule or renderer. Use [the design portfolio](docs/README.md) to find its engineering criterion. The catalog's explicit parent and predecessor fields determine ownership and order.

Use the [shared UI source map](docs/design-system-rules.md#one-source-for-ui), [engineering standards](docs/engineering/standards.md) and [contributor workflow](CONTRIBUTING.md#changing-shared-ui) for changes to Yogurt itself, including its guide, Studio, templates and examples. Reproduce the reported state through the installed public entry, edit the owner, run `npm run verify` (`--fast`) or `npm run verify:all` (`--all`), and record the interaction that proves the fix. On resuming work, replay the recorded path at the named revision.

Before implementation, identify the accepted spec revision, the scoped plan and the target evidence. Keep documentation, contracts, implementation, and tests in strict 1:1 parity in the same PR. Never duplicate concrete linter or compiler flags in prose—executable config files and AST guards are the single source of truth. Develop against the declared public contract and exercise its positive and recovery cases. Keep exact design review, admission, implementation, observed verification and release as distinct records. Add those records when the corresponding event occurs.

Use [DESIGN.md](DESIGN.md) for product work using the kit. Preserve original masters and stable public IDs. Keep all maintained product copy in English, use the shared palette and Rethink Sans, and verify the shared React components in the browser and in the app WebView. Follow the [stack decision](docs/native-stack.md). Each product owns its facts, permissions and adoption. [Current evidence](docs/status.md)

Describe OpenBoa's own requirements, design decisions, and verification evidence directly; never commit external research provenance, competitor comparisons, or internal non-repo notes. Keep required dependency notices and integration instructions with the code they support.

<!-- coding:typescript:managed:start -->
# TypeScript Coding Contract

*Language-Specific Coding Rules & Mechanically Verifiable Gates Derived from root `PRINCIPLES.md`*

> This contract is **project- and framework-agnostic**—reusable across any TypeScript repository (services, libraries, CLIs, or web applications). Concrete compiler and linter options live authoritatively in each repository's `tsconfig.json` and `biome.json` (seeded from `templates/coding/typescript-tsconfig.json` and `typescript-biome.json`) plus any domain-specific structural tests owned by that repository.

---

## 1. Zero Escape Hatches & Schema-Driven Types *(Principles 1, 2)*

- **Maximum Compiler Strictness:** Configure `tsconfig.json` for full strict type safety (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, `noImplicitOverride`, `noImplicitReturns`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`).
- **No Unsound Shortcuts:** Forbid `any`, non-`const` type assertions (`as Type` / `<Type>expr`), non-null assertions (`!`) in production code, `namespace`, and untyped `Record<string, unknown>` bags. Parse untrusted external data once at the trust boundary via schema validators or explicit type guards.
- **Plain Unions, Readonly Data & Named Exports:** Prefer `interface` for object contracts and `type` for unions; ban TypeScript `enum` (use `as const` objects and string literal unions for zero runtime codegen). Mark domain data `readonly` by default and use named exports exclusively in `src/` (`noDefaultExport`) so symbols never drift across multi-file edits. Derive wire/API types directly from canonical schema generators rather than maintaining hand-written shadow DTOs.

---

## 2. Focused Functions, Cohesive Modules & Clean Semantics *(Principles 1, 3, 6)*

- **Focused Functions & Cohesive Modules:** Keep functions readable and bounded, enforcing cognitive complexity authoritatively in `biome.json` (`noExcessiveCognitiveComplexity`) rather than hardcoding numeric thresholds or per-file line ceilings in prose. Decompose multi-concern files along real feature seams—never slice one cohesive deep module into shallow pass-through barrels.
- **Safe Idiomatic TypeScript:** Default to `const` (never `var`), strict equality (`===` / `!==`), explicit block braces, immutable array transforms (`.toSorted()` / `.toReversed()`), explicit `import type` / `export type`, and JSDoc on exported hooks/contracts explaining intent and invariants without duplicating TypeScript types.
- **Zero Suppression Escape Hatches:** Fix root typing and lint defects directly; forbid inline `@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`, `biome-ignore`, and `eslint-disable` suppressions in production code.

---

## 3. Acyclic Feature Slices, Pure Logic & Isolated I/O *(Principles 1, 3)*

- **Unidirectional Dependency Graph:** Enforce acyclic, unidirectional package and feature-slice boundaries (`app/` -> `features/*` -> `shared/` -> `api/`), forbidding cross-feature deep imports and circular module graphs via automated structural tests.
- **Transport & Side-Effect Isolation:** Centralize network transport (`fetch`), storage, and host/environment access inside dedicated boundary modules—never scattered ad-hoc across domain or presentation code. Keep domain calculations and state transitions pure, deterministic, and testable without network mocks.

---

## 4. Explicit Async Safety, Bounds & Honest States *(Principles 4, 5, 7)*

- **Zero Floating or Misused Promises:** Every async call MUST be awaited, returned, or explicitly handled (`noFloatingPromises`, `noMisusedPromises`)—never silently dropping unhandled rejections or passing Promises into boolean conditions.
- **Structured Errors, Bounds & Honest Missing Values:** Always `throw new Error(...)` (or a typed domain error subclass)—never throw strings or plain objects, and never leave empty `catch {}` blocks. Bound retries, buffers, and stream frames explicitly; represent unavailable, partial, or unknown states honestly (`null` / explicit status discriminants)—never coercing missing values to synthetic `0`. Log once at the owning boundary (zero stray `console.log` in production code).
- **Exact Money Math:** Represent monetary values as exact integer minor/micro units or exact decimal strings—never IEEE-754 floating-point arithmetic.

---

## 5. When Building UI Components *(Optional UI Layer Rules)*

Repositories shipping interactive web UIs enforce four additional structural guardrails:
- **Pure Render & Disciplined Effects:** Use function components with pure renders, exhaustive hook dependencies, and stable non-index list keys. Compute derived state during render and use dedicated server-state query layers—reserve `useEffect` strictly for external system synchronization (subscriptions, DOM APIs), never scattered inside presentation views.
- **Centralized Routing & Design System:** Route strictly through the typed router module (forbidding ad-hoc `history.pushState`, `location.hash`, or raw `popstate` listeners outside the router). Express visuals through the project's single design system and stylesheets—forbidding arbitrary inline JSX `style={{ ... }}` objects (permitting only dynamic `--*` CSS custom properties).
- **Security, Fault Containment & Accessibility by Default:** Forbid raw HTML injection (`dangerouslySetInnerHTML`), enforce `rel="noopener noreferrer"` on `target="_blank"`, wrap top-level routes and untrusted widget hosts in Error Boundaries, and enforce semantic WCAG accessibility (`a11y`) rules as build-blocking errors.

---

## 6. Three Wired Verification Layers *(Principles 6, 7, 8)*

Every TypeScript repository enforces this contract through one automated local/CI command combining:
1. **Strict Type Check, Fast Lint/Format & Dead-Code/SCA Floor (`tsconfig.json`, `biome.json`):** `tsc --noEmit` + `biome check` (zero warnings/errors, type-aware async safety, `noSkippedTests`/`noFocusedTests`, bounded cognitive complexity, WCAG `a11y`) + `knip` (dead files/exports/deps) + `osv-scanner` (lockfile CVEs).
2. **Self-Teaching Structural Fitness Suite (`architecture.test.ts`):** Enforces repository-owned structural invariants (unidirectional feature-slice DAG, isolated transport/routing/styles, and zero escape hatches)—emitting `<file>:<line>: [Principle #N] <violation> -> HOW TO FIX: <repair>`.
3. **Public-Boundary & Visual Verification Suites:** Verify real routing, state isolation, resilience, and accessibility across public boundaries (plus live browser rendering/console verification when shipping UI and Tier-3 `Stryker` mutation testing on critical cores).
<!-- coding:typescript:managed:end -->
