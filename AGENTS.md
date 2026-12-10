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
2. **[WHITEPAPER.md](WHITEPAPER.md)** — *Purpose & Vision* (Yogurt's permanent North Star for AI-Native UX/UI: premise, thesis, five core principles, and explicit non-goals).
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

> This contract is **project- and framework-agnostic**—reusable across any TypeScript repository (services, libraries, CLIs, or web applications). Concrete compiler and linter flags live authoritatively in each repository's `tsconfig.json`, linter config, and AST fitness tests—never duplicated line-by-line in prose.

---

## 1. Zero Escape Hatches & Schema-Driven Types *(Principles 1, 2)*

- **Maximum Compiler Strictness:** Configure `tsconfig.json` for full strict type safety—covering checked indexed access, exact optional properties, explicit type-only imports, erasable runtime syntax, and explicit method overrides—keeping exact compiler options solely in `tsconfig.json`.
- **No Unsound Shortcuts:** Forbid `any`, non-`const` type assertions (`as Type` / `<Type>expr`), non-null assertions (`!`) in production code, and untyped `Record<string, unknown>` bags. Parse untrusted external data once at the boundary via schema validators or explicit type guards.
- **Plain Unions & Named Exports:** Use `as const` objects and discriminated string literal unions instead of `enum`. Use named exports exclusively (enforced in the linter config) so symbols never drift across multi-file or multi-agent edits. Derive wire/API types directly from canonical schema generators rather than maintaining hand-written shadow DTOs.

---

## 2. Acyclic Layers, Pure Logic & Isolated I/O *(Principles 1, 3)*

- **Unidirectional Dependency Graph:** Enforce acyclic, unidirectional package and layer boundaries mechanically via AST fitness tests, preventing cross-domain deep imports and circular module graphs.
- **Transport & Side-Effect Isolation:** Centralize network transport (`fetch`), storage, and host/environment access inside dedicated boundary modules—never scattered ad-hoc across domain or presentation code. Keep domain calculations and state transitions pure, deterministic, and testable without I/O mocks.

---

## 3. Explicit Async Safety, Bounds & Honest States *(Principles 4, 5, 7)*

- **Zero Floating Promises:** Every async call MUST be awaited, returned, or explicitly handled—never silently dropping unhandled rejections.
- **Explicit Bounds & Honest Missing Values:** Bound retries, buffers, and stream frames explicitly; render or propagate unavailable, partial, or unknown states honestly (`null` / explicit status discriminants)—never coercing missing values to synthetic `0` or swallowing errors in empty `catch` blocks. Log once at the owning boundary.
- **Exact Money Math:** Represent monetary values as exact integer minor/micro units or exact decimal strings—never IEEE-754 floating-point arithmetic.

---

## 4. When Building UI Components *(Optional UI Layer Rules)*

Repositories shipping interactive web UIs apply four additional structural guardrails:
- **Derive During Render, Isolate Effects:** Never use `useEffect` for derived state or ad-hoc data fetching; compute derived values purely during render, use dedicated async query/state layers for server data, and confine genuine DOM/browser synchronization effects strictly to dedicated bridge hooks—never scattered inside presentation views.
- **Centralized Routing & Design System:** Route strictly through the typed router module (forbidding ad-hoc `history.pushState`, `location.hash`, or raw `popstate` listeners outside the router). Express visuals through the project's single design system and stylesheets—forbidding arbitrary inline JSX `style={{ ... }}` objects (permitting only dynamic `--*` CSS custom properties).
- **Security & Accessibility by Default:** Forbid raw HTML injection (`dangerouslySetInnerHTML`) and enforce semantic accessibility (`a11y`) rules as build-blocking errors.

---

## 5. Mechanized Verification & Rejected Bureaucracy *(Principles 6, 7, 8)*

Every TypeScript repository enforces this contract through one automated local/CI command combining:
1. **Strict Type Check + Fast Lint/Format (`tsconfig.json`, linter config):** Zero warnings/errors, bounded cognitive complexity, exhaustive hook/switch checks, async safety, and accessibility enforcement—with exact rules and thresholds defined solely in executable config files.
2. **Executable AST Architecture Fitness Suite (`architecture.test.ts`):** Enforces unidirectional import DAG, isolated transport/routing/effects, zero escape hatches, and zero permanent lint-debt ratchets. Every violation MUST emit a self-teaching diagnostic:
   `<file>:<line>: [Principle #N] <exact violation> -> HOW TO FIX: <concrete structural repair>`
3. **Public-Boundary Tests:** Verify real routing, state isolation, resilience, accessibility, and domain behavior across public boundaries—never coupling tests to private helper internals.

**Deliberately Rejected Bureaucracy:** Refuse arbitrary per-file line quotas, mandatory class/OOP wrappers around plain functions or data records, and permanent lint-debt ratchet files.
<!-- coding:typescript:managed:end -->
