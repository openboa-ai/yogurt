# Yogurt plugin

Choose an immutable Git revision of this repository for the Codex marketplace. Install the Yogurt plugin from that revision. The repository's marketplace lives under `.agents/plugins`. Retain that revision and the SDK pin as a working pair before upgrading. The [compatibility list](compatibility.json) records the SDK versions and pattern catalog formats exercised with this plugin.

```sh
codex plugin marketplace add openboa-ai/yogurt --ref "<reviewed-plugin-commit>"
codex plugin add yogurt@openboa-yogurt
```

Use a commit that contains the marketplace and plugin. For a local candidate, point the marketplace at the candidate checkout.

Give the skill the root of the consuming project with its locked npm install and `yogurt.config.json`. The resolver checks both npm locks and Node’s actual import resolution. Use `web` for the React SDK in a browser or desktop WebView. Verify the packaged WebView separately.

Version 0.4.0 rebuilds the plugin from first principles around [Yogurt 3.0 Philosophy](references/philosophy.md) and [Brand & Identity](references/brand.md) across **UI, Client, Brand, and UX**:
- Adds `resolve-sdk.mjs <project-root> web --brand` to resolve `catalog/brand.json`, Dual-Face marks, project marks, palette tokens, `design/content/terms.json`, and optional `PHILOSOPHY.md` (compatible with both `2.0.0` and `3.0.0` SDK pins).
- Expands [Spread](references/examples/Spread.jsx), [Archetypes](references/examples/Archetypes.jsx), and [spread.css](references/examples/spread.css) to unlock the full core, data, brand, and autonomous `agent-kit` surface (`Chart`/OHLC, `Table`/`DataTable`, `RecordFacts`, `Divider`, `Status`, `Progress`, `Accordion`/`Disclosure`, `ProjectMark`, `OpenBoaMark`, `AgentAvatar`, `Receipt`, `DiffViewer`, `ExecutionTimeline`, `AgentMesh`, `ApprovalFolio`, `HonestRealityTray`, `ProvenanceBadge`, `FleetStrip`) plus the task-shaped spatial archetypes (`InstrumentStage`, `Workbench`, `AutonomousMonitor`, `EncoderLegend`).
- Adds [taste-audit.mjs](bin/taste-audit.mjs) to [inspect-ui.mjs](bin/inspect-ui.mjs) to enforce seven mechanical Yogurt 3.0 invariants in headless Chromium: zero colored HTML borders, zero `#FFFFFF`/`#000000` glare surfaces, zero card-in-card nesting, semiotic badge restraint, singular Matte Orange commitment per decision zone, `>= 3:1` SVG data-mark contrast, and desktop card inner-truncation detection.
- Aligns all four skills (`yogurt-ui`, `yogurt-build-react-apps-and-ui`, `yogurt-review`, `yogurt-feedback`) and references with the 5-Phase Design Praxis and removes the legacy `#ffffff` literal contradiction.

Version 0.3.125 expands the [browser visual inspector](bin/inspect-ui.mjs) with 8px mobile SVG legibility checks, SVG stroke-over-text collision detection, 375px odd-orphan 2-column grid detection, 375px segmented-control/text-overlap audits across secondary tabs, parent card-boundary overflow detection, and above-the-fold primary-action verification; refines [Spread](references/examples/spread.css) sticky desktop figures, responsive `UI.Readout` wrapping, and 375px readout layout; and clarifies staging vs final-commit authority boundaries, `ACT` vs authorization/clarification delegation boundaries, plain primary action verbs, noun-only view tabs, non-blocking `UI.Decision` notices, and defensive open-payload binding.

Version 0.3.121 adds a zero-dependency [browser visual and host-safety inspector](bin/inspect-ui.mjs) alongside the modular build workflow (`node "<skill-dir>/bin/inspect-ui.mjs" .`). It renders `dist/` at 1440×900 desktop and 375×812 mobile in headless Chromium, checks SDK mount/tokens, horizontal overflow, 375px clipped containers, SVG text overlaps/clipping, mid-number wraps, and safe interactions, captures screenshots for visual review, and—when `tools.json` is present—audits initial mount to ensure `mode: "write"` host tools never run before an explicit user click.

Version 0.3.113 lets Review draw the current record without a second lookup. Pass draw(values, state) and optional stateLabels keyed by host state. Unavailable and stale records use a neutral illustration. Use changedLabel for the full action name when details change. Map explicit string states and review fields. Omit submit on read-only screens. The host must enforce revision checks and deduplicate writes.

Version 0.3.27 includes a [visual choice group](references/finishing-a-screen.md#visual-choices) built with SDK buttons.

Version 0.3.26 keeps a submitted revision locked through stale status responses. See [retry evidence](references/finishing-a-screen.md#reopen-and-reconcile).

Version 0.3.24 supports status checks without a submit handler. Removing the handler cancels a pending preflight. Restoring it requires a new click.

Version 0.3.23 separates the [capacity figure](references/examples/CapacityFigure.jsx) and [editable proposal](references/examples/Decision.jsx) from the page layout. Existing imports through Spread remain valid. Keep the starter directory together.

Version 0.3.21 keeps input positions stable as the capacity figure crosses its limit or loses a reading. Keep the shared page theme and scope custom styling to the subject.

Version 0.3.20 adds a [capacity figure](references/finishing-a-screen.md#show-a-limit) to Spread and exposes the SDK checkbox, switch, select, slider and meter directly from the editable module.

Version 0.3.19 preserves pending work when a later lookup returns stale or missing data. Set refreshLabel on ReviewedAction to name the lookup. Set the document title on the page root.

Version 0.3.18 separates status refresh from submission and keeps the verified receipt visible through a failed refresh. For a standalone web build without raster support, use [the starter’s image option](bin/start-web.mjs) on a small, trusted PNG, WebP or JPEG inside the project. For example, `node "<plugin>/bin/start-web.mjs" --inline-image src/art.png` writes a new `src/art.png.js` with a default data URL export. The original, existing modules and host configuration stay untouched. Use the host pipeline for larger images.

Version 0.3.17 brings the same SDK type and layout to read-only documents and interactive work. [Choose the root](references/finishing-a-screen.md#choose-the-root) once per app. The starter also includes [ReviewedAction](references/finishing-a-screen.md#reopen-and-reconcile) for checking a prepared operation without resubmitting it.

Version 0.3.16 clarifies which parts of the screen the starter supplies and how to connect a choice to its visible result.

Version 0.3.15 keeps related actions with a changing result. Import the composition as a namespace so a follow-up edit can reuse its SDK controls. See [screen composition](references/finishing-a-screen.md).

Version 0.3.14 starts new screens inside the editable Spread composition. Keep the shared layout and apply product-specific styling to the work. Page remains available for existing host layouts.

Version 0.3.13 brings the SDK's SegmentedControl and a [live readout](references/examples/Spread.jsx) into the web example. Keep the unit separate from a finite value. Zero is a result. Missing values have no unit. [Composition and behavior](references/finishing-a-screen.md#compose-a-live-result).

Version 0.3.12 shares document title ownership between Spread and the freeform [Page](references/examples/Spread.jsx). Use one page root for the active screen. Pass a pageTitle string to set the tab title while mounted. Omit it on Page, or pass null on Spread, when the host manages the title. Set appearance on that root. Keep the host build intact.

Version 0.3.11 clarifies [which records can change](references/finishing-a-screen.md#decide-what-the-person-should-see-and-do). Choose the source of truth and state lifetime before adding controls.

Version 0.3.10 adds a [web starter](bin/start-web.mjs). From a locked 2.0.0 consumer, run `node "<plugin>/bin/start-web.mjs" src` once. Replace src with an existing source directory as needed. It creates a new yogurt subdirectory with the [editable composition](references/examples/Spread.jsx) and [styles](references/examples/spread.css). Existing directories are left untouched. Import Spread for a responsive page or the named Yogurt root for a custom canvas. Both include the SDK stylesheet. Your product owns the files from then on.

Version 0.3.9 includes an [editable decision](references/finishing-a-screen.md#editable-decisions) in the same web composition as Spread. Corrections stay local until reviewed and confirmed.

Version 0.3.8 adds an editable [reviewed action](references/finishing-a-screen.md#reopen-and-reconcile) for hosts with status lookup. Opening a result only reads the existing operation.

Version 0.3.7 uses the [editable page](references/examples/Spread.jsx) for web work on 2.0. Copy [its styles](references/examples/spread.css) alongside it. A string title sets the document title in React 19. Pass `pageTitle={null}` when the host owns metadata. Keep the displayed review tied to one preparation as described in [Confirm the same work](references/finishing-a-screen.md#confirm-the-same-work).

Version 0.3.1 keeps the build skill name and places visual composition and revision safety in its main path. Use the linked references for task-specific detail. A subsequent change should preserve the user’s position, earlier actions and the host’s effect boundaries.

Version 0.3.0 renames `yogurt-build` to `yogurt-build-react-apps-and-ui`. Update explicit invocations and generated project guidance when upgrading. The entry name identifies React work in clients that display only skill names and locations. Automatic routing depends on the client and model.

Use `yogurt-ui` for a design decision, `yogurt-build-react-apps-and-ui` for implementation, `yogurt-review` for observed results and `yogurt-feedback` for triage or filing. Codex displays them under the `yogurt:` plugin namespace. Each entry resolves the project's own kit. Keep separately pinned consumers in separate project roots.

For an installed-resource diagnostic, run `node <plugin-root>/bin/resolve-sdk.mjs <project-root> web --inspect`. It reports the validated version and revision, available guidance paths, missing paths and compatibility status. Runtime behavior needs evidence from the rendered application.

Give `yogurt-build-react-apps-and-ui` a request in the user's terms, such as “Find a record and return from its detail with the same search.” The skill resolves the pin and opens its design entry, where the task map leads to the appropriate pattern or recipe. Once you know the IDs, look them up together from the consumer root.

```sh
node "<plugin-root>/bin/resolve-sdk.mjs" . web --lookup pattern.review-decision pattern.track-request
node "<plugin-root>/bin/resolve-sdk.mjs" . web --lookup agent-workspace metric-card
```

Lookup reads the installed pin and leaves the project unchanged. Choose IDs available in that pin.

- `patterns` describe the host inputs and acceptance states.
- `blocks` identify editable recipes, their registry files and required controls. Install a missing recipe separately with the pinned CLI. Preserve existing edits.
- `components` list each required public import once. A null declaration body points to the type file to open for props.
- A block or control’s `motion` gives its role and treatment from the installed `catalog/motion.json`. A null value means that pin supplied no rule for the ID.

For autonomous work, start with the installed `DESIGN.md` and `docs/workspace-patterns.md`. Open on the work and let people edit the affected object. Selecting an agent reveals their contributions. Exclude chat, message composers and thread destinations, even from secondary panes. Resolve `execution-timeline` for attributed `WorkEvent` rows. Add `agent-mesh` when relationships explain the work. Find editable blocks such as `work-direction`, `agent-workspace` and `project-workspace` with `yogurt list`.

Run the resolver with `--agent-guide` in place of `--lookup` to print the pinned instruction index. Add that section to the project's own `AGENTS.md` to make rules, patterns and common bindings available during ordinary UI work. Run it again after changing the SDK pin. The command prints the section for review and does not edit repository files.

The instruction index includes autonomous work guidance when the installed catalog offers the `work-direction` block. It resolves component imports against the same project. Use the handoff procedure in `docs/using-yogurt.md` when present. With an earlier pin, follow the installed task map, check the public imports and test the existing host edits after upgrading. A version label alone cannot distinguish two SDK commits.

## Issue routing

The product may set the `product` and `sdk` keys under `issueRouting` in `yogurt.config.json`. Each value is an `owner/repository` on GitHub.com. An unbound workflow provides a draft.

To delegate filing, the operator of the reporting host creates `~/.config/openboa/yogurt/issue-delegations.json` in a directory private to their OS account. The file is private to the same account. Set up one authoritative reporting host per route. Each entry in the `delegations` array supplies the absolute canonical `project` root, `repository` name, numeric `repositoryId`, GitHub `actor` login and `operation` equal to `create_issue`. Keep this policy and its ledger outside consumer checkouts. Use an account whose credentials and host policy are protected by the host. The broker uses the authenticated GitHub CLI and verifies the actor and repository before writing.

The project config selects a route. The host policy grants authority. Use the same host ledger for workers that can create issues for that route. A lost result remains pending until the original issue can be reconciled. The reporting return value provides the draft, a confirmed issue link, or the pending status. [Issue inputs](skills/yogurt-feedback/references/issue-report.md)
