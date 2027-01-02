# Composing a screen

Start from [Yogurt 3.0 Philosophy](philosophy.md), [Brand & Identity](brand.md), and a real task with representative content. Identify what someone must recognize in 50 ms, which facts change the decision, what they manipulate directly, and what effect is irreversible. Use the starter's `./yogurt/Spread.jsx` exports and core CSS tokens (`--yg-canvas`, `--yg-surface-list`, `--yg-raised`, `--yg-text`, `--yg-muted`, `--yg-border`, `--yg-brand`, `--yg-brand-ink`, `--yg-chart-1..4`, `--yg-delta-up`, `--yg-delta-down`) directly without browsing `node_modules/@openboa/yogurt` declarations unless resolving a specialized component not exported by the starter.

Open autonomous work on the current result or the object being changed. Selecting an agent reveals their contribution. Keep chat screens, message inputs, recipient pickers, and thread destinations out of all routes, including secondary panes. A person changes direction by editing the affected object directly.

## Choose one of the five task-shaped spatial archetypes

Never force every domain into a generic form or symmetric 4-card KPI grid. Match the spatial skeleton to the cognitive act:

| Archetype (`UI.*`) | When to choose it | Desktop topology (`1440×900`) | Narrow phone reflow (`375×812`) |
| --- | --- | --- | --- |
| **`UI.Spread`** / **`UI.Compare`** | Focused calculator, configurator, capacity tool, or visual option selector | Asymmetric leading control & `UI.Readout` column (`1fr`) + trailing sticky figure/meter (`1.22fr`) | Figure (`<= 28svh`) → `UI.Readout` → controls stacked cleanly |
| **`UI.InstrumentStage`** | Multi-variable simulator, trading/OHLC (`UI.Chart`), route, timetable, or coupled parameter instrument | Calibrated vector/chart stage (`1.5fr`) + `--yg-chart-1..4` color-bound control rail (`1fr`) + compact telemetry & `UI.EncoderLegend` | Stage (`<= 30svh`) → telemetry → encoder-bound controls |
| **`UI.Workbench`** | Searching, comparing, and editing records across a collection | Aligned 2D ledger (`UI.Table` / `UI.DataTable` / `UI.List`) with single-line filter toolbar (`1.6fr`) + single adaptive inspector (`UI.RecordFacts` + direct edit + collapsed `UI.Disclosure` flap) (`1fr`) | Toolbar → ledger → active inspector with clear selection & return path |
| **`UI.Review`** / **`UI.ApprovalFolio`** | Revisioned evidence, diff review (`UI.DiffViewer`), irreversible commitment, and receipt reconciliation | Subject & before/after diff (`1.15fr`) + immutable `UI.RecordFacts` + singular Matte Orange commit + `UI.Receipt` (`1fr`) | Subject summary → exact diff/facts → single commit & safe cancel |
| **`UI.AutonomousMonitor`** | Parallel autonomous agents where routine work stays quiet and only exceptions escalate | Ambient periphery (`UI.FleetStrip` / `UI.AgentMesh`) + focal human exception with direct object edit + full-width attributed `UI.ExecutionTimeline` | Focal exception & evidence first → periphery & compact event log |

| User task | Start with | Check at `375×812` |
| --- | --- | --- |
| Read or complete one focused task | `UI.Spread` or `UI.Page` with one reading column and main action beside its input | Keep reading order and action-subject adjacency |
| Compare visual alternatives | `UI.Compare` (`draw(item, small)`, optional `settings`) | Thumbnails reflow without clipping; active result stays visible |
| Steer a multi-variable instrument | `UI.InstrumentStage` (`UI.Chart` or bespoke SVG + `UI.EncoderLegend`) | Stage stays legible (`>= 8px` SVG text) above controls |
| Browse and edit a collection | `UI.Workbench` (`UI.Table` / `UI.List` + single inspector + `UI.Disclosure`) | Preserve query, selection, and scroll; wrap wide tables in `.work-table-scroll` |
| Review and commit a consequential change | `UI.Review`, `UI.Decision`, or `UI.ApprovalFolio` + `UI.Receipt` | Preserve unrelated work and recover the original receipt on reentry |
| Monitor parallel autonomous work | `UI.AutonomousMonitor` (`UI.AgentMesh` + `UI.ExecutionTimeline` + `work-direction`) | Keep evidence and direct edit reachable with reduced motion |

## Operational-frequency stratification & single-layer containment

1. **Tier 1 — Focal Foreground**: 2–4 direct controls shaping the task (`UI.SegmentedControl`, `UI.Variants`, `UI.Slider`, editable `UI.TextField`) plus at most one Matte Orange (`--yg-brand`) commitment button above the fold.
2. **Tier 2 — Contextual Ledger**: Live `UI.Readout` / `UI.MetricCard`, aligned `UI.Table`, `UI.RecordFacts`, and `UI.Status` / `UI.Receipt` on the same reading edge.
3. **Tier 3 — Secondary Disclosure Flap**: Advanced settings, raw payloads, audit logs, and rejected alternatives fold into `UI.Disclosure` / `UI.Accordion` — **never** hide active editable fields, user notes, or pending confirmations behind a collapsed flap or inactive tab.
4. **Single-layer containment**: Never nest `UI.Card` inside `UI.Card`. Separate groups by spacing (`4px` grid) first, 1 px achromatic `UI.Divider` second, and a single flat-matte Z-step (`--yg-canvas` ↔ `--yg-surface-list` ↔ `--yg-raised`) third.

## Ownership & Client Boundaries (Web + Desktop WebView)

The installed SDK owns the root (`Yogurt`), theme, cool-neutral tokens, interactive control appearance, keyboard focus, feedback, and Top Layer overlays. The host client owns routing, data truth, permissions, revision fencing, persistence, and irreversible effects.

- **Web & Desktop WebView parity**: Vite, Next.js, and desktop WebView clients render the exact same React SDK and `@layer`-ordered stylesheets (`@openboa/yogurt/core.css`, plus `@openboa/yogurt/agent-kit.css` for autonomous/review primitives). Desktop shells sync native window chrome from `@openboa/yogurt/native/YogurtSurfaceTokens.h` so Day and Night edges match `--yg-canvas` with zero seam.
- **No internal style overrides**: Use public slots and wrap controls to size or position them; never reset internal display, padding, or focus rings. Where a genuine SDK gap exists, keep a semantic native element on verified Yogurt tokens and report the gap via `yogurt-feedback`.

## Brand, color & causal motion

Use the installed `PHILOSOPHY.md`, `DESIGN.md`, `catalog/brand.json`, `docs/design-system-rules.md`, and `docs/motion.md` as authoritative sources:

- Keep company signature (`OpenBoaMark`), project marks (`ProjectMark`), and individual agents (`AgentAvatar`) distinct. Keep organic agent bodies solid as peripheral props change.
- Enforce the **3-Layer Optical Color Order**: silent cool-neutral chrome (0% colored borders, zero `#FFFFFF`/`#000000`, zero gradients, zero static card shadows), calibrated mineral semantics (`--yg-chart-1..4`, `--yg-delta-up`/`--yg-delta-down`), and singular Matte Orange (`#E27D31`) commitment.
- Use `Optical` for changing text digits/words, `Bayer 4×4` for changed surfaces/selected rows, and `Geometry` for continuous needles/sliders/curves. Leave unaffected margins completely still. Pulse `AgentMesh` links only during an observed live transfer.

## Change and anchor

Before adding movement, identify what the person is following and keep each changed part owned by one anchor:

| User action | Expected change | Counterexample to try |
| --- | --- | --- |
| Open another record | Selected row gets one Bayer pass; detail resolves in place. | Re-select the current record: index, scroll position, and unchanged labels stay still. |
| Receive a new metric | `Optical` resolves only changed digits; assistive text updates immediately. | Change `24 → 25 → 26` rapidly: tens digit, unit, and neighbor cards stay steady. |
| Inspect an agent's work | Result and evidence update together while the participant's identity stays constant. | Revisit an older event: active draft stays intact and the event opens its original revision. |
| Open or resize a layer | Geometry follows the anchor and preserves pointer/keyboard input. | Tap near the outer edge mid-transition and at `375px`: no clipped hit area. |

## Placement and review

1. Place status inline beside its subject; suppress routine badges ("Ready", "Active", "Normal").
2. Reserve trailing edges for actions (`UI.Button`, `ActionMenu`) or aligned tabular values.
3. Align baselines across inputs, selects, and buttons in one task row; keep `UI.SegmentedControl` labels `<= 2` words so `375px` never clips or wraps onto 2 rows.
4. Use intrinsic action widths; put `Cancel` / `Discard` before the single filled Matte Orange commit.
5. Preserve keyboard focus through updates, overlays, and audience switches; wrap `WorkEvent` / `AgentRow` in `<li>` inside `UI.List`.
6. Inspect live renders at `1440×900` and `375×812` in Day and Night (`light → dark → light`), checking zero horizontal overflow, zero colored borders, zero `#FFFFFF`/`#000000`, zero card-in-card nesting, `>= 3.0:1` SVG mark contrast, honest missing/stale states (`UI.HonestRealityTray`), and reduced-motion fidelity.

## Host integrations

For autonomous workspaces, consult `docs/workspace-patterns.md`, resolve `execution-timeline` for attributed `WorkEvent` rows and `agent-mesh` for observed relationships, and inspect editable blocks (`work-direction`, `agent-workspace`, `attention-inbox`) via `yogurt list`. For an explicitly requested agent-operated surface, check `@openboa/yogurt/agent` and enforce host-owned policy, observation scope, and per-step result checks. For uncertain acknowledgements, combine `pattern.review-decision` and `pattern.track-request` (`examples/review-decision.web.tsx`).
