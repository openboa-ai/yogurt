# Yogurt 2.0 Design System Specification (*Flat Matte Atelier*)

## 1. Intent & Scope

Yogurt `2.0.0` (*Flat Matte Atelier*) succeeds the `1.0.0` visual material era under the permanent North Star in [WHITEPAPER.md](../../../../WHITEPAPER.md), unifying OpenBoa's brand identity, glare-free bidirectional Z-axis surfaces (zero `#FFFFFF` / `#000000`), Velvet Matte Mandarin (`#DF9647`) signal discipline, unified Day/Night ceramic chromatic fills, four pure-2D flat-matte service marks, unnamed composable living culture avatars, kinetic 8-glyph & Bayer shutter motion, and six signature AI-native instruments across web and desktop WebView hosts.

This specification is delivered in two stacked, independently verifiable slices:

1. **Foundation Slice (`yogurt-2-0-foundation`):**
   - Glare-free bidirectional Z-axis neutrals (zero `#FFFFFF` or `#000000`) anchored on Matte Grey-White (`#ECECE9`) in Day and Matte Charcoal (`#1A1A18`) in Night, preserving uniform CIE `L*` steps (`1.4 ≤ ΔL* ≤ 4.5`) across `neutral`, `paper`, and `mist`.
   - Unified **Velvet Matte Mandarin (`#DF9647` at `orange.500`)** brand primary paired strictly with **Matte Charcoal (`#1A1A18` at `neutral.850`)** ink (`7.13:1` WCAG AAA), `#C77F34` (`orange.600`) press/hover (`5.41:1`), and `#925414` (`orange.700`) Day inline text (`5.07:1` on `#ECECE9`).
   - Four calibrated WCAG AA ceramic mineral semantic signals (**Matte Rose-Oxide** `red`, **Mineral Ochre** `ochre`, **Botanical Sage** `sage`, **Mineral Teal** `teal`), keeping surface fills identical across Day and Night paired with `#1A1A18` ink (`≥ 6.0:1`), while inline text passes `≥ 4.5:1` across grounds, raised surfaces, and soft wells.
   - **Zero Colored Borders (`0%`):** Neutral `:focus-visible` rings (`neutral.850` Day / `neutral.100` Night) and neutral boundaries on alerts, badges, invalid inputs, and drop targets.
   - Crisp **Flat Matte Atelier** geometry (`2px` inset/small, `3px` controls/keys, `4px` cards/panels/menus, `6px` popovers/sheets/feature surfaces, `999px` pills).
   - **Dual-Face OpenBoa Brand Marks** (`openboa-mark-organic.svg` & `openboa-mark-geometric.svg`) with exact 1:1 `84×84 rx=22` squircle + 6-spoke empty negative-space `✱` silhouette lock, plus updated `openboa-lockup.svg` and pure-2D flat-matte service icons (`yogurt`, `sourdough`, `meatball`, `coffee`).
2. **Avatars, Kinetic Motion & Signature Instruments Slice (`yogurt-2-0-avatars-instruments`):**
   - 6×6 unnamed composable living culture avatars (`arch · pear · dome · drop · mound · puff` × `sage · ochre · coral · teal · violet · rose`) with deterministic FNV-1a identity resolution and 120fps softbody + eye-lag physics across 6 causal states (`ready · thinking · working · waiting · blocked · done`).
   - Kinetic 8-glyph morphs (`. + − = × * 1 0`), directional optical shutter, and `#DF9647` `4×4` Causal Bayer commitment sweep (`0%` idle motion).
   - Six Yogurt 2.0 signature instruments (`BinaryGate`, `CoordinateRail`, `CalibratedVernier`, `GuardbandTray`, `QuantizedLedger`, `HonestRealityTray`, `FreeCultureTray`) exported cleanly through `@openboa/yogurt` / `@openboa/yogurt/agent-kit` and documented in the hosted Guide.

---

## 2. Authority & Data Boundaries

- **Single Authoritative Token Source:** `design/tokens/brand.json` and `design/tokens/ui.json` remain the sole editable sources for colors, typography, spacing, radii, shadows, and motion. All six downstream artifacts (`design/styles/tokens.css`, `design/styles/ui-tokens.css`, `design/styles/tailwind-theme.css`, `design/tokens/tokens.dtcg.json`, `design/tokens/native/macos-surfaces.json`, `design/tokens/native/YogurtSurfaceTokens.h`) are generated via `npm run tokens`.
- **Host Authority Separation:** Controls present state, keyboard behavior, focus restoration, and honest pending/unavailable reality; consuming hosts exclusively own persistence, permissions, routing, and confirmation receipts. No control may render completion before the host confirms the outcome.
- **Zero Colored Borders Invariant:** Semantic tone border tokens (`--yg-brand-border`, `--yg-action-border`, `--yg-accent-border`, `--yg-danger-border`, `--yg-success-border`, `--yg-warning-border`) and `--yg-focus-ring` MUST resolve strictly to pure achromatic neutral tokens.

---

## 3. Normative Foundations Contract

### 3.1 Glare-Free Bidirectional Z-Axis Staircase (`neutral`)

Both Light and Dark follow one overhead-light physical rule (**darker = recessed `-Z`, lighter = raised `+Z`**) with zero pure `#FFFFFF` or `#000000`:

| Z-Role | Physical Role | Day — Matte Grey-White (`L*`) | Night — Matte Charcoal (`L*`) |
| --- | --- | --- | --- |
| `--yg-z-groove` (`-2`) | Deep tracks, code wells, disabled beds | `#D7D7D3` (`85.9`) | `#0C0C0B` (`3.3`) |
| `--yg-z-recessed` (`-1`) | Sidebars, inspector rails, recessed wells | `#E2E2DF` (`89.8`) | `#131311` (`5.8`) |
| `--yg-z-ground` (`0`) | Primary continuous matte plane | `#ECECE9` (`93.3`) | `#1A1A18` (`9.2`) |
| `--yg-z-raised` (`+1`) | Raised panels, neutral keys, confirmation trays | `#F2F2F0` (`95.4`) | `#222220` (`13.2`) |
| `--yg-z-thumb` (`+2`) | Active thumbs, focused control surfaces | `#F7F7F5` (`97.2`) | `#2B2B28` (`17.4`) |
| `--yg-z-overlay` (`+3`) | Floating Top Layer dialogs, sheets, popovers | `#F7F7F5` (`97.2`) | `#31312E` (`20.3`) |

Text inks enforce strict WCAG AA (`≥ 4.5:1`) across every Z-surface including `z-groove` Light and `z-overlay` Dark (`neutral.850` `#1A1A18` primary Day / `neutral.100` `#ECECE9` primary Night; `neutral.600` `#454542` / `neutral.300` `#BDBDB8` muted; `neutral.500` `#5D5D5A` / `neutral.400` `#9C9C98` subtle).

### 3.2 Velvet Matte Mandarin & Unified Day/Night Ceramic Semantics

- **Brand Primary (`--yg-brand`, `--yg-action`, `--yg-signal-brand`):** Unified `orange.500` (`#DF9647`) across Day and Night.
- **Primary Key Ink (`--yg-on-brand`, `--yg-on-action`):** Locked to `neutral.850` (`#1A1A18`, `7.13:1` AAA). White ink on `#DF9647` is prohibited and mechanically rejected by `scripts/sdk/check-ui.mjs`.
- **Hover / Press (`--yg-brand-hover`, `--yg-brand-press`):** `orange.600` (`#C77F34`, `5.41:1` vs `#1A1A18`).
- **Inline Text & Links (`--yg-brand-ink`, `--yg-action-ink`):** `orange.700` (`#925414`, `5.07:1` on `#ECECE9`) in Day and `orange.500` (`#DF9647`, `7.13:1` on `#1A1A18`) in Night.
- **Unified Day/Night Ceramic Surface Fills (`--yg-on-*-fill`: `#1A1A18`):**
  - Danger Fill (`×` · Matte Rose-Oxide): `red.400` (`#D48088`, `6.01:1` vs `#1A1A18`) identical in Day & Night; inline ink `red.700` (`#A3414B`) Day / `red.400` (`#D48088`) Night.
  - Warning Fill (`*` · Mineral Ochre): `ochre.400` (`#D5B77E`, `9.07:1` vs `#1A1A18`) identical in Day & Night; inline ink `ochre.700` (`#7F5D21`) Day / `ochre.400` (`#D5B77E`) Night.
  - Verified Fill (`=` · Botanical Sage): `sage.400` (`#8EA284`, `6.36:1` vs `#1A1A18`) identical in Day & Night; inline ink `sage.700` (`#47694C`) Day / `sage.400` (`#8EA284`) Night.
  - Accent Fill (Clay Coral): `terracotta.300` (`#D58673`, `6.23:1` vs `#1A1A18`) identical in Day & Night.

### 3.3 Dual-Face OpenBoa Brand Marks & Pure-2D Service Icons

- **Organic Solid (`design/assets/logo/openboa-mark-organic.svg`):** `#DF9647` `84×84 rx=22` squircle with a 100% empty negative-space 6-spoke butt-cap `✱` (`-90°, ±35°, +90°, ±145°`, arm `28.8`, stroke `10.6`, hub `r=5.09`).
- **Geometric Monotone (`design/assets/logo/openboa-mark-geometric.svg`):** `11×11` orthogonal bead grid with 3-tier optical density (`1.0 / 0.68 / 0.34` `currentColor`) matching the Organic mark's exact `84×84 rx=22` perimeter and interior 6-spoke `✱` silhouette 1:1.
- **Pure-2D Flat-Matte Service Marks (`design/assets/projects/{yogurt,sourdough,meatball,coffee}.svg`):** Clean, notch-free 2D silhouettes using mineral pigments (`teal.400` + `sage.400` for Yogurt, `ochre.400` + transparent `<mask>` scores for Sourdough, `terracotta.300` + `terracotta.500` + `sage.400` for Meatball, adaptive `currentColor` + `ochre.400` for Coffee).

---

## 4. Verification Gates

All changes MUST pass:

1. `npm run tokens && npm run check:tokens` (zero drift across all 6 token outputs).
2. `npm run verify` (`docs-hygiene`, `check:tokens`, `Biome`, `typecheck`, `check:arch`, `design-sources`, `check:ui` including `#DF9647`/`#1A1A18`, zero `#FFFFFF`/`#000000`, neutral focus ring, CIE `ΔL*`, and 690+ WCAG AA contrast assertions).
3. `npm run build && npm run gallery && npm run guide:build` (all entries, registry, static galleries, and Vite Guide).
4. `npm run check:agents && npm run check:web` (real Chromium browser verification across Light/Dark and all 3 materials).
5. Manual 2× rendered screenshot review in Light & Dark modes with zero console errors.
