# Design with yogurt

Start with what a person came to do. Read the [Yogurt 3.0 Design Philosophy](PHILOSOPHY.md) first—every layout, color, depth, and agent-interaction choice flows from ontology, epistemology, and domain physics rather than arbitrary surface rules. Yogurt gives people familiar controls, language and feedback across OpenBoa products. Your product decides what information to show, what the person is allowed to do and what actually happened. [Why Yogurt exists](docs/design-system-rules.md#why-yogurt-exists) · [Brand contract](catalog/brand.json)

Follow the [design hierarchy](docs/design-system-rules.md#from-philosophy-to-ui-details) to find which decision governs a detail. Use the [UI quality criteria](docs/design-system-rules.md#ui-quality-criteria) to review the result in use.

## Compose screens

Follow the five ordered phases of [Yogurt 3.0 Design Praxis](PHILOSOPHY.md#6-design-praxis-5-phase-workflow--from-philosophy-to-interface) before picking controls: study the real domain act (**Domain Anthropology**), separate *Silent Chrome*, *Deterministic Reality*, and *Living Autonomous Agency* (**Ontological Partitioning**), lock calibrated semantic color and flat-matte depth planes (**Optical Vocabulary & Condensation**), couple controls to live visual state in code (**Living Coupled Prototyping**), and falsify every superfluous surface (**Moral & Falsification Critique**).

1. **Choose the task-shaped spatial archetype first.** Match the screen skeleton to the cognitive act instead of forcing every domain into a generic form or symmetric card grid: `Spread` (focused tool or single-decision surface), `InstrumentStage` (multi-variable calibrated vector or OHLC instrument with `--yg-chart-1..4` color-bound control rail), `Workbench` (2D aligned collection ledger with a single adaptive inspector), `Review` / `ApprovalFolio` (revisioned evidence, diff, and single-commitment seal), or `AutonomousMonitor` (ambient periphery + focal human escalation + attributed event log). [Screen composition](docs/screen-composition.md#start-from-the-task)
2. **Find the task in your pinned catalog.** Read the control's use, tier (`core` or `agent-kit`), companion parts, states and target support. Use its public default and pass real labels, values and actions. [Component inventory](catalog/components.json) · [Use the SDK](docs/using-yogurt.md)
3. **Stratify by operational frequency and single-layer containment.** Keep 2–4 focal controls and one primary action at the leading edge, contextual readouts and aligned ledgers beside them, and secondary settings or diagnostics inside collapsed disclosures (`Accordion`) — never hide active editing fields or pending approvals, and never nest cards inside cards. Use public slots, shared roles and editable presets while keeping routing, permissions and effects in the host. [Sidebar composition](docs/sidebar.md) · [Editable blocks](catalog/blocks.json)
4. **Exercise the result in context.** Open the screen at desktop (`1440px`) and mobile (`375px`) in Day and Night, test keyboard navigation and return focus, and verify that every primary control produces an immediate causal delta on the subject. If a shared control fails, report its ID, pin, target, input and observed result to Yogurt; if the wrong record changes, fix the host. [Ownership and reuse](docs/design-system-rules.md#one-source-for-ui)

Let one surface own the inset. Start with the [default gaps](docs/screen-composition.md#type-spacing-and-surfaces) in `Stack`, `Inline` and `Grid`. Use alignment, 1 px achromatic rules and flat-matte tone contrast before adding boxes. Use the [shared control height](docs/using-yogurt.md#control-sizes-and-action-shapes) and let labels wrap. When state changes, follow the [motion rules](docs/motion.md#scope-of-a-transition) to decide which pixels belong to the change. Check the [cell spacing](docs/motion.md#motion-cell-spacing) at actual size halfway through the transition.

## Autonomous work

Open on the work itself. A person returning can see what changed, who owns it and what remains unverified. Selecting an agent reveals their work. To give direction, edit the affected object. Keep chat screens, threads, message composers and recipient pickers out of every route, including secondary panes.

Give each agent a recognizable organic silhouette. Use precise geometry to show relationships and compact rows to report events. The host supplies the facts that make the system feel alive. Let independent work continue when one action needs a decision.

| Human moment | Compose from the public kit | What the host must supply |
| --- | --- | --- |
| Notice work in parallel | `AgentMesh` with `variant="pulse"` and attributed `WorkEvent` rows with `variant="log"` | Stable identities and observed relationships. Pulse each link only for the duration of a verified transfer. |
| Inspect an outcome | Open the source from its event. Use `RunInspector`, `RecordFacts` or `ExecutionTimeline` at the level of detail needed. | Observation time, scope, revision and evidence. Show missing evidence and recovery in place. |
| Change direction | Use `WorkDirection` to edit a field on the affected object. Keep the person's edit separate from any inferred changes. | Proposed scope, exclusions, conflicts and a way to reverse a local edit. Do not apply a suggestion as a standing rule. |
| Resolve an exception | Surface the affected action with `DecisionReview` or `ApprovalFolio`. Keep the rest of the work visible. | Why this person is needed, exact consequence, safe fallback and a matching receipt before claiming an effect. |

Use the [workspace recipes](docs/workspace-patterns.md) to open on an overview or a selected result. Derive each view from the same host records. A single agent needs no invented counterpart. Scale avatars and spacing to the available width and participant count. Keep each person reachable through the network or an on-demand picker. A wide layout places the object beside the network and one log across the full width below them. Omit duplicate rosters. Leave ordinary tasks such as settings and sign-in focused on their own object.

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
| Inspect ongoing work or change its direction | [Autonomous workspace](docs/screen-composition.md#autonomous-workspace) |

Run `node scripts/describe-pattern.mjs --list` from the installed SDK root. For example, `node scripts/describe-pattern.mjs pattern.review-decision web` returns the product inputs, parts, state rules, copy, keyboard behavior and acceptance examples. The selected target reports installed file availability alongside the documented support level. Record the chosen pattern IDs and the actual renderer evidence alongside the project's intent. [Pattern catalog](catalog/patterns.json)

## Carry the identity into a screen

Use the [brand contract](catalog/brand.json) to recognize the same family across products. Yogurt 3.0 unites *Flat Matte Atelier* materiality with the [3-Layer Optical Color Order](PHILOSOPHY.md#4-three-productive-tensions-where-yogurts-voice-emerges) (*Silent Chrome* + *Calibrated Semantic Reality* + *Singular Focal Signal* `#E27D31`). Make each decision in the context of the task.

| Decision | Apply it to the screen | Check the result |
| --- | --- | --- |
| What must someone notice? | Start with the object, its state and the available action. Reserve emphasis for a real exception or a consequential choice. | [Reading order and placement](docs/screen-composition.md#spatial-placement-grammar-and-visual-critique) |
| What belongs together? | Group with spacing and type before adding a surface or a divider. Preserve the reading edge as labels wrap. | [Geometry and type](docs/design-system-rules.md#interface-geometry) |
| Who or what is acting? | Keep company, project, person and agent identities distinct. Use the original marks and keep names legible through a change of face. | [Identity choices](docs/component-composition.md#identity-and-workspaces) · [Company signature](design/assets/logo/openboa-lockup.svg) |
| What has actually happened? | Name the object and the available action. Distinguish a sent request from a verified effect. Offer recovery where the problem occurred. | [Product language](design/content/terms.json) · [Feedback and data](docs/component-composition.md#feedback-and-data) |
| What should move? | Apply the [motion defaults](docs/motion.md#motion-defaults) to changed text, surfaces and geometry. Preserve focus and the ability to interrupt. | [Motion roles](catalog/motion.json) · [Transition review](docs/motion.md#reviewing-a-composed-transition) |

Before adding a variant, [test whether it needs a separate rule](docs/design-system-rules.md#when-is-a-separate-rule-necessary). Apply a shared correction at the [source of the decision](docs/design-system-rules.md#one-source-for-ui).


## Match the target

Build with the public React package in Next.js or Vite. A desktop app loads the same React UI in a WebView and consumes the generated macOS native surface header (`@openboa/yogurt/native/YogurtSurfaceTokens.h`) so window chrome matches the WebView canvas with zero seam. Tailwind CSS v4 consumers can bind directly via `@openboa/yogurt/tailwind.css`, and cross-tool token consumers via W3C DTCG `@openboa/yogurt/tokens.dtcg.json`. [Native stack decision](docs/native-stack.md)

A Web CSS entry gives a class and semantic HTML. A web example gives a runnable local specimen. A guide example illustrates state choices with invented facts. A contract describes the intended behavior. The catalog records availability and tier for each target. If the needed adapter is missing, record the gap and the proposed owner. A project may deliver a reviewed local implementation under its own name and evidence.

For a production dependency resolve the owning project’s accepted release and target. The SDK contains typed React exports. A production release requires the consuming project’s chosen pin and target checks. [Renderer evidence](docs/engineering/controls/component-library/verification.md)
