# Design with yogurt

Start with what a person came to do. Yogurt gives them familiar controls, language and feedback across OpenBoa products. Your product decides what information to show, what the person is allowed to do and what actually happened. [Why Yogurt exists](docs/design-system-rules.md#why-yogurt-exists) · [Brand contract](catalog/brand.json)

## Compose screens

1. Find the task in your pinned catalog. Read the control's use, tier (`core` or `agent-kit`), companion parts, states and target support. Use its public default and pass the real labels, values and actions. For example, use a select to keep a chosen setting and an action menu to run a command. [Component inventory](catalog/components.json) · [Use the SDK](docs/using-yogurt.md)
2. Compose the screen from those parts. Use public slots for content and shared roles for spacing and type. An editable preset can supply a familiar arrangement. Keep the product's routing, permissions and effects in the host. [Sidebar composition](docs/sidebar.md) · [Editable blocks](catalog/blocks.json)
3. Exercise the result in context. For a card with an action menu, use the real label, open the menu by keyboard, dismiss it and check where focus returns. If the control fails, report its ID, pin, target, input and observed result to Yogurt. If the menu works and the wrong record opens, fix the host's callback. [Ownership and reuse](docs/design-system-rules.md#one-source-for-ui)

## Find the task

For desktop screens, start with the [screen composition guide](docs/screen-composition.md) and look up the chosen parts in the [component selection index](docs/component-composition.md).

| The person wants to… | Start here |
| --- | --- |
| Search a collection and return from a detail | `pattern.find-records` and the [collection browser recipe](docs/screen-composition.md#collections-and-detail) |
| Understand a record, its source and how current it is | `pattern.inspect-record` |
| Make a decision that changes something | `pattern.review-decision` |
| Find out what happened after a command was sent | `pattern.track-request` |
| Adjust preferences or save a group of changes | [Settings composition](docs/screen-composition.md#settings) |
| Read a conversation and respond in a workspace | [Conversation composition](docs/screen-composition.md#conversation-and-workspace) |

Run `node scripts/describe-pattern.mjs --list` from the installed SDK root. For example, `node scripts/describe-pattern.mjs pattern.review-decision web` returns the product inputs, parts, state rules, copy, keyboard behavior and acceptance examples. The selected target reports installed file availability alongside the documented support level. Record the chosen pattern IDs and the actual renderer evidence alongside the project's intent. [Pattern catalog](catalog/patterns.json)

## Carry the identity into a screen

- Use the Upright 9 company symbol (`slate.700` `#175174`) and its B2 signature where the company signs a surface. The Rethink Sans variable font serves every Latin text role (`heading: 520`, `ui: 500`, `body: 420`, `value: 540`, `wordmark: 700`), paired with metric-matched `"Yogurt CJK"` (`Pretendard Variable` Korean `unicode-range` with `size-adjust: 95%`, global `word-break: keep-all; overflow-wrap: break-word;`) and `"JetBrains Mono"` (`--boa-font-mono`, `--yg-font-mono-xs..lg`) for code, indices, identifiers, and tabular telemetry. Keep the 700 wordmark for the company nameplate. The food marks identify projects. A named agent uses its own face and silhouette. [Company signature](design/assets/logo/openboa-lockup.svg)
- Build on Yogurt `1.0.0` **Bidirectional Z-Axis Elevation & 2-Tier Architecture** with **zero CSS gradients**, **zero backdrop blur**, and **strict WCAG AA contrast**:
  1. **Bidirectional overhead-light Z-axis ladder**: Both Light and Dark modes follow the same overhead-light physical rule (darker = recessed `-Z`, lighter = raised `+Z`) with uniform CIE `L*` steps (`ΔL* 1.7..4.2`) across all three 15-stop neutral materials (`neutral`, `paper`, `mist`):
     - `neutral` Light: `#E2E2E7` (`z-groove`) → `#EBEBF0` (`z-recessed`) → `#F3F3F6` (`z-ground`) → `#FAFAFC` (`z-raised`) → `#FFFFFF` (`z-thumb` / `z-overlay`).
     - `neutral` Dark: `#0E0E11` (`z-groove`) → `#141418` (`z-recessed`) → `#1A1A1F` (`z-ground`) → `#212127` (`z-raised`) → `#28282F` (`z-thumb`) → `#303038` (`z-overlay`).
     - Mode-aware dark drop shadows + `1px` specular top lip lift floating overlays (`Dialog`, `ConfirmDialog`, `Sheet`, `Popover`, `ActionMenu`, `Toast`, `ActivityIsland`) cleanly in browser Top Layer, while subtle recessed grooves (`--yg-optical-recess`) and thumb relief (`--yg-optical-thumb`) articulate controls without visual noise.
  2. **Unified brand primary (`#2B729B`) & monochrome routine ink**: Logo `#175174` stays preserved at `slate.700` for brand marks; UI brand primary (`--yg-brand`, `--yg-action`, `--yg-focus-ring`, `--yg-signal-brand`) uses a single unified `slate.600` (`#2B729B`, `5.27:1` vs `#FFFFFF`) across Light and Dark modes (with `--yg-brand-ink` stepping to `slate.300` `#79B3D6` for AA small links in Dark). Everyday routine controls stay monochrome (`--yg-inverse` / `--yg-on-inverse`) so live `<AgentAvatar />` silhouettes, CVD-safe `--yg-chart-1..8`, and financial `--yg-delta-up/down/flat` (with `marketConvention="western" | "kr"`) read unmistakably.
  3. **Four orthogonal root axes & machined soft-square geometry**: `<Yogurt appearance material density contrast marketConvention>` separates appearance (`light` | `dark` | `auto`), material (`neutral` | `paper` | `mist`), density (`compact` | `default` | `comfortable` with strict `11px` integer font floor), contrast (`standard` | `high`), and market delta polarity (`western` | `kr`). Corner radii obey `{0, 4, 6, 8, 12, 16, 20, 999}px`.
  4. **2-Tier component architecture**: Tier 2 Core (`@openboa/yogurt` + `@openboa/yogurt/core.css`, 76 components) provides universal foundations, forms, navigation, overlays, feedback, and data primitives built on `@ui-sdk/react` and a built-in 56-glyph optical `Icon`. Tier 3 Agent-OS & Workbench Kit (`@openboa/yogurt/agent-kit` + `@openboa/yogurt/agent-kit.css`, 26 components) adds multi-agent orchestration (`AgentGlyph`, `AgentRelay`, `AgentMesh`, `TrajectoryGraph`, `CommandBar`, `ActivityIsland`, `HoldButton`, `TaskList`, `StreamingReply`, `ThinkingIndicator`, `MentionPicker`, `Composer`) and workbench inspectors (`DiffViewer`, `MarkdownView`). [Tokens](design/tokens/brand.json) · [UI roles and dimensions](design/tokens/ui.json) · [1.0 architecture spec](docs/engineering/foundations/yogurt-1-0-architecture/spec.md)
- Keep a product screen quiet enough to read at a glance using the curated `1.0.0` catalog (102 components: 76 core + 26 agent-kit, 14 recipes). Place status badges inline beside titles, isolate trailing edges for actions or timestamps, match control heights on horizontal rows, keep actions intrinsic-width, frame focused panels in cards, and preserve a single leading reading edge. [Screen composition](docs/screen-composition.md)
- Write clear product copy. Name the object and next action. A pending request can say “Request sent.” A verified result can name the effect. Keep the light touch for brand and project descriptions. Errors and permission messages should help someone recover. [Terms](design/content/terms.json)
- Use Yogurt's three canonical spring presets (`snappy`, `smooth`, `gentle`) and asymmetric motion timings (`press`, `indicator`, `layer`, `expand`, `settle`). Respect reduced motion, suppress mount fly-in on active indicators, and keep the final state and keyboard focus legible. [Motion catalog](catalog/motion.json)

## Match the target

Build with the public React package in Next.js or Vite. A desktop app loads the same React UI in a WebView and consumes the generated macOS native surface header (`@openboa/yogurt/native/YogurtSurfaceTokens.h`) so window chrome matches the WebView canvas with zero seam. Tailwind CSS v4 consumers can bind directly via `@openboa/yogurt/tailwind.css`, and cross-tool token consumers via W3C DTCG `@openboa/yogurt/tokens.dtcg.json`. [Native stack decision](docs/native-stack.md)

A Web CSS entry gives a class and semantic HTML. A web example gives a runnable local specimen. A guide example illustrates state choices with invented facts. A contract describes the intended behavior. The catalog records availability and tier for each target. If the needed adapter is missing, record the gap and the proposed owner. A project may deliver a reviewed local implementation under its own name and evidence.

For a production dependency resolve the owning project’s accepted release and target. The SDK contains typed React exports. A production release requires the consuming project’s chosen pin and target checks. [Renderer evidence](docs/engineering/controls/component-library/verification.md)
