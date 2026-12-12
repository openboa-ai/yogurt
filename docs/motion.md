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

Web controls reuse the motion roles in `design/tokens/ui.json`. Ordinary feedback uses 110 ms for a press or short exit, 160 ms for anchored reveals, 220 ms for travel and 260 ms for a large layer entering. Causal transitions are built-in defaults at meaningful visual boundaries—never bolted onto separate demo buttons: Day ↔ Night appearance and material toggles sweep via a global `4px`-pitch `4×4` Ordered Bayer micro-dot wipe (`runViewportShutter`, 460 ms, `320px` smoothstep frontier), `Tabs` panels and route swaps default to 2D Canvas 8-glyph curtains (`CausalShutter mode="optical"`, 270 ms), brand and service marks enter in Organic Solid and automatically sweep into Geometric Monotone via `11×11` quantized tile shutters (460 ms), spring carriages run at 120fps (`snappy` / `smooth` / `gentle`), and every idle surface sits at 0% ambient animation.

## Living Culture Soft-Body Physics & Optical Peripheral Props (12×8 Matrix)

The unified `AgentAvatar` (`LivingCultureAvatar`) composes twelve distinct sculptural organic forms (`arch`, `pear`, `dome`, `drop`, `mound`, `puff`, `cloud`, `sprout`, `pebble`, `clover`, `ghost`, `star`) paired with eight calibrated matte mineral pigments (`sage`, `ochre`, `coral`, `teal`, `violet`, `rose`, `sky`, `moss`) for 96 deterministic unnamed cultures driven by 120fps volume-preserving soft-body physics, form-specific buoyancy/agility, spring-lagged secondary contour follow-through, asymmetric eye acting, tactile click pokes, and a dynamic ground contact shadow across six causal states (`ready`, `thinking`, `working`, `waiting`, `blocked`, `done`).

Every avatar body remains permanently organic solid—never dot-matrixed or fragmented—while twelve pure-2D flat-matte situational and emotional mini-objects (`laptop`, `magnifier`, `wrench`, `document`, `bulb`, `card`, `coffee`, `shield`, `medal`, `heart`, `bolt`, `zzz`) and 10-ray `done` firework bursts materialize and vanish around the silhouette periphery via quantized `· + − = × * 1 0` optical shutter curtains (`ready` stays completely quiet).

[Open the living culture gallery](../apps/guide/generated/agents.html) to inspect all 96 combinations at 24 px and 96 px across all six states. Matte Charcoal (`#1A1A18`) eyes guarantee ≥ 4.5:1 WCAG AA contrast on every pigment. Offscreen cultures suspend playback via `IntersectionObserver`, and `prefers-reduced-motion: reduce` holds clean representative stills while preserving state labels.
