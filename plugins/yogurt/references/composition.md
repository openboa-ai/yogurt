# Composing a screen

Start with a real task and representative content. Identify what someone must recognize first, which facts they need to decide, and what action is available in the current state. Make a quick layout with that content before choosing controls. Use the project's installed Yogurt patterns and tokens to implement the layout.

Open `docs/screen-composition.md` in the pinned SDK for the desktop layout and action defaults, then use `docs/component-composition.md` to select component IDs or an editable recipe. If the pin predates those guides, use its design rules and component catalog. Resolve the selected component IDs for the target before proposing imports. Use `yogurt list` to discover editable blocks.

Open autonomous work on the current result or the object being changed. Selecting an agent reveals their contribution. Keep chat screens, message inputs and thread destinations out of all routes, including secondary panes. A person changes direction by editing the affected object.

| User task | Start with | Check the layout at a smaller window |
| --- | --- | --- |
| Read or complete one focused task | Use one reading column. Place the main action next to the facts or input it acts on. | Keep the reading order and the relationship between the action and its subject. |
| Switch among several ongoing tasks | Give the task list and selected task distinct areas. Preserve the selected item when the user inspects a result or switches tasks. | Show one pane at a time when side-by-side reading becomes cramped. Preserve selection, scroll position and the return path as appropriate. |
| Compare several similar items | Align comparable values and labels. Choose a list or table when repeated rows carry the same kinds of information. | Keep the fields required for comparison available. Allow local table scrolling when the comparison needs two dimensions. |
| Return to autonomous work | Show the changed object, the actor and what still needs verification. Open the source from the event. Use a network when it helps explain responsibility or coordination. | Preserve the result, name and return path. Keep the evidence reachable with motion reduced. |
| Give direction | Check the pin for `work-direction`. Show the proposed scope and exclusions separately from the edit. | Keep the edit and its consequences together. Preserve the draft and block stale saves when the revision changes. |
| Decide whether work can proceed | Show only the action needing a decision, the consequence, the scope and the reviewed revision. | Check what happens if the person leaves. Preserve unrelated work and recover the original receipt when they return. |
| Review a result and recover from a failure | Keep the affected object, observed outcome and available recovery together. Give the next actionable step suitable emphasis. | Exercise cancellation, pending confirmation or a return to the task. Verify that surrounding context and focus survive in the relevant state. |

## From outline to layout

1. Use the first heading to orient the reader. Give each subsequent heading a job. Differentiate titles, body, metadata and actions through typography and placement. Place a timestamp beside the information it qualifies.
2. Use shared reading edges and spacing to group related elements. Give items within a group less space than the gap to the next group. Use a surface when the group has a distinct role or needs interaction affordance. Start with the built-in gaps in `Stack`, `Inline` and `Grid`. Check the grouping after labels wrap.
3. Write with real labels and realistic values. Check long names, empty and partial data, and competing states. Keep a genuinely unavailable action secondary to the available recovery. Repeat status or source information only where a second point of use needs it.
4. When layouts compete, sketch both with the same content and work through the same task. Choose based on what someone can find, understand and do at the intended size. Carry the chosen reading and focus order into the narrow layout.

## Brand and interaction

Use the installed `DESIGN.md`, `docs/design-system-rules.md` and `docs/motion.md` as the source for design choices. For autonomous work, use `docs/workspace-patterns.md` when available. The product supplies the observed state and decides which effects are available.

- Keep the company signature, project mark and individual identities distinct. Name each participant even when silhouettes resemble one another. Keep the organic body solid as the surrounding props change.
- Use neutral controls and focus rings, matte surfaces and the installed type scale. Group by spacing and alignment first. Reserve signal color for a meaningful event or commitment.
- Use Optical for changing text and Bayer for a changing fill. Leave unaffected margins still. A transfer can light the connection between two agents while it is observed. A standing relationship alone needs no pulse.
- Read the pin's public entries, stylesheet and `design/styles/ui-tokens.css` before adding app CSS. Bind verified tokens directly. Avoid hardcoded color fallbacks, gradients, colored borders and static card shadows.

## Placement and review

1. Keep status beside its subject. Use one badge and at most one unread dot. Suppress dots on numeric counts.
2. Reserve the trailing edge for actions or comparable values. Use tabular figures for times.
3. Use the installed control sizes, align baselines and preserve the touch target as labels wrap. Keep sidebar header titles on one line.
4. Use intrinsic action widths. Keep discard and confirm together in the footer of a focused task.
5. Give each workspace pane a single leading edge. Reserve a separate surface for a distinct task. Verify that sticky headings and floating layers leave the content usable.
6. Preserve keyboard focus through updates, closing and return. When using `List`, ensure its direct children render list items. Wrap an article such as `WorkEvent` in an `li`.

Operate the screen at desktop (1440 px) and narrow (390 px) widths in both appearances. Check the page edge and drawing background through light → dark → light. Check opaque disabled controls, toast width and stacking above dialogs, long labels and table scrolling without page overflow. Watch a change at normal speed, interrupt it and check reduced motion. Record the renderer, width, state and observation. Limit findings from still images to visible evidence.
