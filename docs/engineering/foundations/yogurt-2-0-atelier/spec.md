# Yogurt 2.0 Design System Specification (*Flat Matte Atelier*)

## 1. Intent & Seven Governing Principles

Yogurt `2.0.0` (*Flat Matte Atelier*) succeeds the `1.0.0` visual material era under the permanent North Star in [WHITEPAPER.md](../../../../WHITEPAPER.md). Every OpenBoa product surface is governed by seven non-negotiable principles:

1. **97% Quiet Tactile Monochrome Architecture**: Every everyday control (`Button[filled]`, `Switch`, `Checkbox`, `Radio`, `Toggle`, `Tabs`, `Slider`, `Input`), focus ring (`--yg-focus-ring`), and hairline divider stays calm, glare-free monochrome (`#FCFCFC` light canvas / `#121212` dark canvas, strictly zero `#FFFFFF` / `#000000`) on a bidirectional overhead-lit Z-axis ladder (`darker = recessed -Z`, `lighter = raised +Z`), with zero CSS gradients, zero backdrop blur, zero static card shadows, and `0%` colored borders.
2. **3% Calibrated Matte Pigment Signal (Day === Night Single Hex)**: Chromatic surface fills stay identical across Day and Night like physical matte enamel:
   - Primary Commitment (at most one focal CTA per decision zone): **Matte Orange** `orange.500` (`#E27D31`) paired strictly with Matte Charcoal `neutral.850` (`#1A1A18`, `5.99:1` AA+), hover `orange.600` (`#CC6A22`, `4.69:1` AA).
   - Operational Fills: **Matte Kiln Red** `red.500` (`#C24740` + `#F7F7F5`, `4.59:1` AA / hover `5.71:1`), **Matte Botanical Sage** `sage.600` (`#537957` + `#F7F7F5`, `4.62:1` AA), **Matte Signal Ochre** `ochre.500` (`#C69A48` + `#1A1A18`, `6.74:1` AA+), and **Mineral Coral** `terracotta.300` (`#D58673` + `#1A1A18`, `6.10:1` AA+).
   - Inline text inks use the exact same hue's AA-legible stop (`>= 4.5:1`) in Day (`#994A10`, `#9A2F29`, `#456749`, `#7C5A1E`) and Night (`#E27D31`, `#DD756E`, `#8EA284`, `#D5B77E`).
3. **Dual-Face Identity (`Agentic Organic Solid` ↔ `Cutting-Edge Optical Pattern`)**: OpenBoa and all four services (`yogurt`, `sourdough`, `meatball`, `coffee`) share a 1:1 silhouette twin grammar—flat-matte **Organic Solid** for human agentic warmth and `11×11` monochrome **Optical Pattern** (Swiss beads + pure-vector `+ − = ×` operators in `currentColor`) for cutting-edge instrument precision.
4. **Living Calm & Causal Quantized Optical Shutter Motion (`· + − = × * 1 0`)**: Zero main-thread idle JS churn (`0%` idle rAF/DOM mutations). Routine UI chrome settles to stillness while motion fires strictly to prove causality:
   - Dual-face marks transform via a silhouette-clipped `11×11` quantized tile shutter (`440ms`, 20 stepped cadence frames, zero subpixel seams).
   - Living Culture Avatars ALWAYS preserve their calm **organic solid body** intact while expressing operational states (`thinking`, `working`, `waiting`, `blocked`, and radial `done` bursts) through **optical peripheral props** that materialize and dissolve via the same shutter grammar (`ready` carries zero peripheral clutter and hands off to a calm GPU-composited breath once settled).
   - Keep operational text stable. Use the shared optical alphabet for local reveals and a `4×4` ordered Bayer pattern for surface reveals and deliberate hold fills. Respect `prefers-reduced-motion: reduce` throughout the transition.
5. **Minimalist Functional Discipline (*Less, but better*)**: Subtract ornament, redundant nested boxes, and clutter down to the atomic floor; enforce the shared 4, 6 and 8 px corner scale, with square joins and explicit round shapes, strict `11px` integer font floor, opaque semantic disabled states (`opacity: 1`), `tabular-nums`, typographic minus (`U+2212`), and Korean `word-break: keep-all`.
6. **Human-Centered Direct Manipulation**: Interfaces teach themselves through immediate tactile response—inline numeric editing, detent steppers, in-place ledger disclosure, keyboard-first roving focus, and brand craft fused directly inside functional UI rather than isolated marketing panels. Refuse mode toggles and multi-step tours that mask unresolved UX.
7. **Radical Honesty & Mechanical SSOT**: Never disguise missing, stale, or blocked reality as `0` or premature completion; render `HonestRealityTray` (`5×5 ×` matrix + elapsed age + `Retry`) and wait for host confirmation receipts. Every downstream CSS, Tailwind, DTCG, macOS header, logo SVG, geometric service SVG, and company opener SVG derives mechanically from `design/tokens/{brand,ui}.json` and `packages/web/src/identity/optical-marks.ts`.

---

## 2. Authority & Data Boundaries

- **Single Authoritative Source:** `design/tokens/brand.json`, `design/tokens/ui.json`, and `packages/web/src/identity/optical-marks.ts` are the sole editable sources. All derived artifacts (`design/styles/tokens.css`, `design/styles/ui-tokens.css`, `design/styles/tailwind-theme.css`, `design/tokens/tokens.dtcg.json`, `design/tokens/native/macos-surfaces.json`, `design/tokens/native/YogurtSurfaceTokens.h`, `design/assets/logo/openboa-*.svg`, `design/assets/projects/*-geometric.svg`, and `design/assets/applications/company-opener.svg`) are generated via `npm run tokens` and verified drift-free via `npm run check:tokens`.
- **Host Authority Separation:** Controls present state, keyboard behavior, focus restoration, and honest pending/unavailable reality; consuming hosts exclusively own persistence, permissions, routing, and confirmation receipts. No control may render completion before the host confirms the outcome.
- **Zero Colored Borders Invariant:** Semantic tone border tokens (`--yg-brand-border`, `--yg-action-border`, `--yg-accent-border`, `--yg-danger-border`, `--yg-success-border`, `--yg-warning-border`) and `--yg-focus-ring` MUST resolve strictly to pure achromatic neutral tokens.

---

## 3. Normative Foundations Contract

### 3.1 Page canvas and component depth

`--yg-canvas` binds to `canvas.0` (`#FCFCFC`) in light appearance and `canvas.950` (`#121212`) in dark appearance. A host can follow the system or pick either appearance. Density, contrast, market convention, agent state and old preferences leave the page color unchanged. Apply the role to the document, workspace, native window and unmarked drawing area. Check the first paint and both directions of an appearance change, including the page edge and any cached drawing.

Use the numbered ink scale and the two canvas endpoints for local control depth. Keep large surfaces close to the page. Bound the distance from the page to any depth step to 6.7 L* in light appearance and 9 L* in dark appearance. Recessed controls remain darker than the local ground and selected parts remain lighter. The two lightest steps can share a fill because only a floating layer gets the overlay shadow.

| Role | Use | Light (L*) | Dark (L*) |
| --- | --- | --- | --- |
| `--yg-z-groove` | Deep tracks and disabled beds | `#E9E9E9` (92.3) | `#060606` (1.6) |
| `--yg-z-recessed` | Fields and selection tracks | `#EEEEED` (94.1) | `#0D0D0D` (3.6) |
| `--yg-z-ground` | Local ground and default light cards | `#F2F2F2` (95.5) | `#121212` (5.5) |
| `--yg-z-raised` | Subtle cards, default dark cards and raised panels | `#F7F7F5` (97.2) | `#1A1A18` (9.2) |
| `--yg-z-thumb` | Selected segment or thumb | `#FCFCFC` (99.0) | `#1F1F1F` (11.8) |
| `--yg-z-overlay` | Dialogs, sheets and popovers | `#FCFCFC` (99.0) | `#242424` (14.2) |

Neutral soft buttons use 2.5% ink at rest, 5% on hover and 8% on press in light appearance. In dark appearance they use 4%, 7% and 10%. Quiet buttons start transparent. Neutral filled buttons mix 15% of the light canvas or 10% of the dark canvas into each inverse fill. Keep brand and danger fills at full strength.

Bind cards, result groups, run history and approval panels to `--yg-group-surface`. It resolves to local ground by day and raised by night. Separate each group by fill alone at standard contrast. Preserve the high-contrast edge. `Surface variant="canvas"` always paints the page unless the caller explicitly supplies `elevation`.

`--yg-edit-surface` resolves to local ground on the light page and thumb on the dark page. A grouped editor uses thumb in both appearances. Restart that context on an inner canvas. Keep the focus point visible and restore the recessed fill when editing ends.

Text inks enforce strict WCAG AA (`≥ 4.5:1`) across every Z-surface including `z-groove` Light and `z-overlay` Dark (`neutral.850` `#1A1A18` primary Day / `neutral.100` `#ECECE9` primary Night; `neutral.600` `#454542` / `neutral.300` `#BDBDB8` muted; `neutral.500` `#5D5D5A` / `neutral.400` `#9C9C98` subtle).

### 3.2 Matte Orange & Unified Day/Night Operational Enamels

| Semantic Role | Unified Day/Night Fill | Paired Ink | Contrast | Adaptive Inline Ink (Day / Night) |
| --- | --- | --- | --- | --- |
| **Brand / Action (`--yg-brand`)** | `orange.500` `#E27D31` (hover `orange.600` `#CC6A22`) | `neutral.850` `#1A1A18` | `5.99:1` AA+ (`4.69:1` hover) | `orange.700` `#994A10` / `orange.500` `#E27D31` |
| **Danger (`--yg-danger-fill`)** | `red.500` `#C24740` (hover `red.600` `#AD3A34`) | `neutral.0` `#F7F7F5` | `4.59:1` AA (`5.71:1` hover) | `red.700` `#9A2F29` / `red.400` `#DD756E` |
| **Success (`--yg-success-fill`)** | `sage.600` `#537957` (hover `sage.700` `#456749`) | `neutral.0` `#F7F7F5` | `4.62:1` AA (`5.95:1` hover) | `sage.700` `#456749` / `sage.400` `#8EA284` |
| **Warning (`--yg-warning-fill`)** | `ochre.500` `#C69A48` (hover `ochre.600` `#A87E31`) | `neutral.850` `#1A1A18` | `6.74:1` AA+ (`4.73:1` hover) | `ochre.700` `#7C5A1E` / `ochre.400` `#D5B77E` |
| **Secondary Accent (`--yg-accent-fill`)** | `terracotta.300` `#D58673` | `neutral.850` `#1A1A18` | `6.10:1` AA+ | `terracotta.600` `#A14635` / `terracotta.300` `#D58673` |

### 3.3 Dual-Face Marks & Living Culture Optical Expressions

- **OpenBoa Dual-Face Mark:** Organic Solid (`openboa-mark-organic.svg`, `#E27D31` `84×84 rx=22` squircle + 6-spoke negative-space `✱`) ↔ Geometric Optical (`openboa-mark-geometric.svg`, `11×11` 3-tone optical bead grid in `currentColor`), synced into `openboa-lockup.svg` and `company-opener.svg`.
- **Service Dual-Face Marks (`yogurt`, `sourdough`, `meatball`, `coffee`):** Organic Solid (`design/assets/projects/<name>.svg`, pure-2D flat-matte mineral layers) ↔ Geometric Optical (`design/assets/projects/<name>-geometric.svg`, hand-sculpted `11×11` Swiss beads + `+ − = ×` operators in `currentColor`), switching via `DualFaceSweepGroup` quantized `11×11` tile shutter (`440ms`).
- **12×8 Living Culture Avatars (`LivingCultureAvatar`):** Always preserve pure organic solid silhouettes (`arch · pear · dome · drop · mound · puff · cloud · sprout · pebble · clover · ghost · star` × `sage · ochre · coral · teal · violet · rose · sky · moss` = `96` identities) with 120fps soft-body physics and eye-lag; express active operational states and celebratory `done` bursts via optical peripheral props (`· + − = × * 1 0`) entering and exiting through quantized shutter transitions.

### 3.4 Web controls and motion

Choose one control height per task row. Regular is 44 px for the main task. Compact is 32 px for repeated actions in tables and toolbars. Buttons, icon buttons, fields and select triggers share the same heights on every pointer and at every density. At standard contrast and text size, a single-line action, field or select paints 28 px within the regular target and 20 px within the compact target. Both sizes use the control corner. Scale the target with the line height when enlarged text needs more space. Icon buttons keep a square face. Let long labels grow. Keep the whole box operable and keep focus visible. Card density adjusts padding independently.

[Spacing roles](../../../screen-composition.md#type-density-and-surfaces) belong to the nearest layout. `Stack` and `Inline` use their respective gap roles and `Grid` uses the panel gap. An explicit gap stops at the next layout. Let one surface own the inset for related content. Keep supporting text closer to its owner than the next task. Check nested layouts, every density and long labels with focus visible.

The mark, optical sweep and Bayer wipe share a 440 ms reveal. Sample the mark and canvas on 20 elapsed-time steps. A slower display may skip a step without extending the sequence. The Yogurt cup keeps its sage and teal pigments. Its geometric face and moving operators use neutral ink, including inside a colored link. Check the [scope of a transition](../../../motion.md#scope-of-a-transition) in both directions.

Apply the [motion defaults](../../../motion.md#motion-defaults) in the consuming screen. A loading skeleton reserves the final geometry. Vary the density of fixed Bayer cells over the host surface. Check a full cycle, a static reduced-motion frame and the transition to real content.

Use the [motion cell spacing](../../../motion.md#motion-cell-spacing) from `motionCell` for control masks and canvas rendering. Keep the 4×4 Bayer order independent of spacing and preserve the native 11×11 mark grid. At actual size, verify that the moving edge leaves the thumb, selection mark and typed digits legible in intermediate frames.

---

## 4. Verification Gates

All changes MUST pass:

1. `npm run tokens && npm run check:tokens` (zero drift across CSS, Tailwind, DTCG, macOS headers, logo SVGs, geometric service SVGs, and company opener).
2. `npm run verify` (`docs-hygiene`, `check:tokens`, `Biome`, hardened `typecheck`, `check:arch`, `design-sources`, `check:ui` with `#E27D31`/`#C24740`/`#1A1A18`, zero `#FFFFFF`/`#000000`, neutral focus ring, CIE `ΔL*`, and `696` WCAG AA contrast assertions).
3. `npm run build && npm run gallery && npm run gallery:agents && npm run guide:build`.
4. `npm run check:agents && npm run check:web` (real Chromium browser verification in both appearances and system-following mode).
5. Manual 2× Retina visual review in Day & Night modes with zero console errors.

## Autonomous work in the shared kit

Apply the [four human moments](../../../../DESIGN.md#autonomous-work) to the existing Agent Kit and editable patterns. The public boundaries are host records, identity keys, content slots and intent callbacks. No timers create work, choose a scope, grant permission or infer completion.

- `AgentMesh` can show a pulse across each active relationship. Preserve distinct nodes through selection, simultaneous transfers and updates. Make direction and state available without motion. Empty or unobserved activity does not imply success.
- `WorkEvent` can present a compact attributed log. Keep time, identity, state and the evidence action readable while the changed title resolves. Do not rewrite a historical observation after a later decision.
- The workspace opens on observed work. Selecting a person opens their work and evidence. Change a field on the object with WorkDirection. Keep its draft, revision, scope and exclusions visible. A newer source blocks the save without erasing the edit. No message composer, chat destination or thread is required or offered in a work surface.
- Exercise the public entry with one and many agents, parallel edges, an isolated agent, no active edges, long text, keyboard selection, reduced motion and a narrow viewport. Test that a local decision cannot verify missing evidence. Run the guide and installed examples in both appearances.
