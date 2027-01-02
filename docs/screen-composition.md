# Desktop screen composition

Use this guide to choose a Yogurt composition before styling a screen. Use the [component selection index](component-composition.md) for individual controls and the installed catalog for exact imports, properties and renderer support.

## Start from the task

Write one sentence specifying the person, the object and the action or information they came for. Follow [Yogurt 3.0 Design Praxis](../PHILOSOPHY.md#6-design-praxis-5-phase-workflow--from-philosophy-to-interface): study the real domain act first, separate *Silent Chrome*, *Deterministic Reality*, and *Living Autonomous Agency*, then pick **one task-shaped spatial archetype** instead of cramming unrelated domains into a generic form or symmetric 4-card dashboard.

### Task-shaped spatial archetypes

| Archetype | When to choose it | Desktop topology (`1440×900`) | Operational frequency strata |
| --- | --- | --- | --- |
| **`Spread`** | One focused calculator, configurator, comparison tool or single decision | Asymmetric leading control & readout column (`1fr`) + trailing sticky domain visual or meter (`1.22fr`) | Tier 1 focal controls + readout above the fold; Tier 3 optional settings behind `Accordion` |
| **`InstrumentStage`** | Multi-variable simulation, trading/OHLC desk, schedule, route or coupled parameter visual | Calibrated vector or `Chart` (`presentation="ohlc"` / area / line) stage (`1.5fr`) + **color-bound parameter rail (`--yg-chart-1..4`)** (`1fr`) + compact telemetry strip | Every active parameter binds 1:1 to its visual mark color; live recalculation on input, zero page swap |
| **`Workbench`** | Searching, comparing and editing records across a collection | Aligned 2D ledger (`DataTable` or `List`) with compact filter bar (`1.6fr`) + single adaptive inspector (`RecordFacts` + direct edit) (`1fr`) | One aligned reading edge; no card-in-card nesting; secondary diagnostics in collapsed disclosure |
| **`Review` / `ApprovalFolio`** | Revisioned evidence inspection, diff review, consequential commitment and receipt tracking | Visual subject + before/after `DiffViewer` (`1.15fr`) + immutable `RecordFacts` + **single Matte Orange (`#E27D31`) commit** + `Receipt` (`1fr`) | Read, stage and irreversible commit separated visually and structurally; zero auto-write on mount |
| **`AutonomousMonitor`** | Parallel autonomous agents where routine health stays quiet and only exceptions escalate | Ambient periphery (`FleetStrip` / `AgentMesh`) + focal foreground exception with direct object edit (`WorkDirection`) + full-width attributed `ExecutionTimeline` | Zero chat threads, composers or recipient pickers; independent work continues while one decision waits |

| Task | Start with | Add only when the task needs it |
| --- | --- | --- |
| Read an introduction, guide or settings section | One reading column with PageHeader, section headings and Stack. | Add in-page links when the document has distinct sections people revisit. |
| Find a component, record or artifact | `Workbench` (`SidebarLayout` or filterable `DataTable`/`List`) and one selected detail inspector. | Add search for a long directory. Use a resizable pane only when people need to compare two substantial surfaces simultaneously. |
| Monitor or compare multi-variable data | `InstrumentStage` (`Chart` / bespoke vector figure + `--yg-chart-1..4` bound controls) or `Workbench` (`DataTable`). | Add metrics when they answer a named question. Put large sets of commands behind an `ActionMenu`. |
| Find work that needs attention | `AutonomousMonitor`: show the current scope and a quiet summary. Bring a blocked task or pending decision forward with its reason. | Open evidence or a specific decision on demand. [Monitor work](#monitor-work-and-resolve-an-exception) |
| Change the direction of ongoing work | Open the affected object with its owner, evidence and editable value. | Show proposed changes and exclusions as the product identifies them. [Autonomous workspace](#autonomous-workspace) |
| Review and commit a consequential action | `Review` / `ApprovalFolio`: keep the exact object, revision and consequence together with explicit cancellation and observed receipt feedback. | Use an existing decision or receipt recipe when it fits. Add a sheet when the person needs additional context before acting. |

### Operational-frequency stratification and single-layer containment

- **Tier 1 (Focal & Frequent):** 2–4 direct controls shaping the task (`SegmentedControl`, `Slider`, `Switch`, editable `TextField`) plus at most one primary Matte Orange commitment action, framed above the fold beside the subject.
- **Tier 2 (Contextual & Reference):** Live readouts (`MetricCard`), aligned 2D ledgers (`DataTable`), immutable `RecordFacts`, and verified `Status` / `Receipt` beside the subject on the same reading edge.
- **Tier 3 (Secondary Disclosure Flap):** Advanced tuning, raw logs, rejected alternatives, or verbose diagnostics fold into `Accordion` / `Sheet` — never hide active editable inputs, user notes, or pending confirmations behind a collapsed flap or inactive tab.
- **Single-layer containment:** Never nest a `Card` inside a `Card`. Group first by whitespace (`4px` grid), second by `1px` achromatic `Divider` rules, and third by a single Z-depth tonal step (`--yg-canvas` ↔ `--yg-surface-list` ↔ `--yg-raised`).
- **Color-bound parameter encoding:** Whenever an instrument renders 2–4 semantic series or parameters, bind each control's indicator 1:1 to its visual mark through `--yg-chart-1..4` at `>= 3.0:1` non-text contrast against its card surface. Keep surrounding chrome silent cool-neutral.

## Shell, navigation and panes

A desktop shell can have three regions. The leading rail changes the current destination. The main pane carries the task. A trailing inspector describes the current selection. Each product owns its window chrome, destination hierarchy, route state and data.

- **Global destinations.** Use `SidebarLayout` or `Navbar` (`variant="sections"`) for addressable destinations. A small site index can use a flat row. Keep the product mark linked to home, the selected destination visible and global controls in a separate trailing slot. Use Navbar for a nested screen's back action. Use Menubar for desktop commands such as File or Edit. See [navigation selection](component-composition.md#navigation-and-window-layout).
- **Local navigation.** Use Tabs for distinct panels of the same object and SegmentedControl for one mode of the same surface. Use Breadcrumb when ancestors are meaningful routes. Preserve the selection on reload when it represents an addressable destination, and on return from a temporary layer when it represents local state.
- **Pane behavior.** Keep an independent scroll region only where a user benefits from keeping another pane visible. Keep headers and controls associated with their own scroll region. A resizable split needs meaningful minimum widths and keyboard operation. As width falls, reveal the inspector on demand, then move the directory into a drawer or preceding route when the task pane needs the space. Preserve selection, draft, scroll and focus where they belong.
- **One reading edge per pane.** Align the label or title, detail, controls and content to the pane's content edge. Align icons and text by their appropriate centerline or baseline. Give repeated rows stable leading, content and trailing slots. Indent child destinations under their parent.

## Type, spacing and surfaces

Use Rethink Sans and one page title per active screen. Apply display to the page name, heading to sections, body to reading text, action to controls and help or meta to supporting information. A featured brand intro may enlarge the title and include a project mark. Use tabular figures for numeric comparisons. Allow text to wrap before shrinking its assigned role.

Start with `Stack`, `Inline` or `Grid` and omit `gap`. Let one surface own the inset. Inside a card, align the title, fields and result to the same edge. Place an error directly below its field. Leave the largest break for the next task.

| Relationship | Shared role | Value |
| --- | --- | --- |
| Title and supporting copy | `gap-tight` | 2 px |
| Control and its label or error, when the control has no built-in clearance | `gap-control` | 4 px |
| Peers in `Inline` or `Stack` | `gap-peer` | 6 px |
| Panels in `Grid` | `gap-panel` | 8 px |
| Peer sections | `gap-section` | 12 px |
| Ordinary card content | `inset-regular` | 8 px |

Use `Stack` for a vertical sequence. Use `Inline` or `ButtonGroup` for related actions, with wrapping at the available width. Use `FormRow` for a flexible field beside a fixed action. Use `Grid` for columns that must line up across rows. Let columns shrink with `minmax(0, 1fr)`. Allow long text to wrap before stacking independent groups. Choose a shared relationship before considering an override. Avoid child margins at group edges.

The [UI bindings](../design/tokens/ui.json) supply the defaults. An explicit gap affects only its own layout. Use the layer inset for anchored menus and the sheet inset for dialogs. Keep [control sizes](using-yogurt.md#control-sizes-and-action-shapes) independent of surrounding space. Let rows grow for wrapped labels, validation and focus.

Use a 4 px layout grid with 2 px steps for close relationships. Choose spacing by what belongs together. Give the parent the gap between peers and the surface its own padding. Keep local margins for one-sided offsets. A 6 px gap between buttons must leave exactly 6 px of visible, inactive space. Keep the field label and its control separated by `gap-control`. When space runs out, wrap the group while keeping the same gaps and insets.

| Shape | Radius | Where it belongs |
| --- | --- | --- |
| `radius-small` | 4 px | Tags, badges and menu rows inset by 4 px |
| `radius-control` | 6 px | Actions, fields, tab selections and segment options |
| `radius-panel` | 8 px | Cards, menus, sheets and selection rails |

For a nested selection, subtract its inset from the rail radius. A 2 px inset gives the moving selection a 6 px corner inside its 8 px rail. Keep the same curve at rest, during movement and on hover. Keep flush joins square. Reserve round shapes for identity, tracks and explicitly requested pills.

Check the narrowest supported window with enlarged text. The change, its consequence and the action should be readable together. If they separate, remove duplicate padding before moving the action or hiding content.

### Fit the space the component receives

A narrow inspector can sit in a wide window. Wrap actions and metadata in reading order using the available inline size. Use a named container when the structure must change. Balance short sets of options across rows. Keep a handoff arrow and its label with the receiving agent. Measure the visible selection again after a resize. Keep the selected value, keyboard focus and unsaved input on the same item.

Check the component in a 240 px panel, a 320 px panel at 200% text size and the full product. Inspect the long name, trailing action and recovery message. Only the content that needs two dimensions, such as a table or code sample, may scroll horizontally inside its own region. Keep the page and the surrounding actions in view.

## Actions and overlays

Give each state one persistent cue. Use a check for a committed menu choice and a faint fill for a different candidate. In a group or navigation list, use one surface for the current item. Keep that surface steady under the pointer. Motion should settle into the same cue. Preserve independent keyboard focus, disabled and error states, and high-contrast feedback.

| Situation | Composition rule |
| --- | --- |
| One clear next step | Give at most one action in the active group filled emphasis. Put it beside the content or facts it affects. Use a verb and object when committing a change. |
| Several alternatives | Use ButtonGroup for related actions and attach the group to the owning region. Use soft emphasis for a visible alternative and quiet emphasis for supporting actions. In an English confirm or edit group, put Cancel or Back before the filled commit. Preserve reading and focus order when the group wraps. Use initial safe focus for destructive confirmation. |
| Navigation and field state | A Link changes destination, a Button invokes an action, and a toggle or selector represents a value. An icon-only action needs an accessible name. Offer visible access to functions that also have shortcuts or context-menu entries. |
| Submission in a scrollable flow | Put commit actions after their inputs. Use BottomAction when the person would otherwise lose the action during scrolling. Check keyboard and focus behavior as well as the unobstructed final field. |
| Small anchored choice or contextual action | Use a select or combobox to choose a value, ActionMenu for related commands and Popover for small associated content. Anchor to the trigger. When opening a command palette, focus its search field. Escape clears an active search first. Dismissing the palette returns focus to its trigger. Keep supplemental hover content available through focus and another path where needed. |
| Blocking decision or substantial subtask | Use Dialog for a focused interruption and Sheet for temporary detail that needs more space. Restore focus on dismissal and preserve the parent task. Keep pending and observed results distinct and keep retry attached to its failure. |

## Desktop recipes

| Screen | Composition and state to preserve | Acceptance |
| --- | --- | --- |
| Project workspace | SidebarLayout and grouped project destinations → task pane → optional inspector. Host owns the project, selected task, scope and unread state. | Switch projects, reopen a deep link, and resize or hide the inspector without losing the selected task or shifting its reading edge. |
| Autonomous workspace | Work in progress and latest results → attributed log → selected object and evidence. Keep the actor visible through each step. | Follow two changes in parallel. Inspect one and edit its object while the other progresses. A new event preserves the draft and reading position. |
| Record collection | PageHeader → SearchField or FilterBar → ListRow or DataTable → selected details with RecordFacts. | Search, filter and clear independently. An empty filtered set, denied access and a failed read are distinct. Preserve query and selection across temporary detail. |
| Decision review | Context and observed revision → consequences → safe cancellation and explicit confirmation → Receipt with the observed outcome. | Cancel sends zero commits. A repeated activation creates at most one request. An unknown outcome keeps the original receipt available. |
| Settings | PageHeader and grouped fields. Separate immediate preferences from changes that require Save. | Changing an immediate preference affects only that setting. An invalid draft keeps input and reveals the local error and recovery. |
| Review and inspection | Main work and metadata stay in context. Use a secondary pane or Sheet for artifacts and run steps. Pair summaries with the original detail. | Switch between overview and evidence without losing the selected item. Distinguish loading, unavailable and inspected states. |

## Worked compositions

From the consumer root run `yogurt add <block-id> --target web`. The [block catalog](../catalog/blocks.json) identifies the editable source. The [installation guide](using-yogurt.md#editable-blocks) explains where it lands. Resolve each supporting control from `@openboa/yogurt`.

### Collections and detail

Start with `collection-browser` when the task begins with search. Put the collection title, labeled query and optional filters on one reading edge. Use ListRow for an item to open. Use a disclosure for related detail that stays in the collection. Expand into a separate detail view or inspector when the record needs substantial space. Give the detail a heading and a clear path back.

Keep query, stable selected ID and list position in the host above the detail view. If the installed collection recipe owns its query locally, keep it mounted or move the query into the host before separating the views. Include the stable ID in matching when people search by ID. On a narrow window, change which region is shown while preserving those values. Use the public Web entries for the corresponding fields, rows, headings and results.

Check matching by name and ID, open a record, then return focus to its result. Keep the query visible when a search yields nothing. Explain the result and let the person clear that query. Return focus to the search field when clearing it. An empty collection and a failed read have their own copy and recovery.

### Settings

Start with `project-settings` for a saved preference group. Use one heading for the group, labels beside or above fields according to the control and a shared action group at the end. Bind saved and draft values separately. Use a switch for an immediate binary preference and place a Save action with changes that remain a draft.

Check an invalid draft, a successful save and a failed save that preserves inputs. When wrapping the actions in a narrow window, keep their order and the error close to the affected input.

### Monitor work and resolve an exception

Start with the scope of work. A fleet summary can use FleetStrip. When several items need judgment, use the `attention-inbox` block. Open the affected record with its evidence, time and available actions. Ask for confirmation before a consequential change and keep the receipt tied to that record.

Check three conditions with the same data. Routine work stays visible without demanding attention. An unavailable observation remains distinguishable from a measured zero. A new exception is announced once and can be inspected without losing the original selection. Return to the same scope after dismissal.

### Autonomous workspace

Open on the work a person would want to check. With one agent, show the result and its owner. When relationships explain parallel work, let the network fill its available area. Scale the people and spacing together as the team grows. Keep each person reachable through their avatar, keyboard navigation or search. Omit a permanent second roster. On wide screens, place the selected object beside the network and run one compact log across the full width below both. On narrow screens, keep the decision and the evidence together before the network and log. Selecting an agent shows their contribution. Selecting an event opens its evidence. Omit chat, threads and composers throughout the workspace.

Use [work-direction](../registry/work-direction.json) on an editable object. For example, when a person moves a deadline, keep the new date beside the affected item. Show any dependent dates the host proposes to move and which dates it will leave alone. If the original revision changes, preserve the draft for review. Only an action that requires human judgment should pause.

At a narrow width, open the object in the available pane and restore focus to its source on return. Check this path as events arrive and with motion reduced. [Workspace patterns](workspace-patterns.md) cover the host inputs and recovery checks.

### Studio screen review

Use the Studio example at `/examples` in the matching Yogurt guide as a repeatable walkthrough. Review the same sample on a wide light canvas and a narrow dark canvas, then repeat the decision path with reduced motion. Check the first frame, a change in progress, the settled result and the return trip. The sample replays local observations. A product supplies its own people, work, permissions and outcomes.

| Surface | What to verify |
| --- | --- |
| Overview and log | Follow one pulse to its recipient while unrelated transfers continue. Search for an individual outside the main group. Opening a log entry keeps that observation fixed as the replay advances. |
| Work and tasks | Follow the same person, source and decision across views. Pause a review or approve the brief and check both the network and task status. Return to a different person's unsaved draft through history. |
| Workflows and schedule | Reorder a step and inspect the output before approval. Edit a start time and check the next run, day marker and search result. Switching off the last start leaves a visible inactive mark. |
| Files and customers | Filter the records, inspect the owner and selected item together and check the result of removing the selection. Reconcile the visible count with the list. |
| Usage | Change the scope and period. Check the unit, date, breakdown and aggregate against the same sample. |
| Extensions and providers | Inspect the scope a connection would have before enabling it. Keep local previews distinguishable from external access. |
| Settings and help | Preview an appearance, discard it, then save a different choice. Every category remains reachable on a phone. A feedback preview states where the text stays. |

On each screen, verify that the object and its next action remain adjacent when columns collapse. Give changed text an optical transition and changed areas a bounded Bayer transition where movement helps locate the change. A live pulse requires an active relationship. Confirm the same meaning without motion. In the Yogurt repository, exercise `checks/web-studio-workspace.cjs` and `checks/web-template-gallery.cjs` against the built guide. In a consuming project, repeat the equivalent actions using the host’s own records.

## Spatial placement grammar and visual critique

Apply these seven placement criteria to every Yogurt 3.0 (*Flat Matte Atelier*) screen and recipe:

1. **Inline status proximity**: Place status indicators (`Owner`, `Scheduled`, `Unread`, `Needs attention`, `Waiting`) inline directly beside the title or identity they qualify — never stranded on the far trailing edge where they compete with controls. Suppress repetitive routine pills ("Ready", "Active", "Normal"); symbolize differences and exceptions only.
2. **Trailing action isolation**: Reserve the trailing edge strictly for interactive controls (`Select`, `ActionMenu` `...` overflow triggers, `Button`) or comparable tabular timestamps/values — never mix passive status badges with trailing controls.
3. **Control baseline and height parity** — Choose a [shared size](using-yogurt.md#control-sizes-and-action-shapes) for inputs, selects and submit buttons in the same task row. Align their lower edges and verify their actual hit areas with the intended input method.
4. **Intrinsic action sizing and singular focal commitment**: Keep actions inside vertical `Stack` containers and card footers at intrinsic width rather than stretching to 100%, with right-aligned `[Discard (quiet)] [Primary (filled brand)]` confirmation groups and at most one Matte Orange (`--yg-brand`) commitment per decision zone.
5. **Single-layer unibody containment**: Center focused tasks (`ProjectAccess`, `ProjectSettings`, `AgentProfile`, `DecisionReview`, `OperationsLibrary`, `AttentionInbox`, `CollectionBrowser`, `RunInspector`) inside flat framed `Card` surfaces (`--yg-raised` + `--yg-border-subtle`, zero static drop shadow, zero colored borders, zero card-in-card nesting) at readable container measure (`--yg-container-medium`), while full-width multi-pane workspaces (`AgentWorkspace`, `ProjectWorkspace`) span the viewport with 1 px achromatic dividers.
6. **Single reading edge and focus continuity**: Align headings, labels, rows, and primary content to one leading edge per pane; preserve crisp achromatic `:focus-visible` outlines (`--yg-focus-ring`), sibling focus stops (no nested interactive buttons), zero initial mount fly-in on `Tabs`/`SegmentedControl`, and clean focus restoration on overlay dismissal.
7. **Medium ownership (HTML owns words, SVG/Canvas owns geometry)**: Render titles, subtitles, legends, status pills, and prose in HTML/CSS; restrict `<svg>` and `<canvas>` to calibrated domain geometry, axes, paths, OHLC candles, and complete short measurement tokens (`<= 12` chars, never sliced mid-word, `>= 3.0:1` mark contrast, opaque surface backdrop behind text so strokes never cross labels).

### Visual critique checks

Start with the [UI quality criteria](design-system-rules.md#ui-quality-criteria). Test what a person can follow through the change, then check the rendered surfaces below.

Before shipping a screen or recipe, inspect live Light and Dark renders (at `1440px` desktop and `390px` narrow widths). Include one appearance change while work is visible.

- Zero horizontal overflow or right-edge clipping (including wide data tables and token strips); verify wide `DataTable` columns scroll cleanly instead of crushing at `390px`.
- Zero CSS gradients, zero colored borders, and zero static card drop shadows; tight shadows reserved for floating transient layers (`Popover`, `ActionMenu`, `Select` popup, `Dialog`, `Sheet`, `Toast`).
- Inspect the boundaries of controls and overlays against adjacent surfaces. Compare the disabled background, foreground and border with the [resolved state roles](../design/tokens/ui.json) for that appearance and material.
- Check [attention and state](design-system-rules.md#interface-geometry) in context. Add one missing observation to a list of routine results. Inspect the list without hue, then restore it. Verify that the primary commitment and the exception are distinguishable and each points to the right object.
- Consumer structural hygiene: `SidebarHeader` titles stay single-line (`white-space: nowrap`), fixed `ToastViewport` containers declare an explicit `inline-size` (never collapsing to narrow columns), sticky headers do not overlap scrolled content, `ActivityIsland` labels stay untruncated, `<List divided>` accepts list items (wrap an article such as `WorkEvent` or a button such as `AgentRow` in `<li>`), inline `.yg-decision-card` confirmations avoid double-nested `.yg-facts` wells, and app CSS binds bare verified tokens from `design/styles/ui-tokens.css` with zero literal hex/rgb fallbacks.
- Exercise Select and Popover by keyboard and pointer in Chromium and in WebKit where available. Record the renderer and condition for each result.

## Put the guidance to work

1. Resolve the task and renderer against the pinned SDK. Start with a matching editable block when its states and host inputs fit. Compose supported parts otherwise.
2. Keep route data, object fields, availability, commands and copy in the host. Use the component's public slots and props to preserve focus, motion, feedback and accessibility.
3. Extend a shared part when the missing slot or behavior belongs to its recurring purpose. Keep a one-off product layout local. When the same task repeats across products, promote its proven composition to an editable recipe and add a catalog entry.
4. Apply a new token only where an existing role cannot express the same relationship across consuming parts. Capture the mismatch on two related screens before introducing another role.

Vite, Next.js and desktop WebView use the same React API and `@layer`-ordered Yogurt stylesheet. An installed entry proves availability of code. Verify appearance and interaction in Chromium and WebKit before calling a composition complete.

## Document and review a composition

Start each guide with the task and a complete diagram or example showing required and optional regions. Follow with selection rules, variants and their triggers, allowed slots and host inputs, then states and recovery. End with keyboard and focus behavior, long text, narrow widths, dark appearance, reduced motion and support by renderer. For an atomic control, keep only the sections that affect how it is used.

Compare two peer screens at normal desktop size and a narrow desktop window. Verify the reading edge, role assignments, focus order and return, action emphasis, loading and empty or error states, and the stability of adjacent content during transitions. Use actual labels and realistic data. Record the component IDs, renderer and states exercised. A static capture can show hierarchy and geometry. Keyboard, focus, changes and recovery need an interaction check.

## Apply this to the Yogurt guide

- **Shared header.** Use a persistent shell with a home link, addressable section destinations and the theme action in its own slot. The same destination order carries into a compact menu.
- **Brand home.** Identify Yogurt as OpenBoa’s design system, then show the title, slogan and plain-language description. Use the project mark in the shared header and give the cover illustration room of its own. Continue into the OpenBoa story.
- **Foundations and design sources.** Share one content width and title rhythm, then use in-page navigation, readable sections and named asset links.
- **Component catalog and detail.** Use a searchable grouped directory, PageHeader, one live preview, and guidance in purpose → anatomy → variants → states → platform order. Show supported motion where the control is used.
- **Project use.** Organize installation and verified recipes by renderer. Route old standalone demo addresses to the relevant supported guidance.
