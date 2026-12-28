# Yogurt 1.0 Design System Architecture Specification

> Historical 1.0 specification. Use the [current page canvas and component depth](../yogurt-2-0-atelier/spec.md#31-page-canvas-and-component-depth) for new work.

## 1. Intent & Scope

Yogurt `1.0.0` establishes OpenBoa's canonical, multi-product design system from core tokens upward, replacing draft-era `0.2.x`/`0.3.x` split surfaces, bundled unused showcase CSS, and inconsistent interaction states with one mathematically verified architecture shared across OpenBoa's web applications and desktop WebView surfaces (`sourdough`, `openboa-website`, `openboa`, and `coffee-chat`). Independent game surfaces (such as pixel-art interactive experiences) remain explicitly out of scope.

This specification owns:

1. **Bidirectional Overhead-Light Z-Axis Surface Physics** across all three materials (`neutral`, `paper`, `mist`) in Light and Dark appearances.
2. **Unified Brand Signal Primary (`#2B729B`)** with strict preservation of the OpenBoa Upright 9 logo primary (`#175174` at `slate.700`).
3. **Orthogonal 4-Axis Mode Matrix**: `Appearance (auto | light | dark)` × `Material (neutral | paper | mist)` × `Density (compact | default | comfortable)` × `Contrast (standard | high)`.
4. **Typography, Korean/CJK, Monospace & Numeric Formatting** standards.
5. **Iconography, Data Visualization Palette & Financial Delta Conventions**.
6. **Two-Tier Package Separation** (`@openboa/yogurt` Core vs. `@openboa/yogurt/agent-kit` Agent-OS & Workbench Kit), aggressive removal of unused showcase bloat, promotion of validated workbench components, unified 8-state interaction tokens, unified Top Layer stacking, and consolidated motion physics.
7. **Multi-Target Token Pipeline** (W3C DTCG 2025.10 JSON, layered CSS, Tailwind v4 `@theme` bridge, and native macOS AppKit surface constants) plus stricter automated design and consumer drift gates (`check-ui.mjs`, `yogurt check`).

---

## 2. Authority & Data Boundaries

- **Single Authoritative Token Source**: `design/tokens/brand.json` (primitives) and `design/tokens/ui.json` (semantic roles, materials, densities, contrast overrides, motion, typography, elevation, z-layers) are the sole editable sources of truth.
- **Derived Outputs (Never Edited Manually)**:
  - `design/styles/tokens.css`
  - `design/styles/ui-tokens.css`
  - `design/styles/tailwind-theme.css`
  - `design/tokens/tokens.dtcg.json`
  - `design/tokens/native/macos-surfaces.json`
  - `design/tokens/native/YogurtSurfaceTokens.h`
- **Host Authority Separation**: Yogurt components render state, focus, keyboard navigation, and accessible announcements; consuming hosts own routing, permissions, persistence, command execution, and confirmation truth. Async confirmation controls (such as `HoldButton` and `ConfirmDialog`) MUST NOT display false completion before the host promise resolves.
- **Pure Imports**: JS/TS modules remain free of import-time side effects. CSS layers (`@layer theme, base, components, utilities;` with sublayers `theme.yg, components.ui-sdk, components.yg-base, components.yg, components.yg-patterns, utilities.yg;`) isolate Yogurt styles predictably alongside consumer styles and Tailwind v4 utilities regardless of import order.

---

## 3. Normative Foundations Contract

### 3.1 Bidirectional Overhead-Light Z-Axis Surface Ladder

Light and Dark obey one identical physical rule: **darker = recessed (`-Z`), lighter = raised (`+Z`)**. Neutral material ramps (`neutral`, `paper`, `mist`) use 15 calibrated luminance steps (`0, 50, 100, 150, 200, 300, 400, 500, 600, 700, 750, 800, 850, 900, 950`) so both Light and Dark extremes achieve smooth perceptual steps (`1.4 ≤ ΔL* ≤ 4.5`, zero collisions, zero cliffs). Chromatic ramps (18 families) retain the exact 11-step grid (`50..950`).

| Z-Role | Physical Role | Neutral Light (`L*`) | Neutral Dark (`L*`) | Semantic Aliases |
| --- | --- | --- | --- | --- |
| `--yg-z-groove` (`-2`) | Deep tracks, troughs, code wells | `#E2E2E7` (`90.0`) | `#0E0E11` (`4.0`) | `--yg-backdrop` |
| `--yg-z-recessed` (`-1`) | Sidebars, inspector rails, recessed input pockets, segmented tracks | `#EBEBF0` (`93.2`) | `#141418` (`6.5`) | `--yg-surface-list`, `--yg-surface-inspector`, `--yg-input-surface`, `--yg-field` |
| `--yg-z-ground` (`0`) | Primary window/page canvas | `#F3F3F6` (`95.9`) | `#1A1A1F` (`9.5`) | `--yg-canvas` |
| `--yg-z-raised` (`+1`) | Static cards, folios, panels | `#FAFAFC` (`98.3`) | `#212127` (`13.0`) | `--yg-surface`, `--yg-raised` |
| `--yg-z-thumb` (`+2`) | Active segmented thumbs, switch thumbs, focused inputs | `#FFFFFF` (`100.0`) | `#28282F` (`16.4`) | `--yg-thumb` |
| `--yg-z-overlay` (`+3`) | Floating transient popovers, menus, tooltips, dialogs, sheets | `#FFFFFF` (`100.0`) | `#303038` (`20.2`) | `--yg-elevated`, `--yg-popover` |

`paper` (warm mineral neutral) and `mist` (cool mineral neutral) calibrate to the same perceptual `ΔL*` staircase (`1.4..4.5`) with worst-case text contrast `≥ 4.5:1` for `--yg-text`, `--yg-muted`, and `--yg-text-subtle` across every Z-surface including `z-groove` Light and `z-overlay` Dark.

#### Optical Cues & Mode-Aware Shadows
- Static cards (`z-raised`) remain shadowless in standard elevation (`box-shadow: none`) and separate cleanly from `z-ground` via calibrated luminance contrast (`ΔL* 2.2..3.6`). Nesting a recessed surface directly inside a floating overlay or stacking identical `z-raised` cards without structural grouping is prohibited.
- Mode-aware floating shadows (`--yg-float-shadow`, `--yg-panel-shadow`) use `light-dark()` with soft neutral-black drop shadows in Light (`rgba(14,14,17,0.06..0.14)`) and deep true-black drop shadows in Dark (`rgba(0,0,0,0.38..0.64)`) paired with a `1px` top specular highlight (`--yg-optical-lip`) so floating layers separate crisply on dark surfaces.
- Recessed tracks and input pockets receive a subtle top inner shade (`--yg-optical-recess`); elevated thumbs receive a tight contact shadow (`--yg-optical-thumb`).

### 3.2 Brand Primary & Monochrome Control Discipline

- **Logo Primary Preserved**: OpenBoa's Upright 9 logo primary remains locked at `slate.700` (`#175174`) strictly for brand lockup artwork.
- **Unified UI Brand Signal**: `slate.600` (`#2B729B`, `OKLCH L≈0.525`) serves as the single unified hex across Light and Dark for `--yg-brand`, `--yg-action`, `--yg-signal-brand`, and `--yg-focus-ring`:
  - White text (`#FFFFFF`) on `#2B729B`: `5.27:1` (WCAG AA pass).
  - `#2B729B` against Light `z-ground` / `z-raised`: `≥ 4.60:1` across all 3 materials (WCAG AA pass).
  - `#2B729B` against Dark `z-ground` / `z-raised`: `≥ 3.01:1` across all 3 materials (WCAG 1.4.11 pass).
  - Hover/Press preserve contrast (`--yg-brand-hover`: `slate.700` `#175174` Light / `slate.500` `#367CA3` Dark, both `≥ 4.5:1` vs `#FFFFFF`; `--yg-brand-press`: `slate.800` Light / `slate.700` Dark).
- **Small Text Brand Ink**: `--yg-brand-ink` / `--yg-action-ink` use `slate.600` (`#2B729B`) in Light and `slate.300` (`#79B3D6`, `≥ 5.55:1` even on Dark `z-overlay`) in Dark.
- **Monochrome Everyday Controls**: Routine interactive controls (`Button` default `tone="neutral"`, `Switch`, `Checkbox`, `RadioGroup`, `Toggle`, `Tabs`, `SegmentedControl`, `Composer` Send) remain monochrome (`--yg-inverse` / `--yg-on-inverse`). Brand blue (`tone="brand"`) is reserved for primary commitment CTAs, active progress/chart signals, unread indicators, and `:focus-visible` rings.

### 3.3 Orthogonal 4-Axis Modes

`<Yogurt>` / `.yg-root` exposes four independent attributes:

- `data-appearance="auto" | "light" | "dark"`
- `data-material="neutral" | "paper" | "mist"`
- `data-density="compact" | "default" | "comfortable"`
  - `compact`: high-density desktop operating surfaces (`24 / 28 / 32px` control heights, `10 / 12px` card padding, `12px` card radius, `6px` control radius, strict `11px` integer font floor).
  - `default`: balanced application density (`28 / 32 / 36px` control heights, `12 / 16 / 20px` card padding, `16px` card radius, `8px` control radius).
  - `comfortable`: editorial/marketing surfaces (`32 / 36 / 44px` control heights, `16 / 20px` card padding, `16px` card radius, `20px` feature radius).
- `data-contrast="standard" | "high"` (plus `@media (prefers-contrast: more)` restoring crisp `1px` chrome/card hairlines and boosted borders).
- `data-market-convention="western" | "kr"` for financial delta polarity (`--yg-delta-up` / `--yg-delta-down`).

### 3.4 Typography, CJK & Monospace

- **Type Stack**: `"Rethink Sans"` paired with a Korean/CJK `unicode-range` metric-matched `@font-face` (`"Yogurt CJK"` matching `"Pretendard Variable"`, `"Pretendard"`, `"Apple SD Gothic Neo"`, `"Noto Sans KR"` with `size-adjust: 95%`, `ascent-override: 96%`, `descent-override: 24%`, `line-gap-override: 0%` across Hangul + `₩` U+20A9 + `✓` U+2713).
- **Monospace Stack**: `"JetBrains Mono", "SF Mono", ui-monospace, Menlo, monospace` (never letting `ui-monospace` shadow `"JetBrains Mono"`), with composite roles `--yg-font-mono-xs` (`11/16`), `--yg-font-mono-sm` (`12/16`), `--yg-font-mono-md` (`13/18`), `--yg-font-mono-lg` (`14/20`).
- **Integer Grid & Zero Ghost Features**: All font sizes and line heights are exact integers (`≥ 11px` floor across all UI roles; `badge: 11/16`, `help: 12/16`, `body: 13/18`, `reading: 14/20`, `section: 15/20`, `title: 18/24`, `value: 22/28`). Unsupported OpenType feature settings (`cv02/cv03/cv04/ss01`) are removed.
- **CJK Wrapping**: `.yg-root` sets `word-break: keep-all; overflow-wrap: break-word;`. `overflow-wrap: anywhere` is prohibited in design stylesheets.
- **Tabular Numerals & Proper Minus**: Numeric displays use `font-variant-numeric: tabular-nums` and `U+2212 (−)` via shared formatting utilities (`formatNumber`, `formatCurrencyParts`, `formatDelta`) built on `Intl.NumberFormat.formatToParts()`.

### 3.5 Iconography, Charts & Financial Deltas

- **Unified Icon System**: `Icon` renders on a crisp `24×24` viewBox with optical `strokeWidth` calibrated by `size` (`14 | 16 | 20 | 24`, defaulting to `16px` with exact `1.5px` rendered stroke via `vectorEffect="non-scaling-stroke"`), `strokeLinecap="round"`, `strokeLinejoin="round"`, and `currentColor` only (zero surface-color hardcoding). Covers 64 operational, navigation, shell, file/diff, finance, and agent-OS glyphs.
- **CVD-Safe Categorical Chart Palette**: `--yg-chart-1..8` verified for `≥ 4.5:1` contrast against Light and Dark card/ground surfaces.
- **Financial Delta Tokens**: `--yg-delta-up`, `--yg-delta-down`, `--yg-delta-flat`, `--yg-delta-up-soft`, `--yg-delta-down-soft` supporting `western` (green up / red down) and `kr` (red up / blue down) conventions.

---

## 4. Two-Tier Component Architecture, State Machine, Top Layer & Motion

### 4.1 Package & Stylesheet Separation

- **Tier 2 Core (`@openboa/yogurt` + `@openboa/yogurt/core.css`)**: Lean core primitives (76 components) covering Foundations, Actions, Forms, Navigation, Layers, Collections, Feedback, and Data. Built on `@ui-sdk/react` with **zero third-party widget dependencies** (`react-day-picker` and unused `react-resizable-panels` removed). `@openboa/yogurt/styles.css` bundles both `core.css` and `agent-kit.css`.
- **Tier 3 Agent-OS & Workbench Kit (`@openboa/yogurt/agent-kit` + `@openboa/yogurt/agent-kit.css`)**: Opt-in autonomous multi-agent and workbench primitives (26 components: `AgentAvatar`, `AgentGlyph`, `AgentRelay`, `AgentMesh`, `TrajectoryGraph`, `CommandBar`, `Message`, `Transcript`, `Composer`, `VoiceControl`, `MentionPicker`, `StreamingReply`, `ThinkingIndicator`, `Receipt`, `Trace`, `AgentRow`, `RuntimePanel`, `ResourceRow`, `ThreadRow`, `WorkEvent`, `RoutineRow`, `TaskList`, `ActivityIsland`, `HoldButton`, `DiffViewer`, `MarkdownView`). Legacy chat-era compatibility primitives (`message`, `transcript`, `composer`, `streaming-reply`) remain exported for backward compatibility and are marked `"status": "deprecated"` with explicit `"replacedBy"` stable catalog IDs in `catalog/components.json` (enforced by `scripts/sdk/check-ui.mjs`, surfaced by `resolve-sdk.mjs --lookup`, and badged in the Component Catalog).
- **Removed Showcases & Consolidated Duplicates**:
  - Removed standalone showcase toys: `CartButton`, `SlideConfirm`, `DetentDial`, `FanCards`, `ProfileCard`, `PlanSwitch`, `PasswordStrength`, `Carousel`, `Asset`, `Sidebar` (superseded by `SidebarLayout`), `Drawer` (unified into `Sheet` `side="bottom" | "right" | "left"`), `Count` (unified into numeric `Badge`), `Result` (unified into `EmptyResult`/`Notice`), `NavigationList` (unified into `Navbar`/`SidebarLayout`).
  - Absorbed into Core owners: `FocusPicker` (`RadioGroup presentation="cards"`), `LetterLimit` (`Textarea maxLength + showCount`), `MorphTooltip` (`Tooltip`), `SpringDropdown`/`SelectPicker` (`Select`), `CommandButton` (`Command presentation="inline"`), `MorphTooltipBar` (`ButtonGroup`), `LoadingSuccessButton` (`Button status`), `PromptBox` (`Composer`), `ExpandCard` (`Card` + `DisclosureRow`), `RangeSlider` (`Slider range`), `CheckboxList` (`SelectionList`).
  - Promoted & hardened into Core/Agent-Kit: `CopyButton` (on `Button`), `FileDrop` (`@ui-sdk/react/file-input`), `Meter` (`@ui-sdk/react/meter`, replacing `StorageMeter`), `MetricCard` + `MetricValue` (replacing `StatCard` + split-decimal tabular formatting), `Tree` (`@ui-sdk/react/tree`), `TokenInput` (`@ui-sdk/react/token-input`), `HoldButton` (async-safe, tone/disabled/durationMs), `ActivityIsland` (`@ui-sdk/react/popover` Top Layer, controlled `open`, Escape close, zero off-scale radii), `DiffViewer` (bounded diff preview with `HonestRealityTray`), `MarkdownView` + `extractMarkdownToc` (bounded 250,000-character / 5,000-line preview with `HonestRealityTray` disclosure; hosts provide direct full-source access for oversized documents).
- **Editable Recipes (`catalog/blocks.json`, `packages/recipes/*`)**: Documented copy-and-own reference compositions (never forced into runtime package bundles), updated to consume only Tier 2 & Tier 3 canonical components.

### 4.2 Unified 8-State Machine

All interactive primitives expose consistent state semantics driven by opaque state tokens (`--yg-state-hover`, `--yg-state-active`, `--yg-state-selected`, `--yg-state-disabled-bg`, `--yg-state-disabled-fg`, `--yg-state-disabled-border`):

- **Disabled**: Zero arbitrary opacity haze (`0.45..0.7`); disabled controls resolve to opaque material-aware neutral step-down tokens.
- **Pressed / Active**: Every interactive control family responds on `:active` (buttons scale smoothly to `0.97` without conflicting overrides; rows, menus, tabs, selects, toggles, switches, and links shift to `--yg-state-active`).
- **Focus-Visible**: Consistent `1.5px` `--yg-focus-ring` (`#2B729B`) + `3.5px` `--yg-focus-halo` preserving resting corner radius (zero shape distortion).
- **Invalid & Busy**: Form and selection controls (`TextField`, `Textarea`, `Select`, `Combobox`, `Checkbox`, `RadioGroup`, `SegmentedControl`, `CoordinateRail`, `Switch`, `Slider`, `Toggle`) support `[aria-invalid="true"]`; interactive controls support `[aria-busy="true"]`.

### 4.3 Top Layer & Semantic Z-Layers

- Transient overlays (`Dialog`, `ConfirmDialog` on `@ui-sdk/react/alert-dialog`, `Sheet`, `Popover`, `ActionMenu`, `ContextMenu`, `Select`, `Combobox`, `Tooltip`, `ActivityIsland`, and `Toast`/`ToastStack` on `popover="manual"` / `@ui-sdk/react/toast`) render in the Browser Top Layer so notifications and popovers are never obscured behind modal dialogs.
- In-flow stacking contexts use strictly three semantic tokens: `--yg-layer-base: 0`, `--yg-layer-sticky: 10`, `--yg-layer-inline-overlay: 20`.

### 4.4 Consolidated Motion Physics

- **Asymmetric CSS Timing**: `--yg-instant: 0ms`, `--yg-fast: 100ms`, `--yg-press: 110ms`, `--yg-layer: 180ms` (`--yg-ease-enter`), `--yg-layer-exit: 120ms` (`--yg-ease-exit`), `--yg-expand: 240ms`, paired with five canonical motion profiles (`--yg-motion-press`, `--yg-motion-indicator`, `--yg-motion-layer`, `--yg-motion-expand`, `--yg-motion-settle`).
- **Unified JS Spring Presets**: `foundation/spring-motion.ts` exposes exactly three calibrated presets (`snappy`, `smooth`, `gentle`), eliminating scattered ad-hoc stiffness/damping magic numbers.
- **Reduced Motion**: Every stylesheet defining animations or transitions honors `@media (prefers-reduced-motion: reduce)`.

---

## 5. Verification & Acceptance Criteria

Every requirement in this specification is verified by deterministic, automated, and visual checks:

1. **Token Freshness & Multi-Target Generation**: `npm run check:tokens` validates `tokens.css`, `ui-tokens.css`, `tailwind-theme.css`, `tokens.dtcg.json`, `native/macos-surfaces.json`, and `native/YogurtSurfaceTokens.h`.
2. **Design & Accessibility Gates (`npm run check:ui`)**:
   - All 3 materials pass Light and Dark Z-axis `ΔL*` bounds (`1.4 ≤ ΔL* ≤ 4.5`) with zero collisions.
   - All text roles pass WCAG AA (`≥ 4.5:1`) on every Z-surface including `z-groove` Light and `z-overlay` Dark.
   - `#2B729B` passes `≥ 4.5:1` with `#FFFFFF`, `≥ 4.5:1` on Light `z-ground`/`z-raised`, and `≥ 3.0:1` on Dark `z-ground`/`z-raised`.
   - Whitelist radius gate (`{0, 4, 6, 8, 12, 16, 20, 999}px`), integer `≥ 11px` font-size floor, zero gradients, zero `overflow-wrap: anywhere`, reduced-motion coverage, and catalog `tier`/`status`/`zRole` validation.
3. **Browser & Visual Verification**:
   - `node --test checks/design-sources.mjs`
   - `npm run check:agents`
   - `YOGURT_CHECK_CONCURRENCY=2 npm run check:web`
   - `node checks/web-guide-shell.cjs && node checks/web-template-gallery.cjs`
   - 2× Retina Playwright rendered screenshot audit covering Light/Dark, all 3 materials, 3 densities, Korean + English typography, Top Layer Toast-over-Dialog stacking, and Studio/Guide surfaces.
4. **Consumer Drift Gate**: `bin/check-project.mjs` (`yogurt check`) detects raw HTML interactive bypasses, fractional/sub-11px fonts, literal color fallbacks inside `var(--yg-..., #...)`, and off-scale radii, verified with unit tests in `checks/design-sources.mjs`.
5. **Privacy & Packaging Hygiene**: Zero external reference names or private paths (`reference_guard.py staged`), zero committed `.tgz` binary archives, and 1:1 parity across `DESIGN.md`, `docs/intent.md`, `docs/design-direction.md`, `docs/design-system-rules.md`, and `catalog/*.json`.
