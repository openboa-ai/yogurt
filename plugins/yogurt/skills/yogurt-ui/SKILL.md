---
name: yogurt-ui
description: Design OpenBoa UI, client UX, brand surfaces, or inspect SDK and brand availability without editing app code. Route implementation and code edits directly to yogurt-build-react-apps-and-ui.
---

Begin every UI, client, brand, or UX design from [Yogurt 3.0 Philosophy](../../references/philosophy.md) and [Brand & Identity](../../references/brand.md) before selecting controls. A design handoff leaves consumer files untouched.

## 1. Run the five-phase design praxis

1. **Domain Anthropology**: Start from the person's real act using [finishing a product screen](../../references/finishing-a-screen.md). Name what must be read in 50 ms, what they manipulate directly, and what failure is irreversible.
2. **Ontological Partitioning**: Separate *Silent Chrome*, *Deterministic Reality* (tables, diffs, charts, receipts), and *Living Autonomous Agents* (solid organic silhouettes breathing quietly in the periphery; zero chat threads, composers, or recipient pickers on any route).
3. **Choose ONE spatial archetype** from [screen composition](../../references/composition.md): `Spread` / `Compare` (focused tool or visual selection), `InstrumentStage` (multi-variable calibrated vector or `Chart` / OHLC instrument with `--yg-chart-1..4` 1:1 color-bound controls), `Workbench` (aligned 2D ledger + single adaptive inspector + Tier-3 `Disclosure` flap), `Review` / `ApprovalFolio` (revisioned evidence, diff, single Matte Orange commit, and receipt), or `AutonomousMonitor` (ambient periphery + focal human escalation + attributed `ExecutionTimeline`). Refuse symmetric 4-card KPI grids and card-in-card nesting.
4. **Resolve the pinned SDK & Brand contract**:
   - Inspect installation: `node ../../bin/resolve-sdk.mjs <project-root> web --inspect` (relative to this skill folder).
   - Resolve brand marks, palette, typography, and voice: `node ../../bin/resolve-sdk.mjs <project-root> web --brand`.
   - Look up patterns, blocks, and public controls together: `node ../../bin/resolve-sdk.mjs <project-root> web --lookup <id> [<id> ...]`.
   - Open the returned `PHILOSOPHY.md` (when present) and `DESIGN.md`. For a concept without a project, state which choices still require a pin.
5. **Lock brand, client & motion invariants**:
   - **Brand**: Keep `OpenBoaMark`, `ProjectMark`, `AgentAvatar`, and deterministic geometry strictly distinct; apply the **3-Layer Optical Color Order** (cool-neutral silent chrome with 0% colored borders and zero `#FFFFFF`/`#000000`, calibrated mineral domain semantics, and singular Matte Orange `#E27D31` commitment).
   - **Client (Web + Desktop WebView)**: Specify what the host owns (authority, revision fencing, permissions, persistence, receipts) vs what Yogurt owns (presentation, focus, keyboard, overlays). For desktop shells, pair React WebView UI with `@openboa/yogurt/native/YogurtSurfaceTokens.h` for seamless Day/Night edges.
   - **Motion**: Name the surviving visual anchor and `motion.role` / `motion.treatment` (`Optical` for changed text, `Bayer 4×4` for changed faces, `Geometry` for continuous tracks). Keep organic agent silhouettes solid through state changes.

Return the chosen archetype, brand/color assignments, desktop (`1440px`) and mobile (`375px`) reading order, required host state/authority boundaries, normal and recovery interactions, and any unverified browser/WebView scope.
