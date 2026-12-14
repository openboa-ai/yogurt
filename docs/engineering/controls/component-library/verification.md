# Local SDK verification

## Web 2.0 control and motion review

The Yogurt 2.0 package (`@openboa/yogurt@2.0.0`) is verified through the public React exports, split Tier-2/Tier-3 stylesheets (`core.css`, `agent-kit.css`, `styles.css`), and deterministic Chromium/WebKit suites covering the [web motion rules](../../../motion.md).

| Target | Verification scope |
| --- | --- |
| Automated gate (`npm run verify`) | Evergreen docs hygiene, multi-target token freshness, Biome format/lint, strict TypeScript (`tsconfig.json` + `tsconfig.workspace.json`), 4-layer AST architecture guard, Knip dead-code/dependency audit, design-source contract tests, SDK package build (`packages/web/dist/`), CLI/plugin/eval suites, UI token/contrast/Tier-2 CSS isolation guard, and `.github/scripts` control tests. |
| Playwright domain suite (`npm run test:e2e`) | Consolidated `@playwright/test` specs (`checks/specs/*.spec.mjs`) covering 3-material × 2-appearance Z-axis, 3-density + 11px floor, high contrast, market polarity, Tailwind `@layer` cascade, focus-visible ring/contrast/forced-colors, Top Layer `ToastViewport`/`ActivityIsland`/`ConfirmDialog`, `MarkdownView` XSS sanitization, `DiffViewer` binary/Split, async `HoldButton`, `CommandBar` coarse touch, `ArtifactLibrary` shutters, and hosted guide invariants. |
| CI Chromium matrix (`npm run check:web:ci`) | Yogurt 2.0 Atelier 10 components (Day & Night), honesty/fencing/accessibility invariants, Agent-Native 4-moment suite, SDK P1/P2 contracts & parser bounds, and live Studio workspace interactions. |
| Hosted guide (`npm run guide:build && node checks/web-guide-shell.cjs`) | Vite React guide shell, route aliases, appearance persistence, pattern navigation, and index scrolling. |
| Full gallery (`npm run verify:all`) | On-demand offline galleries (`npm run gallery:all`) covering 94 component entries and 14 editable blocks across light/dark, desktop/narrow touch, reduced motion, and interrupted motion in Chromium. |
| WebKit interactions | Dedicated WebKit OTP and dropdown checks (`npm run build && npm run gallery -- --motion-patterns && node checks/web-otp-motion.cjs webkit && node checks/web-spring-dropdown-motion.cjs webkit`). |

Consumer adoption and native controls require their own target observations.

## Native code field focus and shared source checks

The shared token pipeline generates CSS tokens, Tailwind v4 `@theme`, W3C DTCG JSON, and macOS native surface artifacts (`YogurtSurfaceTokens.h` and `macos-surfaces.json`) from a single source in `design/tokens/`. Native focus and desktop WebView visual behavior are verified in the consuming app host alongside the shared source checks.

## Shared UI sources

Design tokens, component definitions, and catalog entries share one source of truth:

- Editing a token in `design/tokens/` propagates cleanly across `design/styles/tokens.css`, `design/styles/ui-tokens.css`, `design/styles/tailwind-theme.css`, `design/tokens/tokens.dtcg.json`, and `design/tokens/native/` (`npm run check:tokens` + `checks/design-sources.mjs`).
- All 94 public React entry points and 14 editable recipes resolve from `packages/web/src/` and `packages/recipes/`, keeping Tier-2 Core (`core.css`) free of Tier-3 Agent-Kit CSS selectors (`npm run check:ui`).
- Consumers bind bare semantic roles (`var(--yg-...)`) without hardcoded color fallbacks and verify project hygiene with `yogurt check`. Historical pre-2.0 (`0.1.0-local.*`) screenshot captures are preserved in Git history rather than packaged in the SDK tarball.
