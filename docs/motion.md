# Motion

Use motion to make input, changes and current work legible. The [component motion catalog](../catalog/motion.json) records the intended treatment for each component and editable block. Check [renderer evidence](engineering/controls/component-library/verification.md) for observed behavior.

| Interaction | Yogurt treatment |
| --- | --- |
| Press and result | Keep the target and label steady. Show pending and success when the host reports them. |
| Direct manipulation | Keep the visible value coupled to the pointer or keyboard input. Apply settling after release. |
| Choice and navigation | Change displayed content and accessible selection together. A rapid reversal follows the latest input. |
| Layers | Reveal the surface at its anchor. Set focus when it opens and restore focus when it closes. |
| Conversation | Preserve draft and scroll position. Use text to report the host's current state. |
| Reduced motion | Keep meaning, focus and input feedback available with travel and repeated animation removed. |

The catalog assigns each entry one primary motion role. Shared controls keep that behavior in composed screens. Foundations, reading text and figures with fixed meaning stay in place. Editing and selection keep the active value readable immediately, and a motion cue settles around it. Choose a host result before presenting success or failure. A directly manipulated item stays coupled to the drag until release, even when animated settling is reduced.

## Web renderer defaults

Read shared timing roles from the [UI tokens](../design/tokens/ui.json). For a control with a dedicated transition, check its owning specification and the installed renderer. When the two differ, record the observed behavior with the revision under review.

The web renderer uses a viewport wipe for appearance and material changes, an optical shutter for tabs and routes, and a silhouette-clipped sweep for dual-face marks. Check the combined result when more than one of these defaults applies.

## Scope of a transition

Choose the smallest area whose meaning or paint changed. Keep the input response immediate, let the change travel from its cause and leave the settled state still. Keep values, labels, focus and accessible state current throughout. Use the shared press, indicator, expansion and settling roles for small changes. Reserve the stepped front for reveals.

| Change | What moves | What stays still |
| --- | --- | --- |
| An OTP slot gains focus | The optical `+` contracts to a point. Bayer cells sweep only the active slot's face. | The input shows the actual digits immediately. Its other slots stay still. |
| A checkbox or radio changes | Sweep the fill inside the changing face. Draw the check, mixed line or radio dot independently. | The mark stays legible above the fill. The label and focus ring stay in place. |
| A solid tab changes | A rectangular face travels between labels. A Bayer edge follows each side’s velocity and disappears at rest. Carry the ink contrast across the face. Reveal only the incoming panel, including a return to the first tab. Keep the initial render still. | Use the same 2 px corners while moving and at rest. Leave the 4 px rail and all labels in place. |
| A disclosure opens | The vertical stroke of `+` shrinks into `−`. Reveal incoming words in place as the panel opens. Replace each incoming character in its own space until it resolves. Use the Bayer edge for rows of actions, tasks and data. | The horizontal stroke, the trigger baseline and the revealed body at rest. |
| An anchored layer opens | The surface arrives from its anchor with a short Bayer edge. Start hidden before motion begins. Resolve incoming menu labels together in their own character slots. | Keep the focus outline, shadow and text outside the surface mask. Preserve selection marks, shortcuts and the trigger. |
| A preview changes | A new preview gets a single Bayer pass. Updating the selected item in an existing preview can reveal its new title optically. | Streaming updates keep the existing surface and focus. |
| A switch changes | A press extends the thumb slightly. On release, the Bayer edge and thumb follow the same curve in either direction. | The label and hit area stay fixed. The track settles to a uniform off or on fill. |
| Work is pending | Open the optical point into `−`, `+` and `*` inside one cell. Use the same gesture for a busy field, an action, a running step and a streaming reply. | The label baseline and the reserved space. Stop the loop on pause, completion or failure. |
| A placeholder is visible | A Bayer band advances in whole tiles with a slight delay between lines. Keep cells aligned to the line, with a fixed ordered edge in reduced motion. Leave glyphs out of placeholder lines. | Line lengths and gaps between lines. |
| Progress is known | Keep the ordered cells inside the trailing edge of the reported fill. For segmented progress, texture the current segment. | The native value, readable label, empty track and completed fill. |
| Progress is unknown | Move a small Bayer band along the track. In reduced motion the band rests at the center. | The track bounds. Omit the percentage and native value. |
| A day, toggle or action changes state | Pass a short band through the changing surface once. | Keep the text, surrounding gutter and keyboard target clear. Hover and idle states have no pass. |
| A labeled action resolves | The pending `*` becomes `=` on confirmation. Failure gets its own label and `×`. | The target and the space reserved for the pending label. |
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

Inspect several middle frames at actual size. Look for distinct cells beside the moving thumb, a clear selection mark and readable digits. Check both ends for stray cells or gaps.

## Reviewing a composed transition

Use the [UI quality criteria](design-system-rules.md#ui-quality-criteria) when defaults meet. Identify the smallest object that explains the change. A new face on a mark can carry its own optical sweep while its label stays readable. A change of material can involve the whole surface. Watch for two reveals competing for the same input.

At normal speed, reverse the change before it finishes. The first frame after reversal should follow the visible position. Make another choice and check that the final indicator, content and accessible selection agree with the latest choice. A canceled press must produce no action. With reduced motion, remove travel and repetition while retaining immediate feedback, focus and the result.

## Dual-face marks

The solid artwork keeps its own pigments. The moving glyphs use the same ink as the geometric face, clipped to the silhouette. Leave the adjacent name and description readable. A panel revealing a mark owns that entrance. An explicit change of face still animates inside the panel.

Reverse the mark in mid-sweep. The same tiles should retrace their path from the visible boundary, taking only the time needed to return. During an entry delay, selecting the face already on screen cancels the pending reveal. Turning on reduced motion while waiting or moving settles immediately on the requested face. Turning it off leaves the mark at rest.

## Living Culture Soft-Body Physics & Optical Peripheral Props (12×8 Matrix)

The unified `AgentAvatar` (`LivingCultureAvatar`) composes twelve distinct sculptural organic forms (`arch`, `pear`, `dome`, `drop`, `mound`, `puff`, `cloud`, `sprout`, `pebble`, `clover`, `ghost`, `star`) paired with eight calibrated matte mineral pigments (`sage`, `ochre`, `coral`, `teal`, `violet`, `rose`, `sky`, `moss`) for 96 deterministic unnamed cultures driven by 120fps volume-preserving soft-body physics, form-specific buoyancy/agility, spring-lagged secondary contour follow-through, asymmetric eye acting, tactile click pokes, and a dynamic ground contact shadow across six causal states (`ready`, `thinking`, `working`, `waiting`, `blocked`, `done`).

Every avatar body remains permanently organic solid—never dot-matrixed or fragmented—while twelve pure-2D flat-matte situational and emotional mini-objects (`laptop`, `magnifier`, `wrench`, `document`, `bulb`, `card`, `coffee`, `shield`, `medal`, `heart`, `bolt`, `zzz`) and 10-ray `done` firework bursts materialize and vanish around the silhouette periphery via quantized `· + − = × * 1 0` optical shutter curtains (`ready` stays completely quiet).

[Open the living culture gallery](../apps/guide/generated/agents.html) to inspect all 96 combinations at 24 px and 96 px across all six states. Matte Charcoal (`#1A1A18`) eyes guarantee ≥ 4.5:1 WCAG AA contrast on every pigment. Offscreen cultures suspend playback via `IntersectionObserver`, and `prefers-reduced-motion: reduce` holds clean representative stills while preserving state labels.
