# Yogurt 2.0 Design System Specification (*Flat Matte Atelier*)

## 1. Intent & Scope

Yogurt `2.0.0` (*Flat Matte Atelier*) succeeds the `1.0.0` visual material era under the permanent North Star in [WHITEPAPER.md](../../../../WHITEPAPER.md), unifying OpenBoa's brand identity, pure achromatic bidirectional Z-axis surfaces, Matte Mandarin (`#EB8434`) signal discipline, four pure-2D flat-matte service marks, unnamed composable living culture avatars, kinetic 8-glyph & Bayer shutter motion, and six signature AI-native instruments across web and desktop WebView hosts.

This specification is delivered in two stacked, independently verifiable slices:

1. **Foundation Slice (`yogurt-2-0-foundation`):**
   - Pure achromatic bidirectional Z-axis neutrals (`R = G = B`, zero tint cast) anchored on Matte Alabaster (`#F4F4F4`) in Day and Matte Carbon (`#141414`) in Night, preserving uniform CIE `L*` steps (`1.4 ≤ ΔL* ≤ 4.5`) across `neutral`, `paper`, and `mist`.
   - Unified **Matte Mandarin (`#EB8434` at `orange.500`)** brand primary paired strictly with **Matte Carbon (`#141414` at `neutral.850`)** primary ink (`6.92:1` WCAG AA+), `#D46D1F` (`orange.600`) press/hover (`5.27:1`), and `#A64B0C` (`orange.700`) Day inline text (`5.26:1` on `#F4F4F4`).
   - Four calibrated WCAG AA mineral semantic signals (**Oxide Crimson** `red`, **Mineral Ochre** `ochre`, **Mineral Sage** `sage`, **Mineral Teal** `teal`), all passing `≥ 4.5:1` across grounds, raised surfaces, and soft wells.
   - **Zero Colored Borders (`0%`):** Pure achromatic `:focus-visible` rings (`neutral.850` Day / `neutral.100` Night) and pure achromatic boundaries on alerts, badges, invalid inputs, and drop targets.
   - Crisp **Flat Matte Atelier** geometry (`2px` inset/small, `3px` controls/keys, `4px` cards/panels/menus, `6px` popovers/sheets/feature surfaces, `999px` pills).
   - **Dual-Face OpenBoa Brand Marks** (`openboa-mark-organic.svg` & `openboa-mark-geometric.svg`) with exact 1:1 `84×84 rx=22` squircle + 6-spoke empty negative-space `✱` silhouette lock, plus updated `openboa-lockup.svg` and pure-2D flat-matte service icons (`yogurt`, `sourdough`, `meatball`, `coffee`).
2. **Avatars, Kinetic Motion & Signature Instruments Slice (`yogurt-2-0-avatars-instruments`):**
   - 6×6 unnamed composable living culture avatars (`arch · pear · dome · drop · mound · puff` × `sage · ochre · coral · teal · violet · rose`) with deterministic FNV-1a identity resolution and 120fps softbody + eye-lag physics across 6 causal states (`ready · thinking · working · waiting · blocked · done`).
   - Kinetic 8-glyph morphs (`. + − = × * 1 0`), directional optical shutter, and `#EB8434` `4×4` Causal Bayer commitment sweep (`0%` idle motion).
   - Six Yogurt 2.0 signature instruments (`BinaryGate`, `CoordinateRail`, `CalibratedVernier`, `GuardbandTray`, `QuantizedLedger`, `HonestRealityTray`, `FreeCultureTray`) exported cleanly through `@openboa/yogurt` / `@openboa/yogurt/agent-kit` and documented in the hosted Guide.

---

## 2. Authority & Data Boundaries

- **Single Authoritative Token Source:** `design/tokens/brand.json` and `design/tokens/ui.json` remain the sole editable sources for colors, typography, spacing, radii, shadows, and motion. All six downstream artifacts (`design/styles/tokens.css`, `design/styles/ui-tokens.css`, `design/styles/tailwind-theme.css`, `design/tokens/tokens.dtcg.json`, `design/tokens/native/macos-surfaces.json`, `design/tokens/native/YogurtSurfaceTokens.h`) are generated via `npm run tokens`.
- **Host Authority Separation:** Controls present state, keyboard behavior, focus restoration, and honest pending/unavailable reality; consuming hosts exclusively own persistence, permissions, routing, and confirmation receipts. No control may render completion before the host confirms the outcome.
- **Zero Colored Borders Invariant:** Semantic tone border tokens (`--yg-brand-border`, `--yg-action-border`, `--yg-accent-border`, `--yg-danger-border`, `--yg-success-border`, `--yg-warning-border`) and `--yg-focus-ring` MUST resolve strictly to pure achromatic neutral tokens.

---

## 3. Normative Foundations Contract

### 3.1 Pure Achromatic Bidirectional Z-Axis Staircase (`neutral`)

Both Light and Dark follow one overhead-light physical rule (**darker = recessed `-Z`, lighter = raised `+Z`**) with zero hue tint (`R = G = B`):

| Z-Role | Physical Role | Day — Matte Alabaster (`L*`) | Night — Matte Carbon (`L*`) |
| --- | --- | --- | --- |
| `--yg-z-groove` (`-2`) | Deep tracks, code wells, disabled beds | `#DFDFDF` (`88.8`) | `#050505` (`1.4`) |
| `--yg-z-recessed` (`-1`) | Sidebars, inspector rails, recessed wells | `#EAEAEA` (`92.7`) | `#0D0D0D` (`3.6`) |
| `--yg-z-ground` (`0`) | Primary continuous matte plane | `#F4F4F4` (`96.2`) | `#141414` (`6.3`) |
| `--yg-z-raised` (`+1`) | Raised panels, neutral keys, confirmation trays | `#FAFAFA` (`98.3`) | `#1C1C1C` (`10.2`) |
| `--yg-z-thumb` (`+2`) | Active thumbs, focused control surfaces | `#FFFFFF` (`100.0`) | `#242424` (`14.2`) |
| `--yg-z-overlay` (`+3`) | Floating Top Layer dialogs, sheets, popovers | `#FFFFFF` (`100.0`) | `#2C2C2C` (`18.0`) |

Text inks enforce strict WCAG AA (`≥ 4.5:1`) across every Z-surface including `z-groove` Light and `z-overlay` Dark (`neutral.850` `#141414` primary Day / `neutral.100` `#F4F4F4` primary Night; `neutral.600` `#484848` / `neutral.300` `#B8B8B8` muted; `neutral.500` `#5E5E5E` / `neutral.400` `#969696` subtle).

### 3.2 Matte Mandarin Primary & Mineral Semantics

- **Brand Primary (`--yg-brand`, `--yg-action`, `--yg-signal-brand`):** Unified `orange.500` (`#EB8434`) across Day and Night.
- **Primary Key Ink (`--yg-on-brand`, `--yg-on-action`):** Locked to `neutral.850` (`#141414`, `6.92:1` AA+). White ink on `#EB8434` (`2.55:1`) is prohibited and mechanically rejected by `scripts/sdk/check-ui.mjs`.
- **Hover / Press (`--yg-brand-hover`, `--yg-brand-press`):** `orange.600` (`#D46D1F`, `5.27:1` vs `#141414`).
- **Inline Text & Links (`--yg-brand-ink`, `--yg-action-ink`):** `orange.700` (`#A64B0C`, `5.26:1` on `#F4F4F4`) in Day and `orange.500` (`#EB8434`, `6.92:1` on `#141414`) in Night.
- **97/3 Signal Discipline:** Routine controls stay pure monochrome (`--yg-inverse` / `--yg-on-inverse`). Matte Mandarin is reserved for one primary commitment key per decision zone, calibrated needles/sweeps, and compact armed indicators.
- **Mineral Semantics (`≥ 4.5:1` AA across Ground, Raised, and Soft Wells):**
  - Danger (`×` · Oxide Crimson): `red.700` (`#B8332E`) / `red.400` (`#E56D66`)
  - Warning (`*` · Mineral Ochre): `ochre.700` (`#85580D`) / `ochre.300` (`#DFBE76`)
  - Verified (`=` · Mineral Sage): `sage.700` (`#3B6B44`) / `sage.300` (`#8DBB93`)
  - Info (`02` · Mineral Teal): `teal.700` (`#2B6666`) / `teal.300` (`#82B8B3`)

### 3.3 Dual-Face OpenBoa Brand Marks & Pure-2D Service Icons

- **Organic Solid (`design/assets/logo/openboa-mark-organic.svg`):** `#EB8434` `84×84 rx=22` squircle with a 100% empty negative-space 6-spoke butt-cap `✱` (`-90°, ±35°, +90°, ±145°`, arm `28.8`, stroke `10.6`, hub `r=5.09`).
- **Geometric Monotone (`design/assets/logo/openboa-mark-geometric.svg`):** `11×11` orthogonal bead grid with 3-tier optical density (`1.0 / 0.68 / 0.34` `currentColor`) matching the Organic mark's exact `84×84 rx=22` perimeter and interior 6-spoke `✱` silhouette 1:1.
- **Pure-2D Flat-Matte Service Marks (`design/assets/projects/{yogurt,sourdough,meatball,coffee}.svg`):** Clean, notch-free 2D silhouettes using mineral pigments (`teal.400` + `sage.400` for Yogurt, `ochre.400` + transparent `<mask>` scores for Sourdough, `terracotta.300` + `terracotta.500` + `sage.400` for Meatball, adaptive `currentColor` + `ochre.400` for Coffee).

---

## 4. Verification Gates

All changes MUST pass:

1. `npm run tokens && npm run check:tokens` (zero drift across all 6 token outputs).
2. `npm run verify` (`docs-hygiene`, `check:tokens`, `Biome`, `typecheck`, `check:arch`, `design-sources`, `check:ui` including `#EB8434`/`#141414`, achromatic focus ring, CIE `ΔL*`, and 600+ WCAG AA contrast assertions).
3. `npm run build && npm run gallery && npm run guide:build` (all entries, registry, static galleries, and Vite Guide).
4. `npm run check:agents && npm run check:web` (real Chromium browser verification across Light/Dark and all 3 materials).
5. Manual 2× rendered screenshot review in Light & Dark modes with zero console errors.
