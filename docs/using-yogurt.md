# Use Yogurt in a product

Find the control by what the person wants to do. Its stable catalog ID identifies the supported public entry for the project's SDK pin and target. The product supplies data, navigation and effects. [Design a screen](../DESIGN.md) · [Component catalog](../catalog/components.json) · [Component gallery](https://yogurt.openboa.ai/components)

## First screen

1. Obtain the [reviewed SDK archive](#install-the-sdk) and follow the setup for [Vite or Next.js](#web). Commit the project configuration and the dependency lock.
2. If an agent will build the screen, [set up the Yogurt plugin](#set-up-an-agent) in the consuming project.
3. Give the agent a task, target and intended result. For example, “Build a desktop screen to find records by name or ID, open a detail, and return with the same search and selection. Make an unmatched search recoverable.”
4. Choose a [task pattern](../DESIGN.md#find-the-task) and a [worked composition](screen-composition.md#worked-compositions). Resolve the public SDK entries for the pinned target and connect the app’s actual data and actions.
5. Run the [consumer checks](#check-a-consuming-project). Open the app, complete the task, exercise its recovery case and check where focus returns.

### Find a component by task

In the [component guide](https://yogurt.openboa.ai/components) search by name or task. Open **Use in a project** for the public import and the stylesheet. Load the stylesheet once, mount inside `Yogurt`, then try the action under **Check in your product** with your own data.

| The person needs to… | Start with | Check the outcome |
| --- | --- | --- |
| See who received work | `AgentMesh` | Only an observed handoff connects the actors. |
| See which step stopped | `ExecutionTimeline` | A failed step leaves the earlier results intact. |
| Decide whether to proceed | `ApprovalFolio` | Let go before confirmation and verify nothing was submitted. |
| Recover after a lost connection | `Receipt` | Look up the original request before retrying. Keep the outcome uncertain until confirmed. |

## Document Yogurt in your project README

Every app that adopts Yogurt must have a `UI development with Yogurt` section in its root `README.md`. Include the supported targets, the exact SDK and plugin pins, where the SDK comes from, and the commands a teammate runs from a fresh checkout. Link to the app's `yogurt.config.json` and include the command for checking its installed SDK. Update the README with changes to either pin or the installation path.

Copy the example below and replace the placeholders with the app's actual pins and paths. Adapt the SDK commands to the app's package manager and keep the steps for each supported target.

````markdown
## UI development with Yogurt

This app uses Yogurt's shared components, tokens and composition rules. Its [Yogurt configuration][config] declares the UI surfaces.

[config]: ./yogurt.config.json

### Install the UI SDK

For Web, the dependency lock pins `@openboa/yogurt` to `<reviewed-release-tarball-or-local-archive>`.

```sh
npm ci
npx --no-install yogurt check
```

### Install the Codex skills

```sh
codex plugin marketplace add openboa-ai/yogurt --ref "<reviewed-plugin-commit>"
codex plugin add yogurt@openboa-yogurt
```

Ask `yogurt-build` to implement a screen by stating what someone needs to do and which app surface it belongs to.
````

For a Web SDK backed by a local archive, include how to obtain that exact archive before running the app's dependency install.

## Install the SDK

Pin a tagged GitHub Release tarball (built and published by `.github/workflows/release.yml` on `v*` tags on `main`). Public releases install directly in both `npm` and `pnpm` with no registry auth token and ship only the built SDK package (~550 kB instead of a full Git repository archive). In `npm` projects, `package-lock.json` locks the tarball to an exact SRI `integrity` digest verified by `resolve-sdk.mjs . web --inspect`; in `pnpm` projects, `pnpm-lock.yaml` locks the tarball integrity digest (see [Verify the handoff to another project](#verify-the-handoff-to-another-project) for non-npm lockfile verification).

```sh
# npm
npm install "https://github.com/openboa-ai/yogurt/releases/download/v<version>/openboa-yogurt-<version>.tgz"
npx yogurt list
npx yogurt add button --target web

# pnpm
pnpm add "https://github.com/openboa-ai/yogurt/releases/download/v<version>/openboa-yogurt-<version>.tgz"
pnpm exec yogurt list
```

### Install an unreleased local candidate

To test an unreleased local branch before tagging, run `npm ci && npm run build && npm pack` at the Yogurt root to produce the archive for the version in `package.json`. In the consuming project, set `YOGURT_ARCHIVE` to that exact file's relative path. In text-only repositories, add `vendor/*.tgz` to `.gitignore` instead of committing the binary archive and document the exact `npm pack` step in the project's `README.md`. The package has React and React DOM 19.2 peers and includes the pinned UI SDK core and React adapter.

```sh
npm install "${YOGURT_ARCHIVE:?Set the path to the reviewed Yogurt archive}"
npx yogurt list
npx yogurt add button --target web
```

For a Web app with its presentation in `src`, add this to `yogurt.config.json`.

```json
{"surfaces":{"app":{"target":"web","root":"src"}}}
```

Read `node_modules/@openboa/yogurt/DESIGN.md` and run `node node_modules/@openboa/yogurt/scripts/describe-pattern.mjs --list` to discover stable pattern IDs in a Node consumer.

## Set up an agent

Use the marketplace revision that was reviewed with the project’s SDK pin. From the consumer root, install the plugin in Codex.

```sh
codex plugin marketplace add openboa-ai/yogurt --ref "<reviewed-plugin-commit>"
codex plugin add yogurt@openboa-yogurt
```

Use a commit that contains the marketplace and plugin. For an unreleased local candidate, use the candidate checkout path in place of the repository name and omit `--ref`. Run the installed plugin’s `bin/resolve-sdk.mjs` from the consumer root, passing `.` and `web`. Its `--inspect` option validates the declared SDK pin and reports missing files. Use the path of the plugin Codex installed, which is separate from the SDK package.

On a compatible install, `--agent-guide` prints a short section you can add to the consumer’s `AGENTS.md`. Regenerate it when the pin changes. A screen request can start directly with `yogurt-build`. Ask for `yogurt-ui` to make a design decision, `yogurt-review` to verify an existing screen, or `yogurt-feedback` to route a reproduced issue.

### Verify the handoff to another project

From an npm project with a locked install, set `YOGURT_PLUGIN` to the installed plugin directory. Verify the pair before copying any project instructions.

```sh
node "$YOGURT_PLUGIN/bin/resolve-sdk.mjs" . web --inspect
node "$YOGURT_PLUGIN/bin/resolve-sdk.mjs" . web --agent-guide
node node_modules/@openboa/yogurt/bin/yogurt.mjs list
```

Record the resolved revision with the plugin pin. Two installations can share a package version and expose different blocks. Check the installed list for `work-direction`. When present, resolve `agent-mesh` and `execution-timeline` with `--lookup` and follow [Show autonomous work](#show-autonomous-work). Editable blocks are copied with `yogurt add`. Preserve local changes when migrating a copy.

Review the printed instructions before adding them to the consuming project's guidance. The resolver checks the project's npm lock and the installed npm lock. For a different package manager verify the resolved package and declarations using that manager and record that the npm resolver has not verified the installation.

Use [Studio screen review](screen-composition.md#studio-screen-review) with the product's own data. Open an old observation after editing the current object. Check the original evidence, return to the right draft, then exercise a stale save. Record a new log entry and a selection change at normal speed. Check that [the incoming words and changed surfaces](motion.md#workspaces-and-activity) actually move, the first tap lands during the transition and reduced motion preserves the outcome. Verify the result in the target renderer and record the revision and unresolved states.

## Web

Load the stylesheet once at the app entry and scope the UI with `Yogurt`. For Vite import it in `src/main.tsx`. For the Next.js App Router import it in `app/layout.tsx` and put providers and interactive views behind a client boundary. In the Pages Router import it in `pages/_app.tsx`. Use individual entry points or the locally installed wrapper under `src/components/ui`. Fonts travel with the package. The host chooses an appearance or follows the OS with `auto`.

```tsx
import "@openboa/yogurt/styles.css"; // or split "@openboa/yogurt/core.css" + "@openboa/yogurt/agent-kit.css"
import { Yogurt } from "@openboa/yogurt/yogurt";
import { Button } from "@openboa/yogurt/button";
import { ActivityIsland, DiffViewer } from "@openboa/yogurt/agent-kit";

export function SaveView({ onSave }: { onSave: () => void }) {
  return (
    <Yogurt appearance="auto" density="default" contrast="standard" marketConvention="western">
      <Button onClick={onSave}>Save view</Button>
    </Yogurt>
  );
}
```

### Multi-target exports

| Entry | Purpose |
| --- | --- |
| `@openboa/yogurt` / `@openboa/yogurt/core.css` | Core components and their stylesheet |
| `@openboa/yogurt/agent-kit` / `@openboa/yogurt/agent-kit.css` | Agent and workbench components and their stylesheet |
| `@openboa/yogurt/styles.css` | Combined Core + Agent-Kit stylesheet |
| `@openboa/yogurt/tokens.css` | Semantic UI CSS custom properties only |
| `@openboa/yogurt/tailwind.css` | Tailwind CSS v4 `@theme inline` bridge |
| `@openboa/yogurt/tokens.dtcg.json` | W3C Design Tokens Community Group JSON export |
| `@openboa/yogurt/native/macos-surfaces.json` / `YogurtSurfaceTokens.h` | macOS WebView chrome-sync surface RGB table & C/ObjC header |

For shadcn CLI, supply the local file `registry/button.json` to `shadcn add` after installing the pinned package. The resulting editable entry imports the same library component. `npx yogurt add` is the dependency-light alternative and refuses to replace edited files. Install and pin a new version through the consuming project’s own review.

Interactive and agent-kit components live in the unified `catalog/components.json`. For example, install an import wrapper with `npx yogurt add task-list --target web`, or import directly from `@openboa/yogurt` / `@openboa/yogurt/agent-kit`. Their registry files are editable import wrappers; the implementation stays in the pinned package.

### Show autonomous work

Follow [Autonomous work](../DESIGN.md#autonomous-work) and choose a [workspace pattern](workspace-patterns.md). Keep agent selection tied to their work. Offer direct edits on the object and exclude chat screens and composers from all routes. For a live overview with actual transfers, mount this example inside `Yogurt` with the combined stylesheet. The host supplies the current nodes, active edges and a newest-first list of immutable observations. Keep the newest slot mounted as the stream advances. Freeze the displayed snapshot while someone reads or focuses an event. Open evidence by event ID.

```tsx
import { type ComponentProps, useRef, useState } from "react";
import { AgentMesh, type AgentPulseProps, WorkEvent } from "@openboa/yogurt/agent-kit";

type LogRow = Required<Pick<ComponentProps<typeof WorkEvent>, "event" | "actor">>;

export function WorkOverview({
  nodes, edges, rows, openAgentWork, openEvidence,
}: Pick<AgentPulseProps, "nodes" | "edges"> & {
  rows: readonly LogRow[];
  openAgentWork: (agentId: string) => void;
  openEvidence: (eventId: string) => void;
}) {
  const [reading, setReading] = useState<readonly LogRow[]>();
  const hovering = useRef(false);
  const hold = () => setReading(current => current ?? rows);
  return (
    <>
      <AgentMesh variant="pulse" nodes={nodes} edges={edges} onOpenNode={openAgentWork} />
      <div role="log" aria-label="Recent work" aria-live="off"
        onPointerEnter={e => {
          if (e.pointerType !== "mouse") return;
          hovering.current = true;
          hold();
        }}
        onPointerLeave={e => {
          if (e.pointerType !== "mouse") return;
          hovering.current = false;
          if (!e.currentTarget.matches(":focus-within")) setReading(undefined);
        }}
        onFocus={hold}
        onBlur={e => {
          if (!e.currentTarget.contains(e.relatedTarget) && !hovering.current)
            setReading(undefined);
        }}
      >
        {(reading ?? rows).map(({ event, actor }, position) => (
          <WorkEvent key={position === 0 ? "latest" : `event:${event.id}`}
            variant="log" event={event} actor={actor} onOpen={openEvidence} />
        ))}
      </div>
    </>
  );
}
```

Use the same name and avatar for a node and its event’s `actor`. Set `active` on each edge for the duration of its observed transfer. Keep a lone worker’s result readable without a network. If observations are unavailable, show the missing source and a recovery path in place of the live view.

For individual imports, resolve `agent-mesh` and `execution-timeline` with the installed plugin. Check that your pin exposes the variants before using them. Displaying activity requires no agent bridge.

### Control sizes and action shapes

Start with the default. Choose one height for the entire task row, including the field, its clear action, the selector and the submit button.

| Context | Choice | Target | Visible height | Inline padding |
| --- | --- | --- | --- | --- |
| Form, dialog or main action | Omit `size` for `regular` | 44 px | 28 px | 8 px |
| Table row or repeated toolbar | `size="compact"` | 32 px | 20 px | 8 px |

These are minima for a single line. The visible height sits in the center of the target. Enlarged text and wrapped labels can increase both. Use the [shared spacing roles](screen-composition.md#type-density-and-surfaces) for the surrounding layout. The same `--yg-gap-peer` spaces adjacent fields, actions and rows. A compact control inside a regular layout keeps the parent spacing.

`Button`, `IconButton`, action links, `TextField`, `SearchField`, `InputGroup` and `Combobox` share these two sizes. Set `controlSize` on `Select`. An appearance, density or pointer change keeps the same height. At default text size and contrast, single-line buttons, fields and selection triggers share a 28 px regular or 20 px compact fill and a 6 px corner. Use the same size for every control in the row. The row grows with larger text. Align controls by their centers and keep the full 44 or 32 px target clickable. Let long labels wrap. Use `emphasis` to show priority. Keep the default rounded shape unless the task calls for a pill.

Use `Select` for a short, fixed set and `Combobox` when typing helps narrow it down. Keep the popup aligned to the trigger and let long options wrap. The saved value has one check. Only a different candidate gets a soft background on hover or keyboard navigation. Enter commits it and Escape closes without changing the value.

**Updating an existing screen.** Remove `size="touch"`, `size="comfortable"`, `size="spacious"` and the former `InputGroup` value `size="featured"`. Remove the corresponding `controlSize` or `triggerSize` if present. Use `compact` only when the row calls for it. Leave `density` on cards and workspaces unchanged. Check the narrowest row and its longest label after updating the SDK.

Use a quiet surface for a highlighted option, pressed toggle, selected date or active tab. Keep the label in its normal ink. Reserve high-contrast fills for the primary action.

The default `Tabs` presentation uses a soft rectangular selection with a 6 px corner on an 8 px rail. The existing `presentation="pill"` value selects this same treatment. The underline and dock presentations keep their own navigation behavior.

Use the [selection index](component-composition.md) for the installable ID. The public entry may include several exports. For example, install `accordion` for either Accordion or DisclosureRow. The [motion catalog](../catalog/motion.json) describes behavior under the same ID.

Card density controls the inset. Resolve the [card roles](design-system-rules.md#interface-geometry) for the active density and appearance. Keep the same card shape when its content becomes more compact.

An `AgentAvatar` uses the host’s `ready`, `thinking`, `working`, `waiting`, `blocked` or `done` state. Pass the state to `AgentWorkspace` through `AgentSummary`. Keep a readable status label next to active work and use `animated={false}` for archived portraits. AgentAvatar follows the system motion preference and uses a still version of the current expression when motion is reduced. [Motion and component behavior](motion.md)

## Brand, words and tokens

| Need | Canonical source | Consumer entry |
| --- | --- | --- |
| Company signature, project marks, agent identity, English tone | [Brand rules](../catalog/brand.json) and the [identity guide](../DESIGN.md#carry-the-identity-into-a-screen) | `@openboa/yogurt/brand` |
| Approved product language and repository descriptions | [Terms](../design/content/terms.json) | `@openboa/yogurt/terms`, React `words` |
| Numbered colors, one type family, size and spacing primitives | [Brand tokens](../design/tokens/brand.json) | `@openboa/yogurt/palette` |
| Paired light/dark surface and action roles, dimensions and motion | [UI bindings](../design/tokens/ui.json) | `@openboa/yogurt/tokens`, generated CSS |
| Names, purpose and recipes | [Component inventory](../catalog/components.json) and [task patterns](../catalog/patterns.json) | Single-component import or local source installation |

Set `appearance` once at the root. Use `var(--yg-canvas)` for pages, workspaces and drawing backgrounds. The host resolves `auto` to light or dark. For an opaque drawing, set the canvas element's CSS background to that role and read its computed `backgroundColor` before painting. Repaint on an appearance change.

When upgrading, remove the `material` prop, its type import, selectors and any saved preference for it. The numbered `neutral` scale still supplies component ink and depth. The native surface export now exposes `roles.canvas.light` and `roles.canvas.dark`. Header constants use the role and appearance directly, for example `YOGURT_CANVAS_DARK_R`.

 Shared dimensions are generated from the UI bindings; use the component's documented roles rather than local copies of measurements. A new role needs a real use and a legible light/dark pair. Add it here and regenerate both targets. [Shared token rules](design-system-rules.md#one-source-for-ui)

Web controls share the `@ui-sdk/react` behavior runtime and Yogurt presentation. Use [catalog entries](../catalog/components.json) to resolve their public imports. An application that explicitly connects an agent must resolve its bridge and these controls to the same installed UI SDK core. Yogurt does not start a bridge or grant actions by rendering a component. The host owns access and effects. The built package retains third-party notices.

Web ActionMenu uses shared inline popup and button behaviors with a Yogurt keyboard adapter. Web Tooltip uses shared inline popup state with a Yogurt activation adapter. InputOTP uses the SDK’s OTP input with a secret mark and Yogurt’s slot appearance.

### Connect an agent to web controls

Create a bridge only in the browser, when the host has decided who can receive its results. The action policy is required. This example refuses every action until the host supplies its own policy.

```tsx
import { createYogurtAgent } from "@openboa/yogurt/agent";

const agent = createYogurtAgent({ allow: () => false });
const controls = agent.snapshot();
```

The action policy controls requested changes; it does not filter snapshots or queries. The host must choose what information is exposed and handle any confirmation marks. An action's result does not authorize or confirm a product operation. A successful request (`ok: true`) can contain a refused step (`result: false`); inspect each returned step and the observed host state, including partial results, before reporting an outcome. Importing the entry does not create a bridge or register browser tools.

## Check a consuming project

Follow the [design system rules](design-system-rules.md) for mandatory reuse, project composition and promotion of shared patterns.

Commit a `yogurt.config.json` in the project and run `yogurt check` in its CI. A mixed host can declare `{"surfaces":{"site":{"target":"web","root":"apps/site/src"},"app":{"target":"web","root":"apps/app/src"}}}`. To check an exact release, set the optional `version` field to the reviewed SDK version in the project lockfile. The command reads only declared presentation directories, checks for the corresponding adapter, known imports and numbered colors, and reports direct vendor imports, literal color declarations and other typefaces with a source location. It leaves the source untouched. Open the actual target to review copy, hierarchy and density at normal and narrow sizes. Operate the primary action and one recovery path by keyboard and pointer where supported. Record the observed result, including focus return and motion that affects the task.


## Editable blocks

A block is an optional preset for a recurring composition. Install or adapt one when it fits, or assemble a project view from the same tokens and components. The resulting source lives in the consuming project. Its types and component imports come from the installed Yogurt pin.

| Block | Inputs and outcomes |
| --- | --- |
| [Agent workspace](../registry/agent-workspace.json) | Supply an overview and open a selected agent’s work with `renderWork`. Return by clearing the selected ID. |
| [Project workspace](../registry/project-workspace.json) | Use `renderWork` for the project’s current work. Keep source selection and draft edits scoped to that project. |
| [Project settings](../registry/project-settings.json) | Bind saved and draft preferences. Saving sends the edited value. Discard restores the saved value. Pending and error come from the project. |
| [Collection browser](../registry/collection-browser.json) | Supply records with stable IDs. Search and include archived locally. Opening a result returns its original ID. |
| [Decision review](../registry/decision-review.json) | Supply facts, source time, revision and availability. Cancellation has no effect. Confirmation returns the reviewed ID and revision. |
| [Work direction](../registry/work-direction.json) | Bind the selected object, field, revision and draft. Show the host’s proposed scope and exclusions. Recheck the revision before saving. |

```sh
npx yogurt add agent-workspace --target web
```

When migrating an older copy, replace `conversation-panel` with `work-direction`. Give each edit an object ID, a revision and a host save callback. Change `renderConversation` to `renderWork` in the agent workspace and remove chat props from the project workspace. Keep historical records in the host and link relevant evidence to the work. Existing copied files remain in the consuming project until its owner migrates them.

Web writes the editable component under `src/components/blocks`. The matching shadcn registry item is `registry/agent-workspace.json`. The host binds persistence, filtering, permission checks, edits and receipt lookup. Reinstalling the same entry preserves your edits.

See the [editable recipes](component-composition.md#editable-screen-recipes) for other tasks and [workspace patterns](workspace-patterns.md) for their host responsibilities. Install the Web entry for the current SDK. The consumer connects its authorized data, preview media and service actions.

[Compose a project sidebar](sidebar.md) from shared navigation parts.

## Controls with platform-specific presentation

Select uses a real form field. Chrome 157 and macOS WKWebView 27 render its anchored option list with Yogurt’s colors, type and dimensions. Engines without customizable select support use their system picker. Multiple and list-style selects keep platform listbox semantics.

Web Calendar accepts local `YYYY-MM-DD` values, including optional minimum and maximum.

Use [InputOTP](component-composition.md#input-and-settings) for one short verification code. The host owns verification and recovery.

[Verification](engineering/controls/component-library/verification.md)


## Living culture avatars

Pass a deterministic host seed (or explicit `form` and `pigment`) to `AgentAvatar` (`LivingCultureAvatar`). Every worker resolves cleanly onto the unnamed 12×8 matrix (12 sculptural organic forms × 8 matte mineral pigments = 96 identities) with 120fps soft-body physics, permanent solid silhouettes, and optical peripheral props across six causal states. Use `getAgentFamily()` from the same entry point to inspect all 96 combinations.

```tsx
import { AgentAvatar } from "@openboa/yogurt/agent-avatar";

<AgentAvatar agent="pear-ochre" state="thinking" size={48} trackCursor />
```

[Living culture gallery](https://yogurt.openboa.ai/agents) · [Motion](motion.md#living-culture-soft-body-physics--optical-peripheral-props-128-matrix)
