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

Web controls reuse the motion roles in `design/tokens/ui.json`. Ordinary feedback uses 110 ms for a press or short exit, 160 ms for anchored reveals, 220 ms for travel and 260 ms for a large layer entering. Causal transitions use quantized 28 ms mechanical ticks across 2D Canvas 8-glyph curtains (260 ms), 4×4 Ordered Bayer halftone wipes (270 ms) with wavefront-coupled `clip-path` and `0 / 1 / . + − = × *` text decode, 120fps interruptible spring carriages (`snappy` / `smooth` / `gentle`), and 0% idle animation at rest.

## Living Culture Soft-Body Physics (6×6 Matrix)

The unified `AgentAvatar` (`LivingCultureAvatar`) replaces legacy notched silhouettes with six composable organic forms (`arch`, `pear`, `dome`, `drop`, `mound`, `puff`) paired with six mineral pigments (`sage`, `ochre`, `coral`, `teal`, `violet`, `rose`) for 36 deterministic unnamed cultures driven by 120fps volume-preserving soft-body physics and eye choreography across six causal states (`ready`, `thinking`, `working`, `waiting`, `blocked`, `done`).

[Open the living culture gallery](../apps/guide/generated/agents.html) to inspect all 36 combinations at 24 px and 96 px across all six states. Matte Carbon (`#141414`) eyes guarantee ≥ 4.5:1 WCAG AA contrast on every pigment. Offscreen cultures suspend playback via `IntersectionObserver`, and `prefers-reduced-motion: reduce` holds clean representative stills while preserving state labels.
