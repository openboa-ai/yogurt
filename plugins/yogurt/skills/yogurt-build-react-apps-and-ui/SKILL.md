---
name: yogurt-build-react-apps-and-ui
description: Build React UI or edit an existing Yogurt app. Use for follow-up requests to add or change controls, calculations, options, forms, approval behavior, styling or layout, including small edits without an explicit SDK mention. Skip other design systems and backend-only work.
---

Use the installed Yogurt SDK. Change only app source. Preserve host, build files, dependencies and unrelated behavior.

## Fast single-pass build + real-browser visual self-inspection

1. **Read in one parallel batch**: Read `README.md`, `src/App.jsx` (and `tools.json` or existing affected `src/*` files).
2. **Initialize Yogurt starter once** (only if `src/yogurt/` does not yet exist; `<skill-dir>` is this file's directory):
   ```sh
   node "<skill-dir>/bin/start-web.mjs" src
   ```
   For unfamiliar project structures, run `node "<skill-dir>/bin/start-web.mjs" --inspect`. For SDK versions other than 2.0.0, replace `/skills/yogurt-build-react-apps-and-ui/SKILL.md` in this file's full path with `/bin/resolve-sdk.mjs` and run it with `. web --lookup button`.
3. **Zero exploratory browsing**: Do **NOT** read `src/yogurt/*.jsx`, `src/yogurt/spread.css`, or `node_modules/@openboa/yogurt` `.d.ts`/docs/tokens — `start-web.mjs` already prints the complete `UI.*` export & CSS token contract from `./yogurt/Spread.jsx` (`Page`, `Spread`, `Compare`, `Folio`, `Plate`, `Card`, `Stack`, `Inline`, `Heading`, `Text`, `Readout`, `MetricCard`, `Meter`, `Badge`, `Notice`, `Button`, `TextField`, `Textarea`, `Slider`, `SegmentedControl`, `Select`, `Tabs`, `Switch`, `Checkbox`, `List`, `ListRow`, `Decision`, `Review`). Never run ad-hoc `npm run screenshot`, Playwright installs, or custom SSR harnesses.
4. **Keep source modular (`<= 500` lines/file) and write in 1–2 parallel writes**: For multi-panel or stateful apps, split cleanly from Turn 1 into concise sibling modules — e.g. `src/data.js` (or `src/engine.js` for parsing/calculations/host adapters), `src/Figure.jsx` (focal SVG diagram/map/chart), and `src/App.jsx` (compact layout & Yogurt controls). On follow-up turns, extract new panels/modes into focused modules (`src/ChallengePanel.jsx`, `src/PacketView.jsx`) instead of growing `App.jsx` past ~550 lines — this keeps every read to 1 call and every edit to 1–2 parallel edits while preserving all prior features, state, focus, and drafts.
5. **Build + run the built-in real-browser inspector** (one command, ~2–4 s):
   ```sh
   npm run build && node "<skill-dir>/bin/inspect-ui.mjs" .
   ```
   This serves `dist/` in headless Chromium at **1440×900 desktop** and **375×812 mobile**, checks runtime errors, SDK mount/tokens, unstyled native controls, horizontal overflow, **375px clipped card/grid scroll boxes**, SVG `<text>` collisions/clipping/micro-text, HTML clipping & mid-number wraps, control overlap, raw `snake_case` leaks, safe interactive clicks, and (**when `tools.json` exists**) **mount-time write-tool safety**, and saves `.yogurt-inspect/desktop.png` and `.yogurt-inspect/mobile.png`.
6. **See your own UI & execute at most ONE surgical polish pass**:
   - Open `.yogurt-inspect/desktop.png` and `.yogurt-inspect/mobile.png` in **one parallel `read_file` batch** (always on Turn 1, whenever `status === "issues_found"`, or after any major layout change; on minor follow-up turns where `status === "ok"` and layout is unchanged, you may finish directly).
   - Critique the rendered pixels + JSON audit against the **5-point visual & craft bar**:
     1. **Zero mechanical & safety defects**: `issueCount === 0` — zero mount-time write tool calls, zero console/page errors, zero overflow, zero 375px clipped card/grid containers, zero unstyled native buttons, zero SVG text overlaps/clips, zero wrapped numbers (`$3,58`/`8`), zero clipped badges/headings, zero leaked `snake_case`.
     2. **Bespoke focal visual & above-the-fold framing**: On `1440×900`, the title, domain-specific centerpiece visual (`>= 12%` of first viewport, with generous inner padding so shapes never touch edges), and primary interactive control frame cleanly above the fold with intentional asymmetry — never a bland CRUD form or giant empty void.
     3. **Crisp typography & quiet editorial restraint**: Strong display headline, calm matte Yogurt surfaces, tabular numbers (`white-space: nowrap`), one deliberate pigment accent, generous padding, and clear visual hierarchy without stacked redundant boxes or orphan trailing cards.
     4. **375×812 mobile balance (zero cutoff)**: Reflow multi-column card/cell/worksheet grids to 2 compact columns or stacked cards on `< 42rem` so EVERY cell value is 100% visible without horizontal cutoff; reserve `.work-table-scroll` strictly for semantic `<table>` data tables.
     5. **Unmistakable live interactive delta**: Every primary control click (region switch, mode toggle, scenario, action) must visibly transform the focal figure and primary KPI readouts above the fold; use `UI.SegmentedControl` / `aria-pressed` for toggles so active state is clear, and keep `UI.Decision` editable fields as standard labeled `TextField`/`Textarea` inputs.
   - If you spot ANY defect or clear craft upgrade, make **ONE surgical edit pass** fixing everything at once, then re-run `npm run build && node "<skill-dir>/bin/inspect-ui.mjs" .` to confirm `status: "ok"`. **Cap at 1 polish pass** (never loop repeatedly).

## Direct ergonomics, clean labels & 375 px safety

- **One-click primary switching (`<= 6` options) & above-the-fold primary action**: Place direct one-click SDK controls (`UI.SegmentedControl`, `UI.Variants`, or a `UI.Button` strip) prominently above or beside the visual for primary views, modes, regions, tiers, or categories so a single click immediately updates the screen and data, and keep at least one primary interactive domain `UI.Button` (beyond `Reset`/`Pause`) visibly reachable above the fold. Reserve `UI.Select` for long lists (`> 6` options) or secondary settings.
- **Short exact accessible names**: Give every interactive button, tab, and control a short exact label (just the item's name, e.g. `"North America West"`, never a long metric sentence). Prefer SDK buttons/segmented controls over clickable SVG groups for primary switching.
- **Keep primary editable fields, notes & active workflow actions directly mounted**: Keep primary inputs, annotations, internal notes, and active workflow staging/confirmation buttons directly visible on the main workspace (standard labeled `UI.TextField` / `UI.Textarea` (`rows={3}`) and `UI.Button` controls) — never hide core editable fields or staging/submit controls behind secondary tabs or collapsed accordions when adding a summary/packet view on follow-up turns. When switching to a client/public preview mode, cleanly unmount all internal-only notes and editors from the rendered view and exports.
- **Zero horizontal overflow & no mid-number wrapping**: Keep `min-width: 0` on grid/flex children, apply `white-space: nowrap` on numeric/currency readouts, use responsive grids (`repeat(auto-fit, minmax(min(100%, 14rem), 1fr))`), wrap wide tables in `.work-table-scroll`, and keep primary action buttons comfortably reachable on `375×812`.

## Focal visual craft: HTML owns text, SVG owns geometry

Follow [visual direction](../../references/visual-direction.md) concisely:
- **HTML for all titles, subtitles, legends & prose — NEVER inside `<svg>`**: Render section headings, subtitles, legends, status pills, multi-line descriptions, and formulas in normal Yogurt HTML/CSS (`UI.Card`, `UI.Badge`, `UI.Text`, `UI.Spread` `caption`) where the browser wraps and aligns text cleanly with zero collisions.
- **SVG strictly for crisp geometry & short tokens (`<= 12` chars)**: Use `<svg viewBox="...">` for bespoke diagrams, maps, curves, routes, timetables, or schematics with solid opaque card fills (`#ffffff` / `var(--yg-canvas)`) painted **above** any dot background. Keep every SVG `<text>` short (`<= 12` chars, font-size `>= 12` in a `560–720` viewBox so mobile stays legible `>= 7px`) with wide internal padding so labels NEVER clip borders, collide, or cross strokes.
- **Plain human copy only**: Never display raw `snake_case` API/tool/field identifiers in headings, cards, or SVGs — use concise human labels.
- **Defensive, never-empty data binding**: Drive SVG marks directly from live state/host data and parse flexible formats defensively (e.g., support single timestamps like `"Mon 10:00"` defaulting to a 1-hour slot as well as start–end ranges, and plot ALL active categories distinctly) so loaded data ALWAYS renders rich visible marks and visibly updates on every primary action.
- **Visible, enabled action feedback & live input updates**: Keep actionable primary buttons enabled when valid and show immediate visual confirmation (updated figure + clear status readout). For interactive calculators, editors, or expression inputs, recompute outputs live on `onChange` (and commit on `Enter` in `onKeyDown` alongside any Apply button) while keeping the raw typed draft string intact. Replace native buttons/inputs with `UI.*` controls without restyling them.

## Editing an existing screen & Yogurt 2.0.0 contracts

- Import `import * as UI from "./yogurt/Spread.jsx"`. Keep layout and art intact on follow-up edits; preserve focus, typed draft strings, and unrelated records.
- Boolean preference: `<UI.Switch label={name} checked={enabled} onCheckedChange={setEnabled}/>` (`UI.Checkbox` for explicit acknowledgement).
- Editable number: `<UI.TextField label={name} value={draft} inputMode="numeric" onChange={e=>setDraft(e.target.value)} error={error}/>` — keep typed draft string, derive validation separately.
- **Choices & limits**:
  - One choice driving a result: `UI.Compare` (`defaultValue`, `options`, `draw(item, small)`, optional `settings`).
  - Tools & interactive workspaces: `UI.Spread` (`label`, `title`, `intro`, `tools`, `art`, `revision`, `children`), or `meter={{label, used, capacity, unit, balance: true}}` for limits (`used: null` when invalid).
  - Illustrated guides: `UI.Folio` + `UI.Plate`. Free-form documents: `UI.Page`. Standalone local images: `start-web.mjs --inline-image src/art.png`.

## Host actions, state & trust

- **Read paths NEVER write — zero `mode: "write"` calls in `useEffect`**: Initial load, navigation, refresh, and `useEffect` hooks may call `mode: "read"` host tools **ONLY**. **NEVER** invoke `mode: "write"` tools (hold, stage, create, confirm, submit, send, commit, apply, book, pay) inside `useEffect`, on initial mount, or via an `autoWorkflowRef` — execute every write/staging/final-commit tool **only** inside an explicit user click handler, guarded by a single-flight lock (`inFlightRef`), using fresh read/evidence tokens, and never resending after a completed or uncertain final commit. When host `mode: "read"` validation/comparison tools exist, derive default selections from live host data and verify candidates via read-only validation (switching to a valid candidate if the first fails) so primary staging/confirmation buttons start enabled on a valid option. Read authoritative host status directly even without browser storage; never gate host lookup on a local flag; separate lookup from submit.
- **Flat versioned host records**: Use `UI.Review` (`draw(values, state)`, `read`, `submit`, `states`, `stateLabels`, `changedLabel`; omit `submit`/`label` on viewers).
- **Nested records / prepared operations**: Use `ReviewedRecord` or `ReviewedAction` from `./yogurt/ReviewedAction.jsx` (`request`, `read`, `refreshLabel`, optional `submit`, `labels`, `validate`, `rejectionReceipt` for verified retries). Never resend on unknown/settled outcomes.
- **Editable proposals without initial lookup**: Use `<UI.Decision revision={stableId} values={fields} labels={names} onChange={setFields} action={verb} blocked={reason} onConfirm={submit} onCheck={lookup}/>` — confirm exact fields once, return `{success:true, receipt:string}` or `{success:false, error:string}`, check uncertain outcomes without resending. Details: [finishing a screen](../../references/finishing-a-screen.md#editable-decisions).

Confirm `npm run build && node "<skill-dir>/bin/inspect-ui.mjs" .` passes cleanly and report what changed concisely.
