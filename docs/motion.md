# Motion

Use motion to make input, changes and current work legible. The [component motion catalog](../catalog/motion.json) records the intended treatment for each component and editable block. Check [renderer evidence](engineering/controls/component-library/verification.md) for observed behavior.

| Interaction | Yogurt treatment |
| --- | --- |
| Press and result | Keep the target and label steady. Show pending and success when the host reports them. |
| Direct manipulation | Keep the visible value coupled to the pointer or keyboard input. Apply settling after release. |
| Choice and navigation | Change displayed content and accessible selection together. A rapid reversal follows the latest input. |
| Layers | Reveal the surface at its anchor. Set focus when it opens and restore focus when it closes. |
| Autonomous work | Apply Optical to changed log text. Pulse each link only during its observed transfer. Preserve the draft, caret and reading position as events arrive. |
| Reduced motion | Keep meaning, focus and input feedback available with travel and repeated animation removed. |

The catalog assigns each entry one primary motion role. Shared controls keep that behavior in composed screens. Foundations, reading text and figures with fixed meaning stay in place. Editing and selection keep the active value readable immediately, and a motion cue settles around it. Choose a host result before presenting success or failure. A directly manipulated item stays coupled to the drag until release, even when animated settling is reduced.

## Motion defaults

Apply the same rules to shared components, composed screens, generated interfaces and previews. Decide what changed before choosing a transition. Each changing part gets one treatment.

| What changed | Default | Boundary |
| --- | --- | --- |
| Words or displayed information | **Optical** resolves incoming titles, labels, descriptions and discrete readouts in their own character positions. | Keep unchanged copy and empty space still. Keep editing, typing, selection, live announcements and continuous updates immediately readable. |
| A surface or control state | **Bayer** changes the coverage of a fill on the shared cell grid. A whole surface wipe can cross the empty area of that surface. | Keep the pattern inside the affected face. Preserve the mark, focus cue and neighboring controls. |
| Shape or layout | **Geometry** carries a boundary, joint or indicator from its visible position to its new position. | Keep a stable anchor. Preserve the input target and reading order through interruption and reversal. |

Geometry describes the movement of the object. Optical and Bayer describe how its ink and surfaces change. For example, an expanding disclosure changes height around its trigger, reveals new copy optically and leaves its unchanged background alone. When the background itself changes with an optical reveal, include only the changed paint. Never apply a second reveal to the same pixels.

Use the [existing timing and spacing roles](#motion-cell-spacing). A different default needs a [specific interaction that fails](design-system-rules.md#when-is-a-separate-rule-necessary) under the shared rule. Preserve immediate feedback and accessible meaning in every case.

## Web renderer defaults

With `CausalShutter`, put only the content that changes inside the reveal. Key it to the displayed revision and keep the wrapper mounted. Leave persistent labels and live status outside. When a controlled switch also emits a form input event, update selection immediately and use `useDeferredValue` for the derived presentation if that event would cancel its own reveal. Subsequent user input must still interrupt the sweep.

Read shared timing roles from the [UI tokens](../design/tokens/ui.json). For a control with a dedicated transition, check its owning specification and the installed renderer. When the two differ, record the observed behavior with the revision under review.

The web renderer uses a viewport wipe for appearance and material changes, an optical shutter for tabs and routes, and a silhouette-clipped sweep for dual-face marks. Check the combined result when more than one of these defaults applies.

### Discrete changes

Keep the component mounted and use the record ID as the row key. MetricCard, numeric table cells, RecordFacts, badges and receipt facts compare the displayed value. For example, switching from the opening to the closing balance changes $142,850.50 to $142,870.50. Only the tens digit gets Optical. A new grouping or precision resolves the affected number together. The DOM contains the final value throughout.

Plain titles and row values follow the same rule. Rich children own their feedback. A containing reveal takes precedence so a nested value never needs a second shutter. Keep editable text, urgent alerts and continuous streams instantly readable.

Give selection to the row that owns it. A newly current agent, source or thread gets one Bayer pass in reading order. Deselection clears the previous pass. Repeating the current selection leaves both rows still.

### Navigation within a screen

Keep the outside shutter keyed to the section while its navigation stays mounted. Put a second shutter inside the detail area and key it to the displayed record. For example, choosing IconButton from Button changes the title, example and guidance. The component index, Preview label and installation action stay readable. A different selection gets its own feedback on the row.

Optical compares the text at each sampled position and the paint of each surface independently. Keep persistent elements in stable positions. Only the short band currently drawing operators replaces the visible letters. A click inside the panel releases that band so the control can respond immediately. Reserve the viewport wipe for a change to the whole application. A theme preview inside a workspace owns its own surface.

### Workspaces and activity

Keep the shutter mounted across a change of view. Trigger it with the visible view or object identity. Preserve the draft, selection and scroll position of each retained panel. A hidden panel does no work. Only its incoming visible copy resolves on return.

In a compact log, keep a stable slot for the latest event. Its updated title and attribution own the optical ranges. A surrounding route skips the log, and the underlying words stay accessible throughout. A change of selection gets a control-sized Bayer edge behind the incoming row. A replacement editor or preview gets one surface wipe. Keep focus and typing immediate.

Inspect a frame during the change. Verify that ranges cover the new words and the canvas paints actual ink. Verify the intermediate Bayer edge inside the changed face, then check that both effects settle on interruption and disappear with reduced motion.

## Scope of a transition

Choose the smallest area whose meaning or paint changed. Keep the input response immediate, let the change travel from its cause and leave the settled state still. Keep values, labels, focus and accessible state current throughout. Use the shared press, indicator, expansion and settling roles for small changes. Reserve the stepped front for reveals.

| Change | What moves | What stays still |
| --- | --- | --- |
| An OTP slot gains focus | The optical `+` contracts to a point. Bayer cells sweep only the active slot's face. | Show real digits immediately. Leave unrelated slots still. After the host confirms, close the gaps continuously and settle into one confirmation. |
| A checkbox or radio changes | Sweep the fill inside the changing face. Draw the check, mixed line or radio dot independently. | The mark stays legible above the fill. The label and focus ring stay in place. |
| A solid tab changes | A rectangular face travels between labels. A Bayer edge follows each side’s velocity and disappears at rest. Carry the ink contrast across the face. Reveal only the incoming panel, including a return to the first tab. Keep the initial render still. | Use the same 6 px corners while moving and at rest. Leave the 8 px rail and all labels in place. |
| A disclosure opens | The vertical stroke of `+` shrinks into `−`. Reveal incoming words in place as the panel opens. Replace each incoming character in its own space until it resolves. Use the Bayer edge for rows of actions, tasks and data. | The horizontal stroke, the trigger baseline and the revealed body at rest. |
| An anchored layer opens | The surface arrives from its anchor with a short Bayer edge. Start hidden before motion begins. Resolve incoming menu labels together in their own character slots. | Keep the focus outline, shadow and text outside the surface mask. Preserve selection marks, shortcuts and the trigger. |
| A preview changes | Use a single Bayer pass for a replacement surface. Resolve changed titles and descriptions optically in a retained preview. | Streaming updates keep the existing surface and focus. |
| A switch changes | A press extends the thumb slightly. On release, the Bayer edge and thumb follow the same curve in either direction. | The label and hit area stay fixed. The track settles to a uniform off or on fill. |
| Work is pending | Open the optical point into `−`, `+` and `*` inside one cell. Hold each shape briefly before reversing. For fields, pass a boolean `busy` throughout the request cycle so the editor keeps its width. Reuse the search icon slot and keep Clear available. | The label baseline and the reserved space. Stop the loop on pause, completion or failure. |
| A placeholder is visible | Fit the placeholder to the expected text measure. Reserve the full line box and leave at least three quarters of it transparent. Let separate clusters of Bayer cells pulse in place, each cell belonging to just one phase. Offset adjacent lines slightly. Omit the solid base, traveling highlight and glyphs. Hold the pattern still in reduced motion. Resolve the incoming text optically when it arrives. | Line lengths and gaps between lines. |
| Progress is known | Show the first measurement at its reported width. Keep the native progress element mounted and discard the moving band before revealing the measured fill. Advance both bar and segmented fills in short steps from the displayed boundary. Switch whole Bayer cells on in rank order and off in reverse order. Confine the pattern to the moving edge, at most sixteen detail cells wide. Settle to solid ink, including at partial values. | The native value, readable label, empty track and completed fill. |
| Progress is unknown | Pass a short Bayer wave in reading order. Build the leading edge quickly and release the trail one cell at a time. Keep the grid fixed as the wave crosses the ends. In reduced motion the band rests at the center. | The track bounds. Omit the percentage and native value. |
| A day, toggle or action changes state | Pass a short band through the changing surface once. | Keep the text, surrounding gutter and keyboard target clear. Hover and idle states have no pass. |
| A labeled action resolves | The pending `*` becomes `=` on confirmation. Failure gets its own label and `×`. Clear the previous words before revealing incoming status text optically. | The target and the space reserved for the pending label. |
| A value crosses a threshold | The needle or filled cells follow the input. `1` and `0` can identify real binary states. | The track and the meaning of missing data. |
| Optical sweep | Each visible character cycles through a short, independently shuffled sequence of operators. Settle in reading order with slight variation between neighbors. A mark keeps its silhouette. Include the painted area of a background that changes. | Unchanged backgrounds, gutters, gaps between words and empty rows. |
| Bayer wipe | The ordered pattern carries a whole surface across the boundary, including its negative space. | Neighboring surfaces outside the owner. |

Draw the same vector operators on marks and content. The switch thumb communicates direction. Keep lettering off the track.

Use the existing control timing for local changes. The edge travels with the part that moves and settles with it. Check both directions, including reversal and right-to-left layouts. Skip the patterned edge in forced colors and reduced motion.

Release temporary glyphs on the first navigation, selection, edit or dismissal. Filtering a list must never replay its entrance. Keep form values, code and logs readable. A disclosure that loads open can reveal its text on reopen.

Use the same cadence and reading direction for both panel reveals. Test a short label on a wide surface, then change the surface itself. Sample the middle frames in both cases. Optical ink may enter the empty part only in the second run. Bayer dots should reach it in either run. In a third run, change the motion preference during playback and check the final state.

The `CausalShutter` modes `optical` and `dither` select these reveals. Keep working text intact for selection, links and assistive technology. Hide only the original ink in the exact positions occupied by temporary glyphs. Release each range as its final character returns. Skip replacement when precise segmentation or masking is unavailable. Use `decodeText` only for decorative lettering. The `bayer` mode is a separate hold gesture whose fill follows actual progress. Never use elapsed animation time as proof of success.

## Motion cell spacing

Use `motionCell` in the [UI tokens](../design/tokens/ui.json) for the distance between cell centers in CSS pixels. The Bayer matrix stays 4×4 at every spacing.

| Token | Spacing | Where it applies |
| --- | --- | --- |
| `--yg-cell-detail` | 2 px | Checkbox and radio faces, action and day transitions, progress, placeholder lines and expanding panel edges |
| `--yg-cell-control` | 4 px | Switch track, active OTP slot, hold fill and theme wipe |
| `--yg-cell-surface` | 8 px | Canvas Bayer dither |
| `--yg-cell-optical` | 12 px | Optical operators on changing surfaces. Text uses measured character positions. |

Canvas renderers treat the spacing as a minimum. They can increase it to stay within the grid limit. Each dual-face mark keeps its native 11×11 grid as the artwork scales.

Anchor the Bayer grid to the track or face. Move the coverage boundary in whole cells. A cell that has settled behind a moving edge must stay settled until the direction reverses. Clip corners once, after combining the ranks. A passing accent must leave both endpoints clean. Direct manipulation follows the pointer without delay.

Settle optical text immediately on selection, scrolling within its content or a viewport resize. Scrolling an unrelated region leaves it alone.

Inspect several middle frames at actual size. Look for distinct cells beside the moving thumb, a clear selection mark and readable digits. Check both ends for stray cells or gaps.

## Reviewing a composed transition

Use the [UI quality criteria](design-system-rules.md#ui-quality-criteria) when defaults meet. Identify the smallest object that explains the change. A new face on a mark can carry its own optical sweep while its label stays readable. A change of material can involve the whole surface. Watch for two reveals competing for the same input.

Exercise the public control inside the target screen with the real input sequence. Inspect the first change, distinct intermediate frames and the settled result at working size in both appearances. A correct end state or a running animation alone cannot establish that the transition worked. Record the trigger, observed frames, renderer and revision. Reject a missing midpoint, a duplicate reveal or motion outside the changed area.

- Change a selection. Verify that the resulting text still resolves after the initiating input event. Keep the current accessible status separate from the moving ink.
- Advance the caret through an OTP field. Check the active slot and the closing distance between slots during confirmation.
- Switch from unknown progress to a small measurement. Check the first frame in both directions. An unmasked full track must never flash. Then advance, reverse mid-step and reset. Check that segments change in reading order, that the same cells clear in reverse and that the settled fill has no holes. Include a full zero-to-complete update.
- Keep a populated search focused while work begins. Check the caret and Clear action. Watch a labeled button move through pending, success and retry. Check the accessible label immediately and the settled width after each change.
- Watch a skeleton through a full cycle. Adjacent regions must gain and lose density while the cell grid and line bounds stay fixed. Check the combined footprint of both phases across a full repeat. Check that the pattern stops when content replaces it.

At normal speed, reverse the change before it finishes. The first frame after reversal should follow the visible position. Make another choice and check that the final indicator, content and accessible selection agree with the latest choice. A canceled press must produce no action. With reduced motion, remove travel and repetition while retaining immediate feedback, focus and the result.

## Dual-face marks

The solid artwork keeps its own pigments. The moving glyphs use the same ink as the geometric face, clipped to the silhouette. Leave the adjacent name and description readable. A panel revealing a mark owns that entrance. An explicit change of face still animates inside the panel.

Reverse the mark in mid-sweep. The same tiles should retrace their path from the visible boundary, taking only the time needed to return. During an entry delay, selecting the face already on screen cancels the pending reveal. Turning on reduced motion while waiting or moving settles immediately on the requested face. Turning it off leaves the mark at rest.

## Living Culture Soft-Body Physics & Optical Peripheral Props (12×8 Matrix)

The unified `AgentAvatar` (`LivingCultureAvatar`) composes twelve distinct sculptural organic forms (`arch`, `pear`, `dome`, `drop`, `mound`, `puff`, `cloud`, `sprout`, `pebble`, `clover`, `ghost`, `star`) paired with eight calibrated matte mineral pigments (`sage`, `ochre`, `coral`, `teal`, `violet`, `rose`, `sky`, `moss`) for 96 deterministic unnamed cultures driven by 120fps volume-preserving soft-body physics, form-specific buoyancy/agility, spring-lagged secondary contour follow-through, asymmetric eye acting, tactile click pokes, and a dynamic ground contact shadow across six causal states (`ready`, `thinking`, `working`, `waiting`, `blocked`, `done`).

Every avatar body remains permanently organic solid—never dot-matrixed or fragmented—while twelve pure-2D flat-matte situational and emotional mini-objects (`laptop`, `magnifier`, `wrench`, `document`, `bulb`, `card`, `coffee`, `shield`, `medal`, `heart`, `bolt`, `zzz`) and 10-ray `done` firework bursts materialize and vanish around the silhouette periphery via quantized `· + − = × * 1 0` optical shutter curtains (`ready` carries zero peripheral clutter and zero main-thread loop).

[Open the living culture gallery](https://yogurt.openboa.ai/agents) to inspect all 96 combinations at 24 px and 96 px across all six states. Matte Charcoal (`#1A1A18`) eyes guarantee ≥ 4.5:1 WCAG AA contrast on every pigment. Once settled in calm idle states (`ready`, `done` after its burst, or `blocked` after impact), the JS spring scheduler suspends completely (zero main-thread `requestAnimationFrame` ticks or DOM attribute mutations) and hands off to a subtle, phase-staggered GPU-composited CSS breath (`data-idle-breath="calm"` or `"subtle"`, plus a quiet periodic eye blink in `ready`) so resting cultures remain calmly alive without CPU churn. Offscreen cultures suspend both playback and compositor breath via `IntersectionObserver`, and `prefers-reduced-motion: reduce` holds clean representative stills while preserving state labels.
