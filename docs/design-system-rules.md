# Design system rules

## Why Yogurt exists

A person who learns to choose an option, dismiss a menu or recover from an error in one OpenBoa product should be able to use that knowledge in the next. A product team should be able to offer that experience by choosing a supported control. The team can then spend its design time on what people came to do.

Yogurt owns decisions that should change together. A shared decision has one editable source and a public way to use it. The browser and desktop WebView use the same React control and state contract. Products keep their own information, permissions, commands and release schedules. A correction reaches each product when it adopts the corrected SDK revision.

Use a change to test this boundary. If the inset for regular cards changes, changing its role once should reach both targets. If a six-cell code field gains focus, the field owns the visible cue and keyboard behavior wherever it appears. If one product changes where to send a completed code, only that product should change. Two properties that happen to measure the same today can have different owners.

Check the system from a team's first use. Can someone find the control by its purpose, use its default in a real composition and receive a fix by updating one dependency? A copied focus handler, a guide-only style override or a repeated question about the same state gives the maintainer a specific place to investigate. It may expose a hard-to-find entry, a missing option or a defect in the implementation.

## One source for UI

This rule starts inside Yogurt. The guide, Studio, templates and examples are consumers of the same public components that products and agents install.

| What changes | Where to change it |
| --- | --- |
| A shared color, type, spacing, shape or motion value | Edit the palette and primitives in `design/tokens/brand.json` or the component roles in `design/tokens/ui.json`. Run `npm run tokens` to generate the CSS outputs. |
| How a control looks, responds or moves in any state | Edit React in `packages/web/src` and its shared stylesheet in `design/styles`. Vite, Next.js and the desktop WebView use the same React export. The component ID and guidance live in `catalog/components.json`. |
| Which words or marks carry a shared meaning | Use the vocabulary and artwork sources listed in `catalog/brand.json`. A product supplies its object names, actual outcomes and recovery actions. |
| How shared controls work together | Edit the reusable composition in `packages/recipes` when it is shared. A screen supplies its own content, layout, state and callbacks. |

A component preview imports the public entry for its target. Render focused, open, selected, disabled and loading states through that entry's inputs and events. When the preview needs a missing state or motion, add it to the shared component first. A compatibility entry keeps its existing API. The installer, guide and agent instructions identify the same default for new consumers.

When two controls accept the same input and return the same result, give the interaction one owner under `packages/web/src/controls`. Keep SDK parts and their keyboard, focus and value contracts together. Apply styles to documented part and state attributes, pass changing measurements as CSS custom properties, and keep reusable geometry in the token source. A compatibility export calls the owner. A composition in `packages/web/src/patterns` passes labels and domain data to that owner. The guide uses `apps/guide/component-previews.ts` for variant navigation and derives its compatibility redirects from the same entries.

Verify a shared fix at its public entry in a consumer and exercise the same interaction in the affected example. Record which renderer and state were exercised. A guide-only check covers that guide.

The Vite development guide watches the token sources. `npm run check:tokens` compares the generated styles with the source without writing files. `node --test checks/design-sources.mjs` changes a token in a disposable copy and checks the guide’s component imports. Keep a regression check with the layer that owns the decision.

## Required reuse

| Layer | Product requirement |
| --- | --- |
| Tokens | Use the shared token for color, typography, spacing, corner radius, elevation and motion wherever the design system defines the role. Bind light and dark to semantic roles. Use project values for data and layout constraints, such as a document's reading measure or the width needed for a project column. |
| Basic components | Use the supported Yogurt component for an interaction that already exists on the target. A button, field, tab, dialog or menu should keep the shared semantics, focus and states. Supply the product's labels, data, icons and callbacks through its public API. |
| Common behavior | Reuse the shared implementation when it has the same purpose and state contract. This includes drawer dismissal and focus return, selection, loading and accessible feedback. Product code supplies route selection, permissions and effects. |
| Product composition | Own the screen's layout, content hierarchy, navigation groups and available actions. Combine the shared parts to express the task. An editable preset is a starting point when a known composition fits. Its project-specific details stay in the product. |

Choose the simplest public API that expresses the task. For example, an action menu offers commands such as Rename or Archive. A select remembers the chosen setting. Both may open a list, but a person expects different results after making a choice. Use the appropriate control and let the host perform the command or save the setting.

When a role or state is missing, identify the input and expected result on the project's SDK pin. Extend the existing part if the missing behavior belongs to its contract. Use its slots or compose controls when only the arrangement changes. A new public ID earns its place when it serves a distinct interaction. Keep a product-specific composition local until another real use shares its behavior.

Use a component typography role for copy, fields, labels, actions and values. Browser and desktop WebView share Rethink Sans, role sizes, role-specific tracking and line heights. Apply the action face to action labels and the body face to other text. Use the metadata role for compact context and the badge role for single-line indicators. Keep brand and wordmark typography separate from interface roles.

## Choosing and combining controls

The installed component catalog stores each reviewed control's `guidance` with its stable ID. It identifies an appropriate use, companion controls, an unsuitable use and states to check. The component guide presents the same guidance. Resolve the relevant IDs through the Yogurt skill's installed SDK lookup to retrieve the guidance alongside public React imports. The task pattern catalog describes complete workflows and their host-owned inputs.

Guidance is being added as components are reviewed. An entry without it is a documented coverage gap. Inspect the current component contract and target support before composing with it. An entry's guidance does not by itself qualify its renderer or grant an agent access to product data.

For a new or revised control, document the choices in the order someone makes them. Give the task and public entry first, then a working default, the useful parts or variants, and the input or event the host supplies. Show the states that change a decision, including relevant keyboard, accessibility and motion behavior. A simple control can do this in one example. Keep role values in the token source and support claims in the target record so a guide cannot silently acquire its own specification.

## When a composition becomes shared

Review real examples from the projects that use the same function. Compare inputs, normal use, narrow layouts, keyboard operation and failure recovery. Extract the common input and behavior and keep project context in slots and callbacks. Supply an editable preset when the whole combination recurs. Test the shared result with its actual consuming examples and record which renderers support it.

Design review checks the reuse decision and the screen. Run `yogurt check` against the project's declared presentation paths. That command checks detectable source conventions such as the SDK pin, adapter, literal colors, palette references, typography and known component imports. Review identifies duplicated behavior and inaccessible combinations that require inspection of the screen and its implementation. [Consumer check](using-yogurt.md#check-a-consuming-project)

## Lessons applied in Yogurt

- **Keep the default entry aligned across gallery, installer and agent guidance.** When a control's canonical implementation changes (such as a multi-cell OTP input or a custom cross-engine Select), the catalog, installer and guide must point to that same public entry. Verify focus cues and keyboard behavior through the installed public control rather than a standalone demo. [Shared UI source verification](engineering/controls/component-library/verification.md#shared-ui-sources)
- **Never copy literal token numbers or write hex/rgb fallbacks into templates or per-screen styles.** Inspect `design/styles/ui-tokens.css` and bind bare semantic roles (`var(--yg-...)` without hardcoded color fallbacks) so Light/Dark and `paper`/`mist` material updates propagate consistently across every browser and desktop WebView surface. In text-only consuming repositories, gitignore local `vendor/*.tgz` SDK archives and document `npm pack` instead of committing binary tarballs. [Shared UI source verification](engineering/controls/component-library/verification.md#shared-ui-sources)
- The sidebar examples share collapse, modal dismissal and focus behavior. The project chooses a directory, agent roster or another composition using the same shell. A fixed sidebar would require each app to work around its fields and menu structure. [Sidebar composition](sidebar.md)
- A profile avatar and an agent silhouette convey different identities. The generic avatar's background covered the space around the agent's silhouette when they used the same style. Shared reuse must carry the same meaning as well as comparable geometry. [Workspace patterns](workspace-patterns.md)
- Two projects can have a source with the same local ID. The common project view preserves project scope and leaves authorization and selection with the host. [Workspace verification](engineering/controls/component-library/verification.md)

## Interface geometry

Yogurt `2.0.0` (*Flat Matte Atelier*) enforces a **97% quiet monochrome matte architecture** with a **3% calibrated Day/Night unified matte pigment signal**, **dual-face brand/service identity** (`Organic Solid` ↔ `Cutting-Edge Optical`), **causal quantized optical shutter motion (`· + − = × * 1 0`)**, **permanent organic solid living-culture bodies paired with optical peripheral props**, crisp flat-matte geometry, 4-axis root scoping, zero colored borders, and a Tailwind-compatible CSS `@layer` cascade contract in `design/tokens/brand.json` and `design/tokens/ui.json` with zero pure `#FFFFFF` / `#000000`, zero CSS gradients, and zero backdrop blur:

- **Tier 1 · Glare-Free Bidirectional Z-Axis Surface Ladder (15-stop neutral materials)**: Both Light and Dark modes follow one overhead-light physical rule (darker = recessed `-Z`, lighter = raised `+Z`) with uniform CIE `L*` steps (`ΔL* 1.4..4.5`) across `neutral` (*Matte Grey-White `#ECECE9`* / *Matte Charcoal `#1A1A18`*, zero pure `#FFFFFF` or `#000000`), `paper`, and `mist` (`z-groove` → `z-recessed` → `z-ground` → `z-raised` → `z-thumb` → `z-overlay`). Mode-aware dark drop shadows + `1px` specular top lip lift floating overlays (`Dialog`, `ConfirmDialog`, `Sheet`, `Popover`, `ActionMenu`, `Toast`, `ActivityIsland`) cleanly in browser Top Layer, while subtle recessed grooves (`--yg-optical-recess`) and thumb relief (`--yg-optical-thumb`) articulate controls. `data-contrast="high"` and `@media (prefers-contrast: more)` restore crisp `1.5px` high-contrast borders.
- **Tier 2 & 3 · 4-level text, 8-state interaction tokens & unified Day/Night operational signals**: `--yg-text`, `--yg-muted`, `--yg-text-subtle`, `--yg-text-disabled`; explicit `--yg-state-hover`, `--yg-state-active`, `--yg-state-selected`, `--yg-state-disabled-{bg,fg,border}` (zero opacity haze on disabled controls); unified single-hex Day/Night matte enamel fills (`--yg-danger-fill` `#C24740` + `#F7F7F5`, `--yg-success-fill` `#537957` + `#F7F7F5`, `--yg-warning-fill` `#C69A48` + `#1A1A18`, `--yg-accent-fill` `#D58673` + `#1A1A18`) paired with adaptive AA inline text stops; CVD-safe `--yg-chart-1..8`; and financial `--yg-delta-up/down/flat` with `data-market-convention="western" | "kr"`.
- **Tier 4 · Monochrome Everyday UI + Matte Orange (`#E27D31`) Focal Commitment & Zero Colored Borders (`0%`)**: Routine controls (`Button[filled]`, `Switch`, `Checkbox`, `Radio`, `Toggle`, `Tabs`, `Slider`, `Composer` Send), focus rings (`--yg-focus-ring`), and all semantic borders stay strictly monochrome (`0%` colored borders). Primary commitment (`--yg-brand`, `--yg-action`, `--yg-signal-brand`) unifies across Day and Night to Matte Orange `orange.500` (`#E27D31`) paired strictly with Matte Charcoal `neutral.850` (`#1A1A18`, `5.99:1` AA+); inline brand text (`--yg-brand-ink`) adapts to `orange.700` (`#994A10`, `5.37:1` on Day ground) in Day and `orange.500` (`#E27D31`, `5.99:1`) in Night.
- **Dual-Face Identity & Causal Optical Shutter Motion (`· + − = × * 1 0`)**: OpenBoa and all four services (`yogurt`, `sourdough`, `meatball`, `coffee`) expose synchronized 1:1 Organic Solid and Cutting-Edge Optical (`11×11` Swiss beads + `+ − = ×` vector operators) faces that morph via a silhouette-clipped `11×11` quantized tile shutter (`440ms`, zero idle motion, instant swap under `prefers-reduced-motion`). Living Culture avatars always preserve their calm organic solid silhouette while expressing operational states (`thinking`, `working`, `waiting`, `blocked`, and radial `done` bursts) via optical peripheral props that materialize and vanish cleanly through the same shutter grammar.
- **Tailwind-compatible CSS `@layer` cascade & 2-Tier stylesheets**: `design/styles/core.css` and `design/styles/agent-kit.css` (composed by `design/styles/ui.css`) declare `@layer theme, base, components, utilities;` with sublayers `theme.yg, components.ui-sdk, components.yg-base, components.yg, components.yg-patterns, utilities.yg;` so Yogurt tokens, base resets, Tier 2 Core components, and Tier 3 Agent-OS & Workbench patterns compose predictably alongside Tailwind CSS v4 utilities regardless of import order.
- **Flat Matte Atelier geometry & orthogonal density**: Strict integer radius whitelist `{0, 2, 3, 4, 6, 8, 999}px` (`2px` inset/badge, `3px` controls/keys, `4px` cards/panels, `6px` popovers/sheets, `999px` pills); control heights `24px` micro, `28px` compact, `32px` regular, `36px` comfortable, `44px` spacious/touch; orthogonal `data-density="compact" | "default" | "comfortable"` with a strict `11px` integer font floor.
- **2-Tier Component Split**: Tier 2 Core (`@openboa/yogurt`, 82 components) covers general web/desktop application primitives, dual-face marks (`OpenBoaMark`, `OpenBoaLockup`, `OpenBoaWordmark`, `ProjectMark`), and Flat Matte Atelier instruments (`KineticGlyph`, `CausalShutter`, `BinaryGate`, `CoordinateRail`, `CalibratedVernier`, `GuardbandTray`, 64-glyph optical `Icon`). Tier 3 Agent-OS & Workbench Kit (`@openboa/yogurt/agent-kit`, 29 components) supplies unnamed living cultures, honest operational trays, orchestration, and workbench surfaces (`LivingCultureAvatar`, `FreeCultureTray`, `QuantizedLedger`, `HonestRealityTray`, `AgentGlyph`, `AgentRelay`, `AgentMesh`, `TrajectoryGraph`, `CommandBar`, `ActivityIsland`, `HoldButton`, `TaskList`, `StreamingReply`, `ThinkingIndicator`, `MentionPicker`, `Composer`, `DiffViewer`, `MarkdownView`).

Stack independent rows with the stack gap and group neighboring controls with the inline gap. Use the tight gap for a label and its supporting content. Apply the layer inset to anchored menus, the panel inset to cards and the sheet inset to modal content. Place icons and labels on a common centerline. Keep a control's hit area and the space it reserves stable while its state changes.

### Typography

Use Rethink Sans variable font for Latin interface text (`heading: 560`, `ui: 500`, `body: 420`, `value: 540`, `wordmark: 700`), metric-matched `"Yogurt CJK"` (`Pretendard Variable` Korean `unicode-range` + `size-adjust: 95%`, global `word-break: keep-all; overflow-wrap: break-word;`) for Korean/CJK prose, and `"JetBrains Mono"` (`--boa-font-mono`, `--yg-font-mono-xs..lg`) for code, indices, identifiers, and telemetry. Format numeric metrics through `formatNumber`, `formatCurrencyParts`, and `formatDelta` using tabular figures (`tabular-nums`) and typographic minus (`U+2212`). Apply display and heading roles to titles, the action role to control labels and the body role to reading text. Use help and metadata roles (`>= 11px`) for supporting information. Use the assigned `--yg-tracking-*` and integer line height tokens to preserve hierarchy and readability in dense controls.

Use the [desktop composition guide](screen-composition.md) for shell, layout, spatial placement grammar and action defaults, and the [component selection index](component-composition.md) to choose parts and editable recipes by purpose.

## Engineering boundaries, proportionality, and exceptions

Yogurt enforces strict boundaries proportional to a shared design system and UI component library. See [engineering standards](engineering/standards.md) for the complete mechanical gate specification (`Biome v2`, hardened TypeScript, AST architecture guards, docs hygiene, and `npm run verify`):

| Boundary | Normative Rule in Yogurt | Verification / Enforcement |
| --- | --- | --- |
| **Single authoritative source** | Colors, typography, geometry, and motion roles originate strictly in `design/tokens/{brand,ui}.json` and shared controls in `packages/web/src`. Generated CSS, guide pages, and previews are derived artifacts, never independent sources of truth. | `npm run check:tokens` · `node --test checks/design-sources.mjs` |
| **Public contract stability vs. local deletability** | Stable component IDs, public package exports, CSS token names, and catalog schemas are durable consumer contracts requiring compatibility entries on change. One-off guide demos, prototypes, and product-local compositions remain local and freely deletable until shared reuse is proven. | `npm run check:ui` · `checks/web-*.cjs` |
| **Pure imports & host authority separation** | JS/TS library modules MUST remain free of import-time side effects (`package.json` `sideEffects` permits CSS and guide assets only). Controls present state and invoke host callbacks; authorization, data ownership, and side-effect commitment stay strictly with the consuming product host. | Package build + consumer boundary checks |
| **Boundary-first UI verification** | Verify controls at their public React/CSS entry in real browsers and WebViews—covering keyboard navigation, focus management, WCAG contrast, accessibility trees, interruption reversals, and reduced motion—rather than brittle unit mocks of internal DOM structure. | `npm run check:ui` · `npm run check:web` · `npm run check:agents` |

### Deliberately omitted ceremony
Because Yogurt is a stateless presentation, token, and interaction SDK without backend storage or concurrent worker leases, it deliberately omits distributed fencing tokens, outbox reconciliation, crash-only process supervision, and multi-cell partitioning. Those mechanisms enter scope only if a future package owns persistent networked state.

### Scoped exceptions
Any temporary deviation from a token, contrast, side-effect, or API-compatibility rule (such as a staged deprecation bridge) MUST be recorded alongside the owning spec or check with: (1) exact bounded file/export scope, (2) technical rationale, (3) compensating compatibility or accessibility verification, and (4) a concrete removal trigger or target release. Undocumented bypasses are prohibited.
