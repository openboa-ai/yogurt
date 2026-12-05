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

Yogurt `0.2.0` defines a 4-tier token, even concentric geometry, and `@layer` cascade contract in `design/tokens/brand.json` and `design/tokens/ui.json` with zero CSS gradients:

- **Tier 1 · Flat surface luminance ladder**: Default `neutral` uses Light (`#FFFFFF` `canvas`/`raised`/`input-surface`/`elevated`/`popover`, `#F4F4F1` `surface`/`field`, `#E5E5E0` `hover`/`backdrop`) and obsidian Dark (`#0A0A0D` `backdrop`/`surface`/`input-surface`, `#131317` `canvas`/`raised`, `#1D1D22` `elevated`/`popover`/`field`, `#2A2A30` `hover`), with strictly monotonic `paper` and `mist` material overrides.
- **Tier 2 & 3 · 4-level text & 5-level borders**: `--yg-text`, `--yg-muted`, `--yg-text-subtle`, `--yg-text-disabled`; `--yg-border-subtle` (hairline dividers/cards), `--yg-border-chrome` (chrome frames), `--yg-border-control` (resting inputs/selects), `--yg-border-strong` (hover/emphasis ≥ 3:1), `--yg-border-indicator` (checkbox/radio ≥ 3:1).
- **Tier 4 · Monochrome Ink, Fixed Logo Primary Ink Blue, Secondary Terracotta & Operational Signals**: Ordinary controls (`Button` default, `Switch`, `Checkbox`, `RadioGroup`, `Toggle`, `ToggleGroup`, `Tabs`, `Composer` Send, `Toast`) use Monochrome Ink (`--yg-inverse` / `--yg-on-inverse`). **OpenBoa Ink Blue** (`slate.700` `#175174` locked in both Light and Dark with `#FFFFFF` text) fills `tone="brand"` primary CTAs (`--yg-brand` / `--yg-action`), while adaptive `--yg-brand-ink` / `--yg-focus-ring` (`slate.700` `#175174` light / luminous `slate.300` `#79B3D6` dark) renders brand text, links, badges, progress fills, chart strokes, unread dots, and `:focus-visible` rings. Disabled filled buttons use opaque neutral step-down (`neutral.200` light / `neutral.800` dark + `--yg-text-disabled`, `opacity: 1`); Switch off tracks use `neutral.300` (`#C5C4BD`) light / `neutral.700` (`#2A2A30`) dark. **Warm Terracotta** (`terracotta.600` `#A64F3C` light / `terracotta.300` `#D88F7D` dark) is strictly a secondary accent (`--yg-accent`). Operational signals (`success`, `warning`, `danger`) stay strictly separate from brand color.
- **5-layer CSS `@layer` cascade**: `design/styles/ui.css` declares `@layer ui-sdk, yg.tokens, yg.base, yg.components, yg.patterns, yg.utilities;` so tokens, base resets, component styles, workspace patterns, and utility overrides compose predictably without specificity wars.
- **Even concentric geometry & shadow discipline**: Strict radius scale `{4, 6, 8, 12, 16, 20, 999}px` (`4px` inset, `6px` small/chip, `8px` `--yg-radius-control`, `12px` menus/panels, `16px` cards/surfaces/popovers/sheets, `20px` feature/composer capsules, `999px` pills/buttons/tabs/toasts); control heights `28px` compact, `32px` regular, `36px` comfortable, `44px` spacious/touch; `38×22px` switch, `16px` checkbox/radio/slider thumb; container widths `360px` / `480px` / `720px` / `1024px`. Zero drop shadows on static cards and panels; tight shadows (`--yg-float-shadow` / `--yg-panel-shadow`) appear only on floating transient layers.
- **5 canonical motion roles**: `press`, `indicator`, `layer`, `expand`, and `settle`. Active indicators (`Tabs`, `SegmentedControl`) mount directly on the active item with zero initial fly-in.
- **Unified headless primitives & curated `0.2.0` catalog**: `Select` and `Popover` share unified `@ui-sdk/react` implementations across Chromium and WebKit. `Progress` supports `"bar"` and 16-cell `"segmented"` telemetry modes; `Trace` renders indexed monospaced execution steps; `Composer` supports context chips and shortcut hints. The curated `0.2.0` catalog contains 87 production components and 14 editable recipes.

Stack independent rows with the stack gap and group neighboring controls with the inline gap. Use the tight gap for a label and its supporting content. Apply the layer inset to anchored menus, the panel inset to cards and the sheet inset to modal content. Place icons and labels on a common centerline. Keep a control's hit area and the space it reserves stable while its state changes.

### Typography

Use Rethink Sans variable font for interface text (`heading: 520`, `ui: 500`, `body: 420`, `value: 540`, `wordmark: 700`) and `--boa-font-mono` for indices, identifiers, and telemetry. Apply display and heading roles to titles, the action role to control labels and the body role to reading text. Use help and metadata roles for supporting information. Use the assigned `--yg-tracking-*` and line height tokens to preserve hierarchy and readability in dense controls.

Use the [desktop composition guide](screen-composition.md) for shell, layout, spatial placement grammar and action defaults, and the [component selection index](component-composition.md) to choose parts and editable recipes by purpose.

## Engineering boundaries, proportionality, and exceptions

Yogurt enforces strict boundaries proportional to a shared design system and UI component library:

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
