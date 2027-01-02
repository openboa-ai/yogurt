# OpenBoa Brand, Identity & Voice

Use this reference whenever designing, implementing, or reviewing brand expression, headers, product marks, agent identities, color hierarchy, typography, or copy in an OpenBoa product. Always resolve the pinned project's installed brand contract first:

```sh
node "<plugin-root>/bin/resolve-sdk.mjs" <project-root> web --brand
```

## 1. Identity Hierarchy (Keep All Four Distinct)

| Entity | Public Source / Component | Visual Rule | Never Do |
| --- | --- | --- | --- |
| **Company (`OpenBoa`)** | `OpenBoaMark` (`@openboa/yogurt/project-mark`), `@openboa/yogurt/art/logo/openboa-{lockup,wordmark,mark-organic,mark-geometric}.svg` | Dual-face B2 signature: Matte Orange (`#E27D31`) organic squircle with 6-spoke negative-space asterisk ↔ `11×11` optical bead twin in `currentColor`. Tagline: *"Every limit has a shelf life."* (`Boa` = *Business of Agents*). | Never recolor the master mark, drop a white box behind transparent marks, or substitute an agent avatar for the company mark. |
| **Project / Service** | `ProjectMark` (`@openboa/yogurt/project-mark`) for `yogurt`, `sourdough`, `meatball`, `coffee` | 1:1 silhouette twin: flat-matte organic solid ↔ `11×11` monochrome optical pattern (`· + − = ×`) bridging via `440ms` quantized shutter (`DualFaceSweepGroup`). | Never stretch aspect ratios or replace a project mark with generic emojis or stock icons. |
| **Living Autonomous Agent** | `AgentAvatar` / `LivingCultureAvatar` (`@openboa/yogurt/agent-avatar`) | 12 organic forms × 8 matte mineral pigments = 96 unnamed identities with solid bodies and Cool Obsidian (`#181A1E`, `>= 4.5:1` AA) eyes. Active states (`thinking`, `working`, `waiting`, `blocked`, `done`) appear strictly as optical peripheral props. | Never fragment/dither the avatar body, never convert an avatar into a data count, and always pair avatars with the participant's name. |
| **Deterministic Resource** | Crisp orthogonal geometry, `Icon`, `Table`, `Chart`, `RecordFacts` | Pure geometric rules, hairline dividers, calibrated vector marks. | Never give static files, APIs, databases, or orderbooks organic agent silhouettes. |

## 2. Three-Layer Optical Color Order

Bind verified CSS custom properties from `@openboa/yogurt/core.css` (`design/styles/ui-tokens.css`) with zero literal `#FFFFFF`, `#000000`, or hardcoded hex fallbacks:

1. **Layer 1 — Silent Cool-Neutral Chrome**:
   - Canvas (`--yg-canvas`): `#FCFCFD` (Day) / `#121316` (Night) — must match document, app shell, unmarked drawing surface, and macOS WebView chrome (`@openboa/yogurt/native/YogurtSurfaceTokens.h`).
   - Flat-matte Z-depth ladder: `--yg-z-groove`, `--yg-z-recessed`, `--yg-z-ground`, `--yg-z-raised` (`--yg-surface`), `--yg-z-thumb`, `--yg-z-overlay`. Zero gradients, zero specular top-lip shadows, zero static card shadows, `0%` colored borders (`--yg-border`, `--yg-border-subtle`), strictly achromatic `--yg-focus-ring`.
2. **Layer 2 — Calibrated Semantic Reality**:
   - Operational fills stay identical across Day and Night: danger `--yg-danger-fill` (`#C24740` + `#F6F7F9`), success `--yg-success-fill` (`#537957` + `#F6F7F9`), warning `--yg-warning-fill` (`#C69A48` + `#181A1E`).
   - Domain deltas (`--yg-delta-up` mineral green `#216E46`/`#4EBA82`, `--yg-delta-down` muted crimson `#9A2F29`/`#DD756E`) and 4-channel instrument encoders (`--yg-chart-1` orange, `--yg-chart-2` teal, `--yg-chart-3` ochre, `--yg-chart-4` sage).
   - Never ban semantic color where domain cognition relies on instant 50 ms recognition (candlesticks, depth profiles, diffs, multi-series instruments); never leak decorative hues into idle containers or borders.
3. **Layer 3 — Singular Focal Signal (`#E27D31`)**:
   - `--yg-brand` (`#E27D31` + `#181A1E`, `5.98:1` AA+) and inline `--yg-brand-ink` (`#994A10` Day / `#E27D31` Night).
   - Reserved exclusively for the human's live point of agency: at most one primary commitment CTA per decision zone, active execution axis, or active vernier needle.

## 3. Three-Voice Typography & Copy Discipline

- **Display / Heading**: `Rethink Sans`, tight negative tracking, `text-wrap: balance`, one `<h1>` per active screen.
- **Body / Label / Action**: `Rethink Sans` + `Yogurt CJK` (`Pretendard Variable` fallback, `word-break: keep-all` for Korean), strict `>= 11px` floor, `<= 60ch` body measure.
- **Telemetry / Proof / Index**: `JetBrains Mono` with `font-variant-numeric: tabular-nums`, `white-space: nowrap` on numeric values, real typographic minus (`−` U+2212), and attached units.
- **Voice (`design/content/terms.json`)**: Name the action with a short plain verb and object (`Save changes`, `Send proof`, `Submit order`). Report completed outcomes in past tense only after host confirmation. Never leak raw `snake_case` API/tool identifiers, never coerce missing/stale observations to `0` (render `Unavailable` with recovery in place), and always distinguish a sent request from a verified receipt.
