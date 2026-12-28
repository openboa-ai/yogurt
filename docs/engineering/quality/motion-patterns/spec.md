# Motion patterns and gallery alignment

> Historical design record. For current installation, use the [public SDK entries](../../../using-yogurt.md#web). Find each working example on its owning component page. The [guide contract](../../guidance/vite-guide/spec.md) supersedes the separate gallery, distribution and discovery instructions below.

[Issue #8](https://github.com/openboa-ai/yogurt/issues/8) records the request. The owner asked to repair gallery alignment and use a wider set of interactive patterns. The first review covers capacity, inline mentions, focus, plans, text limits, contextual tooltips, dropdowns, dropping files, commands and expandable activity.

## Gallery

Give the header and catalog a common reading edge. Size an example by its content. Center isolated controls, use a readable measure for fields and forms, and use the whole stage for workspaces, wide data and compositions. Keep one spacing rhythm across the preview and the variations. Verify isolated controls, a picker, dense data and a workspace at 320, 768 and 1440 CSS px. Check actual geometry, clipped text and focus as well as successful renders.

## Web patterns

Publish the named Web patterns from `@openboa/yogurt/motion-patterns`. The guide offers interactive examples driven by local data. Consumers supply storage and plan values, names and actions. A focus choice delivers a setting without starting a system action. Mentions replace only the token where the caret is, with keyboard selection and Escape dismissal. A character limit stays near the editing field. Tooltip and select respect keyboard reopening and reduced motion. File drop and the file input report local selections to the caller. Command selection reports a command ID once. Activity expands from the same surface and reports the supplied task state. The Web patterns use original geometry, copy and motion values.

## Evidence

Check focus retention, real input, cancel, repeat and reduced motion. Confirm that native templates and existing package exports still pass their previous checks. Report Web visual evidence for these examples and preserve the declared renderer availability for the existing library.

## Additional patterns

The owner added streaming replies, inline suggestions, a prompt box, a thinking indicator, expanding and fanned cards, statistic and profile cards, loading and success feedback, clipboard feedback, tabs, a dynamic menu, a bottom bar, a segmented control, sidebar collapse, a command palette, step progress, OTP and a switch. Provide working Web cases using the common controls and task-owned state. The sample streaming sequence uses local data. Clipboard feedback follows the real browser result. Every sample includes a way to cancel or change a reversible choice when the interaction calls for it.

Range, password guidance, checkbox lists and stepped dials are also in scope. Values stay keyboard-accessible with a visible current state. The password indicator describes local input checks. Drag and key changes select the same discrete dial values.

Include agent steps, hold to confirm, smooth tabs, slide to confirm and notifications. Hold and slide operate on one explicit caller action, cancel safely on release or interruption and offer a keyboard action. The gallery shows agent steps from the supplied state and notifications from actual fixture events.

## Review delivery

Publish a temporary branch preview for hands-on review. Keep the comparison and existing library reachable from the preview. Leave the pull request unmerged until the owner finishes reviewing. Include additional reusable patterns identified during the catalog review and expose them as interactive examples.

The owner selected an expandable task list for additional refinement. The list shows supplied queued, running, done and failed states, a count derived from the dataset and expandable child steps. A quiet travel indicator marks the first active row. A check draws when a task completes. Motion reduction leaves status text, counts and disclosure available. The fixture can advance, fail and restart without starting an external task.

## Component visual refinement

The owner asked to improve the visual quality of the components across both catalogs. Refine the static control, field, selection, card and layer geometry before applying motion. Use Yogurt's existing type and palette. Interactive elements use compact boundaries, consistent label and icon placement, and a visible focus treatment. Use soft surfaces to group related information and reserve stronger contrast for the active item and primary action. Keep the size and content footprint stable when motion begins.

Apply the refinement to shared Web styles and to the standalone patterns, with before and after capture of representative controls in light and dark at mobile and desktop widths. Verify single activation, focus, overlay geometry, task state and reduced motion. Deliver it to the existing draft preview for hands-on review.

## Cart quantity control

The owner requested a cart action that opens into a quantity control within the same row. The add button expands from its trailing edge, reveals the current count and exposes decrease and increase controls. Decrease removes the line at one. A held button repeats within the available quantity and a held decrease stops at one. Releasing, moving away, Escape or losing focus stops the repeat. Keyboard activation changes the count once and removing the last item returns focus to Add. Reduced motion keeps the state change and removes the transition.

Expose the controlled Web pattern from the existing motion package. The catalog uses local grocery quantities and a derived subtotal. The example records a preview action only. Verify the opening, increment, decrement, remove, repeat, limit, subtotal and keyboard behavior in the existing draft preview.

## Shared geometry and surfaces

Use the corner roles in the current geometry tokens for interior controls, controls and panels. Keep the round role for circular controls and elements whose shape conveys their state. Generate panel and layer insets, inline and stack gaps, layer offsets and expansion timing from the shared Web and Native token source. Keep the existing color palette, type family and wordmark. Use the same control height across the motion examples. The gallery aligns specimen titles on one inset and centers each preview within the available width. Wide specimens retain their readable content measure. At 320 CSS pixels the cart keeps the product and quantity on one row with the shared control dimensions. Show the same alignment before and after expanding Add.

## Interface hierarchy

Use a tight gap for related parts inside a single control, an inline gap for adjacent controls, a stack gap for independent rows and a section gap between groups. Small anchored menus use their layer inset. Use the panel inset for content cards and the sheet inset for modal content. Keep a list's main action, secondary text and status readable on both ambient and raised surfaces. Use type roles for display, headings, labels and supporting text. Body and labels use distinct roles and weights. Use tighter heading tracking and dedicated tracking for small metadata. Export matching metrics for Web and Zig.

Verify the hierarchy in the gallery at the item level. Use a focus setting that changes the emphasis of example notifications and a billing cadence that changes a single plan's price and terms in place. Give each state a plain-language indicator and keep the surrounding panel stable across changes.

## Product patterns review

The owner asked to remove Expressive motion from the guide and improve the remaining patterns for product use. Remove that section and its guide-only examples from navigation, search and the preview build. Preserve the identifiers of the remaining patterns. Open one pattern at a time from a searchable grouped index, with a direct link for each example and a compact index on narrow screens. The focused preview uses the width and structure of the pattern itself. Use lists for comparable items and a separate surface for a distinct task, with labels and actions on consistent reading edges.

Use realistic workspace examples for the input, command, review, data and feedback patterns. Show the relevant initial state and make the available action clear. Use the shared controls and tokens for examples that currently render browser-default buttons or fields. Refine the actual Web patterns for note and attachment input, task progress, cards and command selection. Preserve their existing callbacks, keyboard operation and reduced-motion behavior. Keep examples local and free of real application side effects.

Verify the full retained index and its direct links at desktop and narrow widths. Verify search, selection, focus, history, dark appearance and the removal of the retired examples. Capture the initial and working states of representative task, input, command, data and feedback specimens. Deliver the change to the existing draft preview for hands-on review.

## Geometry and type revision

Reserve circular and capsule corners for identities and controls that communicate travel. The display role uses 40/44 Rethink Sans. Use short feedback for a press, 150 to 250 milliseconds for most state changes, and up to 300 milliseconds for a surface expansion. Use the control geometry and interface type roles defined in Component proportions review.

Use the geometry and type scales through the shared token generator and the native output. Preserve palette, font family and company mark. Verify computed values on the actual button and field, test narrow layouts and common interaction states, and make the current scale visible in the design guide.

## Component proportions review

Review the individual components in the pattern index and the SDK library. Keep single-line controls at a shared 28 px minimum with no invisible extension. Use a 6 pixel inner corner, 8 pixel control corner, 12 pixel small panel corner and 16 pixel card and modal corners. Use 14/20 for interface body and actions, 13/18 for labels and actions, and 12/16 for short metadata. Use the 8 and 12 pixel insets for small and regular controls. Keep icon, text, and status baselines aligned with their own control group.

Apply the rhythm to inputs and choices, navigation and overlays, cards and progress, confirmations, lists, feedback, and gallery examples. Give state a local visual expression. Use one clear field boundary and keep progress, help and status within their respective components. Make the dimensions part of actual component styling and verify the original control behavior. Preserve the established palette, font family, public IDs and pattern inventory. Compare the full standalone catalog locally and capture representative desktop and mobile states in both appearances before updating the draft preview. Keep the draft open for visual review.

## Design review across the library

The owner accepted a reference-led review of non-color foundations, the 125 component entries, 14 editable blocks, 78 motion examples, and the guide and workflow screens. Three review journeys connect standalone controls with real compositions: find a record and open its detail, write a request and follow its progress, and review a decision and inspect its result. Use the existing worktree and draft preview for this follow-up. Keep palette values, original identity assets, established font family, public IDs and existing callback contracts. Product examples use simulated, ephemeral state and carry no real product authority.

Review each entry at its rendered size. Identify its action, information hierarchy, supported states, and actual implementation. Agree on the candidate by comparing the resting and active geometry and the visible result of the same input. Route repeated geometry and type decisions through shared tokens. Keep component-specific proportions with their implementation and screen arrangements with their composition. Bookkeeping controls in review examples sit outside the product specimen. Use the same SDK components in isolated and composed previews and keep the prior generated baseline available for visual comparison.

A record view keeps selection synchronized with the detail, offers a path back on a narrow screen, and handles no matches. A request starts as a compact composer, grows for longer text, and reports cancellable progress and failure. A decision leads with its consequence and distinguishes cancel, confirmation and outcome. A retry or interrupted animation must not produce a duplicate action. The guide links the relevant component and block examples to these journeys. The product playbook covers all four existing task patterns and their declared states.

Record web examples in light and dark appearance and at wide and narrow widths. Verify long content, focus, cancellation, keyboard behavior, reduced motion and the actual supported touch geometry. Verify generated CSS and Zig against their shared definitions, and record native observation separately from web evidence. Check the full catalog and its links. Share running examples before updating the draft preview, and keep publication and visual acceptance separate.

## Source-driven interaction fidelity

Use the actual resting geometry and interaction of each approved reference when a matching example exists. Adapt its form and motion to the shared appearance, existing public API, local icon set, and accessible input behavior. Preserve the visible intent of the reference through interrupted input and reduced motion. Record source reuse terms before incorporating code, with the required notices in the deliverable. Use the same geometry and state-change principles for controls without a matching reference. Check original and rendered geometry at the same scale, then verify against a product composition.

### Geometry-preserving ports

The owner selected Yogurt implementations with the reference geometry and timing. Preserve the original width, height, proportions, spacing, state arrangement and motion where a matching example exists. Map color and font family to the existing system. Implement these rules in the existing TypeScript and CSS. Keep the SDK's component IDs, inputs, callbacks, focus, keyboard and reduced-motion behavior. Compare the running control against the observed reference at equivalent size and state. Distinguish geometry measurements from visual acceptance and from renderer-specific evidence.

### Shared controls and composition

The owner selected a shared token revision followed by a review of every web component, editable block and motion example in the existing guide. Use one scale for repeated geometry, type hierarchy and movement. Resolve those values from the SDK's token source in CSS and expose the same numeric roles to native clients. Preserve the palette, font family, signature, component IDs, props and user-visible action semantics.

| Role | Design rule |
| --- | --- |
| Actions and fields | Use the shared 28 px single-line control height for all emphasis and pointer types. Center the icon and label on the same line. Preserve a stable footprint during work. |
| Shape | Use 4–8 px for inset parts and ordinary controls, 12–18 px for compact surfaces and floating menus, and 20–28 px for cards, sheets and featured input. Reserve full rounding for tracks, thumbs and traveling selection. |
| Space | Use 4 or 6 px within a label group, 8 or 10 px between related controls, 12–18 px within a group, and 24 px between groups. Use a single start edge for the content and actions of a composition. |
| Type | Use Rethink Sans at 14/20 for actions and interface copy, 15/22 for editors, and 16/24 for reading. Keep compact labels at 13/18 and metadata at 12/16. Give inline labels, headings, and numeric metrics distinct weights and tracking. |
| Motion | Give a press immediate feedback. Let the active marker follow selection. Bring a floating surface from its trigger. Let larger areas reflow with a slower arrival. Short interruptions resolve to the latest user intent. |

Reuse component styling in guide compositions. Keep separately measured dimensions when a gesture or unusually shaped feature depends on them. Reduced motion, keyboard and touch paths retain the same information and callbacks. All guide data and actions are local fixtures. This revision goes to the existing review preview for hands-on inspection.

Verify resolved CSS against the shared token source and regenerate the Zig constants. Check baseline and active examples in the full Web inventory across light and dark, narrow and wide widths. Exercise focus, reduced motion and interruption on the affected families. Compare a browsing workflow, a composer and a decision with their standalone controls before updating the draft. Report Native visual evidence only from a running Native host.

### Filled surface treatment

The owner selected filled surfaces and asked to establish an achromatic component baseline before refining individual patterns. Use neutral steps for canvases, cards, fields, popovers, hover, selection, and state treatments. Use an inverse neutral fill and foreground for prominent local controls such as Send, Stop, active tabs, and the tooltip. Use a quiet neutral marker in the bottom bar. Preserve the words, marks, fill changes, and typed state that carry meaning when hue is absent. Keep tinted materials and deliberate brand emphasis opt-in. Preserve a visible keyboard focus treatment and a system focus indicator in forced colors.

Keep the numbered palette, geometry, motion, and public component APIs. Verify resolved fill and foreground colors in light and dark, including the resting and working prompt, navigation selection, open command palette and dropdown, and drag-over. Verify that status roles remain legible and that deliberate brand emphasis is still available. Exercise the same controls with reduced motion and check the generated native role table.

The prompt uses a 380 px measure, a 52 px resting height, a 24 px corner and a 32 px visible action. Text growth keeps the action at the trailing edge. The 30 px thinking line opens above the text, and Send turns into Stop in place. Enter submits and Shift+Enter inserts a line. Composition events retain text entry. Touch leaves the visual circle unchanged and extends the hit area. Confirm that the composer closes its status when the host stops, and verify layout with reduced motion.

Keep the prompt and character-limit editor free of a visible perimeter stroke in ordinary appearances, including keyboard focus and text entry. The prompt keeps its existing surface and visible caret. The character-limit card changes to a neutral field fill while its editor has focus. Use the system focus indicator in forced colors.

### Individual specimen review

Review matched specimens side by side in their empty, active and completed states. Use shared values only where they resolve to the intended dimensions and motion. Preserve each specimen's content arrangement, nesting, visible action, and state-specific scale in its component or recipe. Initial and interrupted frames must preserve what input was taken and how to proceed. Exercise pointer, keyboard and reduced-motion paths in the running guide. Retain local measurements or captures so the owner can distinguish a shared style change from an individually checked port.

The mention composer uses a 320 px measure, 24 px corner, 16 px inset, and a 16 px editor on a 32 px line. The file drop uses a 296 × 216 px surface with a 28 px corner and a centered 72 px mark beginning 38 px below the surface edge. The checklist example shows four 48 px rows and fits any item count in the SDK. The spring picker keeps a 232 × 52 px trigger with a 16 px corner, and its list aligns to the trigger.

### Color during interaction

Use the shared numbered palette for information that the interaction reveals or changes. Keep surfaces, routine hover, and selection containers neutral. Preserve labels, shapes, and position so the same state reads without hue.

| Interaction | Color and state |
| --- | --- |
| Storage | Use blue, pink, and neutral consistently across category segments and dots. Selecting a category draws attention to its segment as the other segments recede. Collapse restores the overview. Keep a meter without category data neutral. |
| Switch | The track turns green as the thumb moves into the on position. The off track stays neutral. Resolve the same active and thumb roles for Web and Native. |
| Character limit | The counter and arc start neutral, turn orange near the limit, and turn red at the limit. Deleting text restores the earlier state immediately. |
| Spring picker | Let callers optionally give each option a neutral, in-progress, review, or done marker. Orange, blue, and green identify the last three states. The selected marker travels with its label. Keep the menu, highlight, and check neutral. |
| Verified result and rating | Show green on completed action feedback, the accepted file mark, and the savings indicator. Use yellow on filled rating stars. |

Confirm the role and corresponding text or position in light and dark. Check rapid reversals, pointer and keyboard interaction, and immediate state with reduced motion. The behavior and default labels of existing callers remain valid.

### State transition profiles

Apply each supported interaction's established spring response, displacement, sequencing, and stagger before comparing the rendered result. Keep separately timed movement for a switch thumb, a picker surface, a selected row, and changing text. Picker options reveal from the anchored edge and leave in reverse order. When room permits, the picker and its bottom-opening menu rise together. Its highlight follows the active row, and the outgoing and incoming status carry their own markers. A switch stretches its thumb along the direction of travel and changes track color during the same move.

Keep the editor values and accessibility state available throughout the motion. Keyboard focus and listbox selection remain owned by the control. Reopening, reversing, or changing a choice settles on the latest input. Honor reduced motion immediately. Verify each exercised state in the browser and record the scope of any frame comparison. Keep the established dimensions, appearance roles, and absent editor perimeter strokes.

The standalone catalogs include the same shared motion styles as the Web package. Verify an actual intermediate animation frame in addition to the settled state. In the spring picker, animate menu height and opacity independently, start with the current row highlighted, and draw the newly selected check while the trigger value rolls. Commit the choice to the caller immediately, then start folding the menu after 240 ms. Dismissal cancels any pending fold. Reduced motion applies selection and closure together.

### Motion review across the catalog

Review each of the 78 retained Web specimens. Exercise each control at rest, during its decisive interaction, and after it settles. Match distinct motions to their cause: traveling highlights and fills, rolling labels and counts, press and drag response, and pending, success, cancel, or dismissal where supported. Preserve existing public IDs, semantics, accessibility names, controlled values, and focus restoration. Keep the existing palette and typography. Retain authored interaction behavior when there is no corresponding specimen.

The spring picker integrates its live motion state in bounded frame steps. The height, lift, width, opacity, chevron, press impulse, each row, each check, and both edges of the highlight keep their own response. An interrupted transition retargets the current position and velocity. The rendered height can overshoot while option hit areas stay anchored. Stop the frame loop when it settles or when the component unmounts.

The guide may use a timed fixture to show processing. A file selection reaches its caller immediately, and SDK progress represents work reported by that caller. The guide performs no file transfer and starts no real storage cleanup. New input replaces an earlier local demonstration. Gesture examples must also work by button or keyboard, and canceled gestures return to rest. Reduced motion preserves outcomes and removes visual travel. The review records actual exercised states and which examples received an individual motion comparison.

Keep the motion phases visible on the controls that own them. Clipboard success rolls its label and indicator together, then returns to ready after 1.8 seconds. A controlled action can collapse into a spinner while pending and expand into a result with a drawn check. A streaming reply expands from its first line as words arrive. A continuous slider allows rubber resistance outside the track while maintaining a clamped, keyboard-accessible value. Verify real intermediate frames and the settled outcome for these transitions.

The comparison gallery exercises the handle travel and keyboard value of the scrubber, the rotating wheel and its settle behavior, the toolbar's traveling active marker, and the reversible follow action with a rolling count. Notification cards fan out for inspection. A horizontal swipe may dismiss a card, and a partial drag returns it to rest. The explicit dismiss action and reduced-motion behavior provide the same outcome. These fixtures use local data.

Hold confirmation shows the holding label after 150 ms and a drawn check after completion. An early release drains the remaining fill at 300 ms per full track. A new hold authorizes its action only after a fresh uninterrupted 1.2 seconds. The existing two-step keyboard confirmation remains available.

Maintain usable geometry and contrast while a control is activated, expanded, dragged, or retargeted. Ordinary Web boxes use neutral surface fills and spacing without a perimeter stroke. Keyboard focus uses a distinct internal cue, and forced colors retain a system indicator. Validate representative live interactions at 320 and 1440 CSS px in dark and light appearances, including intermediate frames, visible text, and clipping.

Keep the interval handles reachable as they converge. The motion example requests a 34 px gap where the track permits it, rounded to the allowed step. The shared control preserves the previous value contract by default and accepts the requested gap as an option. Constrain value bubbles to the visible card at the extremes while preserving the merge and directional tilt.

Apply mention caret restoration when the corresponding controlled value is committed. New text input cancels any pending caret change. In a series of selections, each choice replaces only the current token.

Review the writing suggestion, activity island, billing card, command palette, expanding menu, smooth tabs and sidebar in both resting and active states. Keep the writing suggestion readable at narrow widths, align billing controls to the card, reserve space for expanding panels, and include the visible rail in narrow sidebar specimens. Verify these arrangements at 320, 768 and 1440 CSS pixels while retaining their existing interactions.

Verify the billing action through its entire review sequence. The fluid action uses the full card width at rest and on completion, and contracts to a circle matching the row height while pending. Hidden content does not determine the center of the spinner or the outcome. Verify both billing periods and a period change during a pending review. For the password specimen, preserve the width, text alignment, focus and eye position through input, reveal, conceal and deletion. The strength label and guidance remain readable at the minimum review width.

Keep the storage result label on one line inside its disclosure. At narrow widths the cart must show the product name beside the quantity stepper, pill tabs remain a single row, and the elastic range keeps enough track width to separate its tick labels.
