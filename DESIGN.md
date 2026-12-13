# Design with yogurt

Start with what a person came to do. Yogurt gives them familiar controls, language and feedback across OpenBoa products. Your product decides what information to show, what the person is allowed to do and what actually happened. [Why Yogurt exists](docs/design-system-rules.md#why-yogurt-exists) · [Brand contract](catalog/brand.json)

Follow the [design hierarchy](docs/design-system-rules.md#from-philosophy-to-ui-details) to find which decision governs a detail. Use the [UI quality criteria](docs/design-system-rules.md#ui-quality-criteria) to review the result in use.

## Compose screens

1. Find the task in your pinned catalog. Read the control's use, tier (`core` or `agent-kit`), companion parts, states and target support. Use its public default and pass the real labels, values and actions. For example, use a select to keep a chosen setting and an action menu to run a command. [Component inventory](catalog/components.json) · [Use the SDK](docs/using-yogurt.md)
2. Compose the screen from those parts. Use public slots for content and shared roles for spacing and type. An editable preset can supply a familiar arrangement. Keep the product's routing, permissions and effects in the host. [Sidebar composition](docs/sidebar.md) · [Editable blocks](catalog/blocks.json)
3. Exercise the result in context. For a card with an action menu, use the real label, open the menu by keyboard, dismiss it and check where focus returns. If the control fails, report its ID, pin, target, input and observed result to Yogurt. If the menu works and the wrong record opens, fix the host's callback. [Ownership and reuse](docs/design-system-rules.md#one-source-for-ui)

Use alignment and matte contrast to group controls. Start with the regular [control sizes](docs/using-yogurt.md) and keep the touch target intact. When state changes, follow the [motion rules](docs/motion.md#scope-of-a-transition) to decide which pixels belong to the change. Check the [cell spacing](docs/motion.md#motion-cell-spacing) at actual size halfway through the transition.

## Find the task

For desktop screens, start with the [screen composition guide](docs/screen-composition.md) and look up the chosen parts in the [component selection index](docs/component-composition.md).

| The person wants to… | Start here |
| --- | --- |
| Search a collection and return from a detail | `pattern.find-records` and the [collection browser recipe](docs/screen-composition.md#collections-and-detail) |
| Understand a record, its source and how current it is | `pattern.inspect-record` |
| Make a decision that changes something | `pattern.review-decision` |
| Find out what happened after a command was sent | `pattern.track-request` |
| Adjust preferences or save a group of changes | [Settings composition](docs/screen-composition.md#settings) |
| Find work that needs a decision | [Monitor work and resolve an exception](docs/screen-composition.md#monitor-work-and-resolve-an-exception) |
| Read a conversation and respond in a workspace | [Conversation composition](docs/screen-composition.md#conversation-and-workspace) |

Run `node scripts/describe-pattern.mjs --list` from the installed SDK root. For example, `node scripts/describe-pattern.mjs pattern.review-decision web` returns the product inputs, parts, state rules, copy, keyboard behavior and acceptance examples. The selected target reports installed file availability alongside the documented support level. Record the chosen pattern IDs and the actual renderer evidence alongside the project's intent. [Pattern catalog](catalog/patterns.json)

## Carry the identity into a screen

Use the [brand contract](catalog/brand.json) to recognize the same family across products. Yogurt 2.0 calls this visual language *Flat Matte Atelier*. Make each decision in the context of the task.

| Decision | Apply it to the screen | Check the result |
| --- | --- | --- |
| What must someone notice? | Start with the object, its state and the available action. Reserve emphasis for a real exception or a consequential choice. | [Reading order and placement](docs/screen-composition.md#spatial-placement-grammar-and-visual-critique) |
| What belongs together? | Group with spacing and type before adding a surface or a divider. Preserve the reading edge as labels wrap. | [Geometry and type](docs/design-system-rules.md#interface-geometry) |
| Who or what is acting? | Keep company, project, person and agent identities distinct. Use the original marks and keep names legible through a change of face. | [Identity choices](docs/component-composition.md#identity-conversation-and-workspaces) · [Company signature](design/assets/logo/openboa-lockup.svg) |
| What has actually happened? | Name the object and the available action. Distinguish a sent request from a verified effect. Offer recovery where the problem occurred. | [Product language](design/content/terms.json) · [Feedback and data](docs/component-composition.md#feedback-and-data) |
| What should move? | Apply the [motion defaults](docs/motion.md#motion-defaults) to changed text, surfaces and geometry. Preserve focus and the ability to interrupt. | [Motion roles](catalog/motion.json) · [Transition review](docs/motion.md#reviewing-a-composed-transition) |

Before adding a variant, [test whether it needs a separate rule](docs/design-system-rules.md#when-is-a-separate-rule-necessary). Apply a shared correction at the [source of the decision](docs/design-system-rules.md#one-source-for-ui).


## Match the target

Build with the public React package in Next.js or Vite. A desktop app loads the same React UI in a WebView and consumes the generated macOS native surface header (`@openboa/yogurt/native/YogurtSurfaceTokens.h`) so window chrome matches the WebView canvas with zero seam. Tailwind CSS v4 consumers can bind directly via `@openboa/yogurt/tailwind.css`, and cross-tool token consumers via W3C DTCG `@openboa/yogurt/tokens.dtcg.json`. [Native stack decision](docs/native-stack.md)

A Web CSS entry gives a class and semantic HTML. A web example gives a runnable local specimen. A guide example illustrates state choices with invented facts. A contract describes the intended behavior. The catalog records availability and tier for each target. If the needed adapter is missing, record the gap and the proposed owner. A project may deliver a reviewed local implementation under its own name and evidence.

For a production dependency resolve the owning project’s accepted release and target. The SDK contains typed React exports. A production release requires the consuming project’s chosen pin and target checks. [Renderer evidence](docs/engineering/controls/component-library/verification.md)
