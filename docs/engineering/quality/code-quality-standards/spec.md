# Yogurt Code Quality & Engineering Standards Specification

## 1. Intent & Scope

Establish Yogurt's canonical Tier 2 engineering standards and mechanical quality gates so every subsequent design-system, component, token, and motion evolution ships on top of a zero-lint, strictly typed, architecturally enforced foundation.

This change owns:
1. **Four-Layer Governance Alignment:** Establish `WHITEPAPER.md`, sync `PRINCIPLES.md`, materialize the managed TypeScript coding contract (`<!-- coding:typescript:managed:start/end -->`) and strict precedence hierarchy in `AGENTS.md`, align `.github/PULL_REQUEST_TEMPLATE.md`, `README.md`, and `CONTRIBUTING.md`, and author `docs/engineering/standards.md` as Yogurt's single repository-binding standard.
2. **Atomic-Floor Formatting & Linting:** Adopt `@biomejs/biome@2.6.10` (1 new `devDependency`, zero ESLint/Prettier sprawl) with strict zero-tolerance formatting and linting across `packages/web/src/**`, `packages/recipes/**`, `apps/guide/**`, `scripts/**`, `bin/**`, and `checks/**`.
3. **Workspace-Wide Hardened TypeScript:** Harden `tsconfig.json` (including `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, `noImplicitOverride`, `noImplicitReturns`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `isolatedModules`) and add `tsconfig.workspace.json` covering `packages/recipes/**` and `apps/guide/**`, fixing all surfaced real defects and type errors to zero.
4. **AST Architecture & Governance Hygiene Guards:** Add `checks/architecture.mjs` (4-layer acyclic SDK DAG, public consumer import boundary, pure SDK imports, zero escape hatches, zero `as Type` assertions and zero `Record<string, unknown>` across SDK/recipes/guide, CSS-variable-only JSX inline styles via `cssVars()`, zero direct `fetch()`, centralized guide routing in `apps/guide/routing.ts`, pure-presentation `useEffect` isolation, and `[Principle #N] ... -> HOW TO FIX:` diagnostics) and `checks/docs-hygiene.mjs` (required canonical governing docs, `WHITEPAPER.md` founder-gate check, broken local Markdown links/anchors).
5. **Single-Command Pre-Flight & CI Parity:** Add `scripts/verify.mjs` (`--fast` / `--all`, exposed via `npm run verify` and `npm run verify:all`) and wire the fast quality gate into `.github/workflows/repository.yml` as a prerequisite of **Required CI**.

---

## 2. Authority & Data Boundaries

- **Authoritative Sources:** `docs/engineering/standards.md`, `biome.json`, `tsconfig.json`, `tsconfig.workspace.json`, `checks/architecture.mjs`, `checks/docs-hygiene.mjs`, `scripts/verify.mjs`, and `.github/workflows/repository.yml`.
- **Generated Files:** Generated SDK files (`packages/web/src/index.ts`, `packages/web/src/entries/*.ts`, `packages/web/src/foundation/words.ts`, `packages/web/src/identity/{art-data,agent-family-data,agent-motion-data,avatar-pose-data}.ts`, `design/styles/{tokens,ui-tokens,tailwind-theme}.css`, `design/tokens/{tokens.dtcg.json,native/*}`, `registry/*.json`, `apps/guide/generated/*`) remain owned by their generator scripts and are excluded from Biome formatting overrides while remaining valid under hardened `tsc`.
- **Consumer Compatibility:** Zero breaking changes to `@openboa/yogurt` public exports, component IDs, CSS token names, or catalog schemas. Adding the internal/utility `cssVars` helper in `foundation` preserves full backward compatibility.

---

## 3. Allowed & Prohibited Behavior

### Allowed
- Narrowing runtime DOM targets via `instanceof HTMLElement` / `instanceof Element` and typed index checks for `noUncheckedIndexedAccess`.
- Converting dynamic CSS custom-property inline styles (`style={{ "--yg-*": v } as CSSProperties}`) to a typed `cssVars()` helper in `packages/web/src/foundation/foundation.tsx`.
- Converting guide lazy route pages under `apps/guide/vite/**` to named exports wrapped for `React.lazy` so all authored TSX components satisfy `noDefaultExport`.
- Scoped Biome overrides strictly for tool configs requiring default exports (`apps/guide/vite.config.mjs`) and test/check harnesses under `checks/**` (`noExcessiveCognitiveComplexity`, `noNonNullAssertion`).

### Prohibited
- Weakening existing design-system checks (`check:tokens`, `check:ui`, `design-sources.mjs`, `check:agents`, `check:web`).
- Silencing type or lint errors with `@ts-ignore`, `@ts-expect-error`, `any`, or undocumented Biome suppression comments (`biome-ignore`) instead of fixing the root cause.
- Introducing blunt file-level LOC caps or fracturing cohesive component modules into shallow pass-through files.
- Changing visible runtime behavior or breaking consumer props (fixing genuinely broken dead props / invalid spacing values in `apps/guide` examples is required and verified in Chromium).

---

## 4. Lifecycle Failures, Compatibility & Recovery

- **Stale Generated Outputs:** `scripts/verify.mjs` checks token freshness (`npm run check:tokens`) before typechecking so stale generated outputs fail fast with actionable regeneration commands.
- **Step Timeouts & Bounded Execution:** Every subprocess spawned by `scripts/verify.mjs` carries an explicit timeout and returns deterministic non-zero exit codes on missing commands, timeouts, or failed assertions.
- **Zero Ratchet Debt Target:** All hardened TypeScript, Biome, AST architecture, and doc hygiene violations are burned to zero rather than carried forward as permanent ratchet debt.

---

## 5. Requirement-Linked Acceptance Evidence

1. **Standards & Doc Parity:** `docs/engineering/standards.md` exists, links cleanly from `AGENTS.md`, `CONTRIBUTING.md`, and `docs/design-system-rules.md`, and passes `node checks/docs-hygiene.mjs` with zero broken links or anchors.
2. **Biome Zero-Tolerance:** `npm run lint` (`biome check`) passes with `0` errors and `0` warnings across all covered authored TS/TSX/JS/MJS/CJS files.
3. **Workspace Hardened TypeScript:** `npm run typecheck` passes with `0` errors across `packages/web/src`, `packages/recipes`, and `apps/guide` (including fixing surfaced dead props, invalid `GapStep` values, missing `RadioGroup` callbacks, and broken token casts in `apps/guide`).
4. **AST Architecture Guard:** `node --test checks/architecture.mjs` passes with `0` violations AND includes negative self-tests proving that layer reversals, private imports, escape hatches, top-level DOM side effects, and missing `HOW TO FIX:` diagnostics fail closed.
5. **Single-Command Pre-Flight & Full Regression:** `npm run verify` (`--fast`) passes in seconds; `npm run verify:all` (`--all` including `npm run build`, `guide:build`, `check:agents`, `check:web`, `web-guide-shell.cjs`, `web-template-gallery.cjs`) passes completely; Python repo-control tests and `git diff --check` pass cleanly.
6. **CI Parity:** `.github/workflows/repository.yml` runs `npm run verify` in a dedicated `quality` job required by `Required CI`, and passes `actionlint`.
