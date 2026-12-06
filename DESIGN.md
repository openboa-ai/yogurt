# Design with yogurt

Start with what a person came to do. Yogurt gives them familiar controls, language and feedback across OpenBoa products. Your product decides what information to show, what the person is allowed to do and what actually happened. [Why Yogurt exists](docs/design-system-rules.md#why-yogurt-exists) · [Brand contract](catalog/brand.json)

## Compose screens

1. Find the task in your pinned catalog. Read the control's use, companion parts, states and target support. Use its public default and pass the real labels, values and actions. For example, use a select to keep a chosen setting and an action menu to run a command. [Component inventory](catalog/components.json) · [Use the SDK](docs/using-yogurt.md)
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

- Use the Upright 9 company symbol and its B2 signature where the company signs a surface. The Rethink Sans variable font serves every text role (`heading: 520`, `ui: 500`, `body: 420`, `value: 540`, `wordmark: 700`), paired with `--boa-font-mono` for indices, identifiers, and telemetry. Keep the 700 wordmark for the company nameplate. The food marks identify projects. A named agent uses its own face and silhouette. [Company signature](design/assets/logo/openboa-lockup.svg)
- Build on Yogurt `0.3.0` **Borderless Monochrome Tonal Architecture** with calibrated studio polarity, **zero CSS gradients**, **zero backdrop blur**, and **zero static card shadows**:
  1. **Calibrated tonal plane ladder**: Default `neutral` Light uses studio alabaster (`#FAFAFA` `canvas`/`elevated`/`popover`), flat borderless tonal folios (`#F1F1F4` `surface`/`raised`/`field`/`input-surface`), and `#E5E5EA` `hover`/`backdrop`; obsidian Dark uses `#0A0A0D` `canvas`/`backdrop`, `#131317` `surface`/`raised`/`field`/`input-surface`, `#1D1D22` `elevated`/`popover`, and `#282830` `hover`, with symmetric `paper` and `mist` overrides. Static cards, inputs, tables, and surfaces separate strictly through flat tonal planes with `0px` resting borders (`@media (prefers-contrast: more)` restores crisp `1px` hairlines); shadows appear only on transient floating layers (`Popover`, `ActionMenu`, `Select` popup, `Dialog`, `Sheet`, `Toast`).
  2. **Pure monochrome controls & living chromatic agents**: Interactive controls (`Button`, `Switch`, `Checkbox`, `RadioGroup`, `Toggle`, `ToggleGroup`, `Tabs`, `SegmentedControl`, `:focus-visible`) resolve to Monochrome Studio Ink (`neutral.950` `#0A0A0D` Light / `neutral.100` `#F1F1F4` Dark) so naked animated `<AgentAvatar />` (`AgentGlyph`) silhouettes and surgical operational signals (`success`, `warning`, `danger`) carry the sole chromatic presence on screen. `slate.700` (`#175174`) remains preserved in `brand.json` for OpenBoa brand assets.
  3. **Machined soft-square geometry**: Even concentric radius scale `{4, 6, 8, 12, 16, 20, 999}px` — `6px` compact controls and badges, `8px` regular buttons/inputs/segments, `12px` menus/panels/toasts, `16px` folios/cards/dialogs/popovers, `20px` feature capsules, reserving `999px` strictly for micro status dots, switches, explicit `shape="pill"` buttons, and bottom `CommandBar` capsules.
  4. **Agent-OS orchestration primitives**: First-class `AgentGlyph`, `AgentRelay`, `AgentMesh`, `TrajectoryGraph`, and `CommandBar` components share the exact token, motion, and accessibility contract across OpenBoa autonomous-company applications. [Tokens](design/tokens/brand.json) · [UI roles and dimensions](design/tokens/ui.json)
- Keep a product screen quiet enough to read at a glance using the curated `0.2.0` catalog (87 components, 14 recipes). Place status badges inline beside titles, isolate trailing edges for actions or timestamps, match control heights on horizontal rows, keep actions intrinsic-width, frame focused panels in cards, and preserve a single leading reading edge. [Screen composition](docs/screen-composition.md)
- Write English product copy. Name the object and next action. A pending request can say “Request sent.” A verified result can name the effect. Keep the light touch for brand and project descriptions. Errors and permission messages should help someone recover. [Terms](design/content/terms.json)
- Use Yogurt's five canonical motion roles (`press`, `indicator`, `layer`, `expand`, `settle`) to explain changes of position or visibility. Respect reduced motion, suppress mount fly-in on active indicators, and keep the final state and keyboard focus legible. [Motion catalog](catalog/motion.json)

## Match the target

Build with the public React package in Next.js or Vite. A desktop app loads the same React UI in a WebView. [Native stack decision](docs/native-stack.md)

A Web CSS entry gives a class and semantic HTML. A web example gives a runnable local specimen. A guide example illustrates state choices with invented facts. A contract describes the intended behavior. The catalog records availability for each target. If the needed adapter is missing, record the gap and the proposed owner. A project may deliver a reviewed local implementation under its own name and evidence.

For a production dependency resolve the owning project’s accepted release and target. The SDK contains typed React exports. A production release requires the consuming project’s chosen pin and target checks. [Renderer evidence](docs/engineering/controls/component-library/verification.md)
