# Design system rules

## Why Yogurt exists

A person who learns to choose an option, dismiss a menu or recover from an error in one OpenBoa product should be able to use that knowledge in the next. A product team should be able to offer that experience by choosing a supported control. The team can then spend its design time on what people came to do.

Yogurt owns decisions that should change together. A shared decision has one editable source and a public way to use it. The browser and desktop WebView use the same React control and state contract. Products keep their own information, permissions, commands and release schedules. A correction reaches each product when it adopts the corrected SDK revision.

Use a change to test this boundary. If the inset for regular cards changes, changing its role once should reach both targets. If a six-cell code field gains focus, the field owns the visible cue and keyboard behavior wherever it appears. If one product changes where to send a completed code, only that product should change. Two properties that happen to measure the same today can have different owners.

Check the system from a team's first use. Can someone find the control by its purpose, use its default in a real composition and receive a fix by updating one dependency? A copied focus handler, a guide-only style override or a repeated question about the same state gives the maintainer a specific place to investigate. It may expose a hard-to-find entry, a missing option or a defect in the implementation.

## From philosophy to UI details

Yogurt follows the order in `AGENTS.md`. Each level answers a narrower question. A lower level can specify how to meet a commitment above it. It cannot override that commitment.

| Level | Question it answers | Where the decision lives |
| --- | --- | --- |
| 1. Philosophy | How do we decide what deserves to exist? | The shared `TASTE.md` governs how we question a premise and judge a tradeoff. |
| 2. Product purpose and principles | What must every generation of Yogurt preserve? | `WHITEPAPER.md` defines the product, six core principles, explicit refusals and the boundary between lasting commitments and changing visual treatments. |
| 3. System and software principles | How do we make those commitments dependable across products? | `PRINCIPLES.md` sets eight engineering principles, including a single owner for each fact, explicit boundaries and independent verification. |
| 4. Design and implementation | What does this version require of a particular surface or control? | The versioned design specification, scoped engineering contracts, shared rules, tokens, components and checks give those commitments concrete form. |

### How a design principle becomes a rule

Within level 4, the [Yogurt 3.0 Design Philosophy](../PHILOSOPHY.md) establishes the four foundational pillars (*Unibody Tonal Architecture*, *3-Layer Optical Color Order*, *Tactile Flat Matte Precision*, and *Living Presence vs. Deterministic Instruments*) and governs how *Flat Matte Atelier* tokens, controls, and compositions evolve. Existing client-building contracts in `docs/engineering/foundations/yogurt-2-0-atelier/spec.md`, [screen composition](screen-composition.md), and [motion guide](motion.md) remain binding operational rules under that philosophy.

- **Principles** describe what must hold across designs, including those we have yet to draw.
- **Rules** name the condition and the relationship to preserve. The [brand rules](../catalog/brand.json), [screen composition](screen-composition.md) and [motion guide](motion.md) cover different decisions.
- **Specifications and implementation** give the rule a precise behavior or measure. Resolve it through [shared roles](../design/tokens/ui.json) and [public components](../catalog/components.json). Keep each decision at its [editable source](#one-source-for-ui).

**Review tests the whole chain.** The [UI quality criteria](#ui-quality-criteria) help a reviewer trace a result back to the rule and its purpose. Evidence shows what happened under the conditions observed.

A person scanning a list needs to spot missing work. The whitepaper's signal discipline protects that attention. The host supplies the state. Yogurt determines how to display it. [Place persistent labels](screen-composition.md#spatial-placement-grammar-and-visual-critique) beside the name. If every entry says “Ready”, try removing that label. Where comparison depends on it, use a neutral [Badge](component-composition.md#feedback-and-data). Reserve Status for a meaningful change. Can someone find the missing item without color? Does refreshing an unchanged list stay quiet?

If sources disagree, check the governing level, version and scope. Keep studies and unaccepted proposals in their original context. When a renderer differs from its specification, report the discrepancy against the tested revision. A discrepancy alone gives no reason to adopt a second rule.

### Work that continues without input

Use the [autonomous work composition](../DESIGN.md#autonomous-work). A person can inspect a result or change the object directly. Selecting an agent reveals their contribution. Never turn an agent into a message recipient or add a chat screen, thread or composer, even as a secondary action.

Test with no human input first. A reader can identify an individual, follow concurrent work and distinguish observed facts from proposals. Request a decision only when an action requires human judgment. Show the consequence on that object and let other work proceed.

Make the organic identity stable and the geometric signal causal. The same person retains the same silhouette, name and pigment across roster, event, work and decision. A link pulses only during an observed transfer. A stopped stream must leave its last observation and uncertainty readable. With motion off, the same relationships, direction and evidence remain available.

### When is a separate rule necessary?

**What would fail if we kept one decision?** Apply this question to a proposed rule, variant, token, component or new document.

1. Identify the person, the task and the existing commitment at stake. Remove the proposed distinction and try the simplest shared treatment in both contexts.
2. If both tasks still work, keep one decision and remove the duplicate. If a task suffers, name the exact loss. Try resolving it with the existing rule, different content or a different arrangement.
3. Separate only what must vary. Show the concrete conflict, such as a misleading action, lost access or a change that belongs to a different owner. Keep the common behavior in one place. Record the reason and scope next to the decision. Revisit the split when the reason disappears.

For instance, two products with different labels can share a menu. Choosing a setting must preserve a selected value, while running a command must report an effect. Treating them as one interaction would make a command look like a persistent choice. The controls can still share their visual roles and dismissal behavior.

Use the same test on this guide. A page, skill or example that needs an existing decision should point to its owner. Keep only the application specific to that reader. Automate a check once the simpler design holds in use and its failure can be reproduced.

## UI quality criteria

**What changed, and what should stay easy to follow?** Name the task, the first thing to notice and the next action. For a new control, say what someone would lose if it were gone. Apply the same test to each divider, label, surface and movement. Keep the smallest combination that preserves meaning, recognition and control.

### Five review questions

1. **Does the interface tell the truth before and after an action?** Distinguish a measured zero from missing or stale evidence. Check the object and consequence before confirmation, then distinguish the request from the verified result.
2. **Can the person continue where they left off?** Follow the reading position, intended target and unfinished work. When the task changes, check the new context and the way back.
3. **Does the shape predict the interaction?** Compare familiar controls at their working size. Check optical balance between neighbors and recognition across the solid and geometric faces.
4. **Does the most important thing read first?** Check the order established by type, grouping and matte surfaces. Remove color, then restore it and see where attention goes.
5. **Can the person follow what changed?** Reverse direction while dragging a value. The value should follow the input throughout. Check the surroundings for competing movement and verify that motion comes to rest.

### Seven mechanical taste invariants

Every shipped screen, recipe and plugin-built surface must satisfy seven falsifiable structural laws derived from [PHILOSOPHY.md](../PHILOSOPHY.md):

1. **Zero colored borders**: Every HTML container, card, badge, notice, and control border resolves strictly to achromatic neutral alpha tokens (`--yg-border`, `--yg-border-subtle`).
2. **Zero pure `#FFFFFF` / `#000000` or raw hex leaks**: Surfaces bind strictly to cool-neutral Flat Matte tokens (`--yg-canvas`, `--yg-surface-list`, `--yg-raised`, `--yg-thumb`); domain data binds to `--yg-chart-1..4` and `--yg-delta-up`/`--yg-delta-down`.
3. **Single-layer surface containment**: Zero card-in-card nesting (`.yg-card .yg-card`); group first by spacing, second by 1 px achromatic dividers, third by one Z-step.
4. **Semiotic badge silence**: Suppress routine-state pills ("Ready", "Active", "Normal"); keep visible badges sparse and reserve symbols for genuine differences or exceptions.
5. **Singular focal commitment**: At most one filled Matte Orange (`#E27D31`) commitment button per decision zone; routine controls stay neutral.
6. **Figure-ground non-text contrast (`>= 3.0:1`)**: Primary SVG/Canvas bars, curves, handles and active markers maintain at least `3.0:1` contrast against their card surface so quiet chrome never collapses into illegible pale graphics.
7. **Live causal delta**: Every primary interactive control visibly transforms the domain subject or primary readout without page reload, while host writes remain strictly behind explicit user confirmation.

### Detail at working size

Establish the reading order with alignment, spacing and differences in matte tone. Use a solid fill for the action that carries the task. Keep a fine seam only where adjacent items become hard to track without it. A small `+` can register the intersection of two edges on a drawing. A plus on a control implies an action, so keep decorative registration marks out of the tab order and away from hit targets. Keyboard focus, invalid states and high contrast must remain easy to identify.

Give every visible state change a traceable beginning and end. Apply the [motion defaults](motion.md#motion-defaults) to each changing part, including screens composed by an agent and interactive previews. Keep an anchor while the meaningful part changes. A disclosure retains its horizontal stroke, a slider retains its track and a mark retains its silhouette. Use [transition scope](motion.md#scope-of-a-transition) to check what should stay still.

### Twelve review cases

Try the cases that exercise the task. Vary size, language and input method. Carry the relationship into a new composition and verify the result on the installed version.

| Decision | What to keep | How to spot a failure or justify a difference |
| --- | --- | --- |
| Comparing rows | Align the trailing edges of comparable values. Reserve space for a selection mark. | Select a row, change 9 to 10 and extend its name. The value column and next target should stay put. Opening detail can change the layout. |
| Using controls together | Align fields, selects, buttons and icon buttons in one task row at the same baseline and height. Keep the same targets across input methods. | Check the visible surfaces and hit areas separately with pointer and touch. Wrap in task order before shrinking a target. |
| Changing a mark | Preserve the solid colors and geometric silhouette. Sweep only the changing shape. Keep the name and description immediately readable, even when they change. | Reverse halfway and continue from the visible boundary. Reject a jump, an extra orange flash or overlapping panel and mark sweeps. Keep orange that belongs to the mark or a real signal. A group can move when the group itself changes. |
| Saving | Respond to the press immediately. Claim success only for the confirmed operation, record and revision. | Delay, reject and reorder replies. Local draft confirmation covers only that draft. Preserve edits on failure. If the result is unknown, give a way to check before retrying. |
| Continuing an edit | Keep the record, draft, caret or selection, focus and reading position together. | Narrow a panel into a sheet and widen it again. Resume typing in the same place. On dismissal return focus to the opener or a logical successor. Respect an explicit discard or record change. |
| Shaping a control | Give a command short corners and a switch a rounded path for its thumb. | Put the two side by side. The outlines should help predict the gesture. A familiar round play control can carry its own meaning. |
| Showing a selection | Use the shared [cell spacing](motion.md#motion-cell-spacing) on the changing fill. Keep the value and selection mark readable throughout. | Inspect middle frames at actual size. Look for cells visible beside the moving thumb and a clean, uniform track at both ends. |
| Balancing marks | Keep masters, aspect ratios, colors and target boxes intact. Adjust inner size and optical center only as needed. | Compare neighbors at small and regular sizes on both surfaces, in both faces. A correction for one heavy silhouette can unbalance another. |
| Reading quantities | Give comparable digits tabular width and visual priority. Keep each unit close on the same baseline. | Read long translated labels and larger text. For 950 ms and 1.2 s, use a common unit or make the difference unmistakable before reducing unit emphasis. |
| Grouping content | Put supporting copy closer to its title than to the next item. | Wrap a description to two lines and remove the divider. Restore a rule where tracking a row across many columns depends on it. |
| Showing depth | Keep editable wells and tracks darker than the ground, with the active thumb above them in both Day and Night. | Check the thumb, selection and keyboard focus together. Keep read-only content flat where a recess would suggest editing. |
| Directing attention | Keep repeated routine status neutral. Use words or shape as well as color for an exception. Give at most one commitment per decision the strongest action treatment. | Insert a missing item among ready ones. Check that it remains identifiable in grayscale. Success can take precedence when its arrival is the news. |

### Review outcomes

Inspect the part alone, next to its peers and in a real task. Remove one cue at a time and compare with the same data. Start at actual size and normal speed. Then inspect the press, the middle of the transition, a reversal, cancellation, failure and the settled result. Repeat with keyboard, zoom, long labels and reduced motion. Check focus, accessible name and state, which record changed and how many times the action ran. Use the [screen checks](screen-composition.md#visual-critique-checks) and [transition review](motion.md#reviewing-a-composed-transition) for the relevant surfaces and interactions.

Resolve conflicts in order. Protect truth, access and control first. Preserve continuity and recognition next. Choose the visual treatment among candidates that satisfy both.

- **Block** if someone could act on a false result, affect the wrong record, trigger a duplicate action, lose work, lose keyboard focus or lose access to the task. For instance, a repeated press after deleting a row must never silently delete the next record.
- **Revise** when a repeatable shift, misleading emphasis, surface collision, flash or discontinuity makes the person reorient. A clean final frame cannot clear a broken transition.
- **Keep or vary** when the task and relationships hold. Document the specific benefit, tradeoff and scope of any departure. Test it on a second composition before generalizing. A departure from a requirement follows the [scoped exception process](#scoped-exceptions).
- **Unverified** applies to every state or environment still unseen. Separate prototype observations, browser results, installed WebView behavior and device checks.

For example, compare two time limits as 950 ms and 1,200 ms. Edit the second value, submit it, switch to a narrow sheet and edit again before the save completes. The earlier result may confirm the submitted revision. The current draft must still show its new value, editing position and unsaved state. This one sequence tests the number column, the layout change and the truth of the feedback together.

Record the task, what must stay stable, the smallest reproduction, observed result, environment, decision and any untested conditions. Route a recurring defect to its [shared owner](#one-source-for-ui).

## One source for UI

This rule starts inside Yogurt. The guide, Studio, templates and examples are consumers of the same public components that products and agents install.

| What changes | Where to change it |
| --- | --- |
| A shared color, type, spacing, shape or motion value | Edit the palette and primitives in `design/tokens/brand.json` or the component roles in `design/tokens/ui.json`. Run `npm run tokens` to generate the CSS outputs. |
| Shared page, typography, focus, layout and surface behavior | Start with `design/styles/ui-foundation.css`. Use `--yg-group-surface` for one object and `--yg-edit-surface` for editing on the page. A group resolves its local editing fill for the controls inside. |
| How to align a row | Actions, input fields and selection triggers use `control.regular` from `design/tokens/brand.json`. The 28 px minimum includes the full interactive area. Do not extend a control into its parent gap. Wrap the row when space runs out. |
| How a control looks, responds or moves in any state | Edit React in `packages/web/src` and its shared stylesheet in `design/styles`. Vite, Next.js and the desktop WebView use the same React export. The component ID and guidance live in `catalog/components.json`. |
| Which words or marks carry a shared meaning | Use the vocabulary and artwork sources listed in `catalog/brand.json`. A product supplies its object names, actual outcomes and recovery actions. |
| How shared controls work together | Edit the reusable composition in `packages/recipes` when it is shared. A screen supplies its own content, layout, state and callbacks. |

A component preview imports the public entry for its target. Render focused, open, selected, disabled and loading states through that entry's inputs and events. When the preview needs a missing state or motion, add it to the shared component first. A compatibility entry keeps its existing API. The installer, guide and agent instructions identify the same default for new consumers.

When two controls accept the same input and return the same result, give the interaction one owner under `packages/web/src/controls`. Keep SDK parts and their keyboard, focus and value contracts together. Apply styles to documented part and state attributes, pass changing measurements as CSS custom properties, and keep reusable geometry in the token source. A compatibility export calls the owner. A composition in `packages/web/src/patterns` passes labels and domain data to that owner. The guide uses `apps/guide/component-previews.ts` for variant navigation and derives its compatibility redirects from the same entries.

Verify a shared fix at its public entry in a consumer and exercise the same interaction in the affected example. Record which renderer and state were exercised. A guide-only check covers that guide.

The Vite development guide watches the token sources. `npm run check:tokens` compares the generated styles with the source without writing files. `node --test checks/design-sources.mjs` changes a token in a disposable copy and checks the guide’s component imports. Keep a regression check with the layer that owns the decision.

### How a value reaches a screen

A control combines two inputs. Tokens describe appearance. The headless primitive owns interaction. A composition uses the result through the public API.

| Owner | Decision | Example |
| --- | --- | --- |
| Token source | The shared scale and the relationship it describes | One `gap-peer` value spaces siblings in either direction. Deprecated names resolve to that value and cannot override it independently. |
| Headless behavior | Focus, navigation, form participation, disabled behavior and accessible state | Select owns its highlighted item and committed value. The trigger and popup share a controller. Keep its refs, event handlers and ARIA attributes on the actual interactive element. |
| Yogurt component | The visible state, hit area, label, feedback and supported variants | Select renders a check for the saved value and highlights a different candidate. Button and custom press targets share the press path. A regular field and action have the same target and visible height. |
| Layout and composition | Relationships, task data, ordering and available space | FormRow wraps the email field, role selector and invitation action. ProjectAccess owns the pending invitation and reports errors. The product supplies the operation. |

In [ProjectAccess](../packages/recipes/project-access/web.tsx), follow `FormRow` into [forms](https://github.com/openboa-ai/yogurt/blob/main/packages/web/src/controls/forms.tsx), [Select](https://github.com/openboa-ai/yogurt/blob/main/packages/web/src/controls/choice-controls.tsx) and [Button](https://github.com/openboa-ai/yogurt/blob/main/packages/web/src/controls/actions.tsx). Moving to an option must leave the saved role intact. Escape cancels navigation. Committing a new role updates the form. Only the submit action invites someone. Test each boundary separately, including a narrow host and a failed invitation.

Use a public control directly for the same interaction. Inside the SDK, a graph node or a row may need a different shape while sharing button behavior. Use the internal press target in that case. A form action uses Button. Keep a single focusable element per action. A screen may constrain the available column or reorder independent groups. Leave control padding, state colors, focus and selection marks with the control.

Choose the smallest owner that can fix every occurrence. Two adjacent fields need a parent gap. A control that clips enlarged text needs a change to its shared minimum size. Introduce a token only when existing roles cannot express the relationship and the new value needs to vary independently. Changing a component name or turning a row into a column should require no token changes.

Check the [dependency rules](https://github.com/openboa-ai/yogurt/blob/main/checks/architecture.mjs) and [rendered layout](https://github.com/openboa-ai/yogurt/blob/main/checks/lib/component-reflow.cjs). The dependency checks cover direct JSX and imports. They cannot decide whether a custom gesture has the right meaning. Confirm that by exercising the public component inside the real composition.

## Required reuse

| Layer | Product requirement |
| --- | --- |
| Tokens | Use the shared token for color, typography, spacing, corner radius, elevation and motion wherever the design system defines the role. Bind light and dark to semantic roles. Use project values for data and layout constraints, such as a document's reading measure or the width needed for a project column. |
| Basic components | Use the supported Yogurt component for an interaction that already exists on the target. A button, field, tab, dialog or menu should keep the shared semantics, focus and states. Supply the product's labels, data, icons and callbacks through its public API. |
| Common behavior | Reuse the shared implementation when it has the same purpose and state contract. This includes drawer dismissal and focus return, selection, loading and accessible feedback. Product code supplies route selection, permissions and effects. |
| Product composition | Own the screen's layout, content hierarchy, navigation groups and available actions. Combine the shared parts to express the task. An editable preset is a starting point when a known composition fits. Its project-specific details stay in the product. |

Choose the simplest public API that expresses the task. [Test whether a separate rule is necessary](#when-is-a-separate-rule-necessary) before introducing another variant.

When a role or state is missing, identify the input and expected result on the project's SDK pin. Extend the existing part if the missing behavior belongs to its contract. Use its slots or compose controls when only the arrangement changes. A new public ID earns its place when it serves a distinct interaction. Keep a product-specific composition local until another real use shares its behavior.

Use the [type roles](#typography) for copy, fields, labels, actions and values. Keep brand and wordmark typography separate from interface roles.

## Choosing and combining controls

The installed component catalog stores each reviewed control's `guidance` with its stable ID. It records when to use it, companion controls, an unsuitable use, relevant states and one concrete `check` to repeat in a product. The component guide presents the same guidance. Check IDs and public React imports against the project's pinned SDK. A [compatible Yogurt plugin](using-yogurt.md#set-up-an-agent) can look up both the guidance and the imports. The task pattern catalog describes complete workflows and their host-owned inputs.

Check the [selection index](component-composition.md) for choices that look alike. A missing entry or incomplete guidance is a gap to investigate. Verify renderer support on the actual target. The host decides what information and actions are available.

For a new or revised control, document the choices in the order someone makes them. Give the task and public entry first, then a working default, the useful parts or variants, and the input or event the host supplies. Show the states that change a decision, including relevant keyboard, accessibility and motion behavior. A simple control can do this in one example. Keep role values in the token source and support claims in the target record so a guide cannot silently acquire its own specification.

## When a composition becomes shared

Review real examples from the projects that use the same function. Compare inputs, normal use, narrow layouts, keyboard operation and failure recovery. Extract the common input and behavior and keep project context in slots and callbacks. Supply an editable preset when the whole combination recurs. Test the shared result with its actual consuming examples and record which renderers support it.

Design review checks the reuse decision and the screen. Run `yogurt check` against the project's declared presentation paths. That command checks detectable source conventions such as the SDK pin, adapter, literal colors, palette references, typography and known component imports. Review identifies duplicated behavior and inaccessible combinations that require inspection of the screen and its implementation. [Consumer check](using-yogurt.md#check-a-consuming-project)

## Lessons applied in Yogurt

- **Keep the default entry aligned across gallery, installer and agent guidance.** When a control's canonical implementation changes (such as a multi-cell OTP input or a custom cross-engine Select), the catalog, installer and guide must point to that same public entry. Verify focus cues and keyboard behavior through the installed public control rather than a standalone demo. [Shared UI source verification](engineering/controls/component-library/verification.md#shared-ui-sources)
- **Never copy literal token numbers or write hex/rgb fallbacks into templates or per-screen styles.** Inspect `design/styles/ui-tokens.css` and bind bare semantic roles (`var(--yg-...)` without hardcoded color fallbacks) so light and dark appearance changes propagate consistently across every browser and desktop WebView surface. In text-only consuming repositories, gitignore local `vendor/*.tgz` SDK archives and document `npm pack` instead of committing binary tarballs. [Shared UI source verification](engineering/controls/component-library/verification.md#shared-ui-sources)
- The sidebar examples share collapse, modal dismissal and focus behavior. The project chooses a directory, agent roster or another composition using the same shell. A fixed sidebar would require each app to work around its fields and menu structure. [Sidebar composition](sidebar.md)
- A profile avatar and an agent silhouette convey different identities. The generic avatar's background covered the space around the agent's silhouette when they used the same style. Shared reuse must carry the same meaning as well as comparable geometry. [Workspace patterns](workspace-patterns.md)
- Two projects can have a source with the same local ID. The common project view preserves project scope and leaves authorization and selection with the host. [Workspace verification](engineering/controls/component-library/verification.md)

## Interface geometry

Apply *Flat Matte Atelier* through the [brand contract](../catalog/brand.json). The [palette and dimensions](../design/tokens/brand.json) define the available values. The [UI bindings](../design/tokens/ui.json) assign them to roles, including appearance overrides. Use those roles directly. Keep the [package and stylesheet choices](using-yogurt.md#multi-target-exports) separate from visual decisions.

| Decision | Rule | Inspect in context |
| --- | --- | --- |
| Depth | Use `--yg-canvas` for the page. Inside controls, recessed parts read darker than the component ground. Raised controls read lighter. Use groove, recessed, ground, raised, thumb and overlay roles for their intended planes. | A thumb should remain distinct from its track in both appearances. Reserve shadows for floating layers. Keep static surfaces flat, without gradients, backdrop blur, pure white or pure black. |
| Shape and spacing | Use the shared radius for the part. Reserve a fully rounded track for travel or a recognized pill role. Keep a shared control height and let the parent layout space the controls. | Compare adjacent controls while a label changes. Check the usable area as well as the visible outline. [Control sizes](using-yogurt.md#control-sizes-and-action-shapes) |
| Attention | Follow the brand's 97/3 balance. Use neutral routine controls, focus rings and borders. Reserve Matte Orange for the brand or at most one focal commitment in a decision. | Keep semantic fills stable across Day and Night. Use the adaptive ink roles for text. Check the meaning of a signal with hue removed. |
| Edges | Show state through a change of fill or a local mark. Keep a resting row, its last item and a selected card free of decorative rules. | Inspect borders, outlines and shadows at rest, on hover, after a pointer click and on keyboard focus. A focus indicator must remain visible in forced colors. |
| State | Distinguish hover, press, selection, focus and disabled states. Use each control's disabled treatment. Avoid fading the entire control with an opacity override. | Check focus on top of selection and when contrast increases. A disabled item must remain legible without looking available. |
| Data | Use chart roles for series and the host's market convention for signed changes. Preserve units, direction and observation time. | A missing observation must be distinguishable from zero. Check comparisons using words, signs or shape as well as hue. |
| Identity | Keep the solid and geometric faces of a mark recognizable within the same silhouette. Keep a Living Culture body solid while its peripheral cues change. | Check both faces at actual size. Verify a change of state with [reduced motion](motion.md#reviewing-a-composed-transition) and with the artwork hidden. |

Measure WCAG AA contrast against the actual adjacent surface in each state, including intermediate frames. Check ordinary text at 4.5:1 or higher, qualifying large text at 3:1 or higher and required non-text boundaries and state cues at 3:1 or higher.

### Typography

Set Latin interface text in Rethink Sans and Korean text in the metric-matched Yogurt CJK face. Keep Korean words together and allow long strings to wrap. Use JetBrains Mono for code, indices, identifiers and telemetry. Choose display and heading roles for titles, action for control labels, body for reading and help or metadata for supporting text. Use the assigned tracking and line heights and respect the 11 px type floor.

Use `formatNumber`, `formatCurrencyParts` and `formatDelta` for numeric metrics. Use tabular figures and a typographic minus (`U+2212`). Keep values and units together when the [surrounding group](screen-composition.md#type-spacing-and-surfaces) wraps.


## Engineering boundaries, proportionality, and exceptions

The table summarizes the boundaries for a shared UI library. The source checkout contains the full checks for Biome, TypeScript, architecture, documentation and `npm run verify` in `docs/engineering/standards.md`.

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
