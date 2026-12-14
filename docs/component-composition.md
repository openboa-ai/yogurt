# Component selection index

Start with the person's task in [screen composition](screen-composition.md). Use the comparisons below when two parts seem to fit. Check the [component catalog](../catalog/components.json) for each ID, tier, companion exports and states to verify. The [block catalog](../catalog/blocks.json) covers complete editable compositions.

The first column gives the entry to look up. A named export can share that entry. For example, `DisclosureRow` and `Accordion` both come from `@openboa/yogurt/accordion`. Use the entry ID for installation. Verify behavior in the intended browser or WebView.

## Layout and foundations

| IDs | How to combine them |
| --- | --- |
| `yogurt` | Scope appearance, material, density and contrast to the product surface. Let a control inherit them when its role stays the same. |
| `heading`, `text`, `icon` | Name the region, then state the fact or instruction. A supporting glyph can reinforce the label without making a screen reader say it twice. |
| `stack`, `inline`, `grid` | Stack a sequence, wrap related controls on a line, or align peers across columns. Reflow in reading and keyboard order. |
| `surface`, `card`, `divider` | Establish a plane, group an independent task or mark a boundary. Remove redundant framing if spacing alone keeps the group clear. |
| `scroll-area` | Bound a region only when keeping the surrounding content in view helps. Preserve the selected record and reading position on resize. |

## Actions and overlays

| IDs | How to combine them |
| --- | --- |
| `button`, `icon-button`, `copy-button` | Default to a named action. Give a familiar icon an accessible name. Use CopyButton for clipboard feedback and ButtonGroup from the button entry for peer actions. |
| `toggle`, `segmented-control` | A toggle keeps a pressed state. A segmented control chooses one mode of a surface. Keep the current state visible. |
| `action-menu`, `context-menu`, `command` | Offer related actions at an explicit trigger, shortcuts scoped to an object, or searchable commands across a wider scope. Keep a keyboard path to the same actions. |
| `popover`, `tooltip`, `dialog` | Give a hint in a tooltip, a small interaction in a popover and a focused task in a dialog. Use Sheet from the dialog entry for a temporary side panel. Return focus on dismissal. |
| `accordion` | Use DisclosureRow for one detail. For several related sections, supply items to Accordion and decide whether opening a second item should close the first. |
| `confirm-dialog`, `hold-button`, `receipt` | Confirm the exact object and effect. Reserve a sustained press for a deliberate commitment with an accessible alternative. Follow the original request with a receipt when its outcome is uncertain. |

## Input and settings

| IDs | How to combine them |
| --- | --- |
| `field`, `text-field`, `textarea`, `search-field` | Group the label, help and error with the input. Use one line for a short value, multiple lines for prose and a clearable search for an identified collection. |
| `input-otp`, `token-input` | Treat a pasted code as one value. Use tokens for several values that a person can edit or remove independently. |
| `select`, `combobox`, `radio-group` | Keep a short choice in Select, offer search when finding an option is work, or show alternatives together when comparing them matters. |
| `checkbox`, `switch` | A checkbox can record draft membership. A switch suggests an immediate change. If the host requires confirmation, make the unsaved state and the effect of Save explicit. |
| `slider`, `calibrated-vernier` | Use a slider for a bounded value or range. Choose the vernier when a single threshold needs both direct movement and exact entry. |
| `calendar` | Use a month grid when the day of the week or surrounding dates help a choice. Keep local date limits visible. |
| `file-drop` | Offer a picker alongside drop. Distinguish choosing a file from completing an upload. |

## Navigation and window layout

| IDs | How to combine them |
| --- | --- |
| `link`, `navbar`, `breadcrumb` | A link has a destination. Use Navbar for a local way back and Breadcrumb for addressable ancestors. |
| `sidebar-layout`, `tree` | Keep destinations in a persistent shell. Use a tree when navigating a hierarchy is itself the task. Keep the selected node reachable after reflow. |
| `tabs`, `pagination` | Tabs change the active panel within one context. Pagination moves through a collection with a known page count. Preserve the query while changing pages. |

## Page and collection anatomy

| IDs | How to combine them |
| --- | --- |
| `top`, `list`, `list-row` | Use PageHeader from the top entry for the page. Keep FilterBar and ListHeader near their own collection. Give each row one reading edge and predictable secondary actions. |
| `empty-result` | Distinguish an empty collection from a filter with no matches. Offer the appropriate first action or a way to clear the query. |

## Feedback and data

| IDs | How to combine them |
| --- | --- |
| `badge`, `status` | Keep persistent labels beside the object. Announce a meaningful change once at the affected task. Repainting an unchanged list should stay quiet. |
| `skeleton`, `spinner`, `progress`, `meter` | Reserve known content geometry while loading. Show ongoing work with a spinner or progress indicator. Use a meter for measured consumption against capacity. |
| `notice`, `toast` | Keep required recovery next to the task. A transient acknowledgment can disappear if the person can still tell what happened. |
| `record-facts`, `provenance-badge`, `honest-reality-tray` | Keep source and age with the facts they qualify. Expose stale or missing observations and a real recovery path. Never substitute zero. |
| `table`, `chart`, `metric-card` | Align comparable values in a table. Use a chart to read a series over a range or a metric card for one key quantity. Retain units and a readable value. DataTable shares the table entry. |
| `guardband-tray`, `budget-guardband`, `quantized-ledger` | Compare a reading with a limit, expose the actual constraints on a run, or inspect the observations behind a ranked set of values. |

## Identity and workspaces

| IDs | How to combine them |
| --- | --- |
| `project-mark`, `avatar`, `agent-avatar` | Identify a project, person or agent with the corresponding artwork. Keep the name and observed state readable across appearances. |
| `agent-row`, `runtime-panel` | Identify a worker in a list. Disclose its actual runtime context and available actions when the person inspects it. |
| `code-block`, `diff-viewer`, `markdown-view` | Show a code sample, inspect a change or read a report. Both `diff-viewer` and `markdown-view` (250,000-character / 5,000-line cap, shared with `extractMarkdownToc`) disclose partial previews via `HonestRealityTray`, so always preserve a host link to the full original artifact and revision. |
| `context-scope-bar`, `approval-folio` | Show which sources a change affects. Review a consequential proposal with its revision, evidence and receipt. |
| `command-bar` | Limit a command to one named operation on the selected object. Give the action a specific verb. Never use this as an open prompt or message input. |
| `free-culture-tray`, `fleet-strip`, `agent-mesh` | Keep individuals recognizable in a group. Use a fleet summary for exceptions or a network for relationships. Pulse only the connections carrying observed transfers. |
| `agent-relay`, `trajectory-graph`, `execution-timeline` | Distinguish a handoff, the dependencies that block work and the observed sequence of events. Use `WorkEvent` with `variant="log"` for compact events that identify the actor and open the evidence. |

## Interactive Web patterns

Start with the interaction's [motion role](../catalog/motion.json). Verify reversal, keyboard operation and reduced motion in the [composed transition](motion.md#reviewing-a-composed-transition).

| IDs | When to choose them |
| --- | --- |
| `kinetic-glyph`, `causal-shutter` | Let a local symbol show a change of state or a single transition explain a changing region. Check that the parent and child do not compete. |
| `task-list`, `activity-island` | Expose individual steps when they matter and keep background progress peripheral. Preserve partial work on interruption. |


## Editable screen recipes

Follow the [worked compositions](screen-composition.md#worked-compositions) for placement and behavior. Choose from the [block catalog](../catalog/blocks.json). A recipe is an editable starting point. Keep shared control behavior and supply the selected object's actual data, access and effects from the product.

| IDs | When to start with them |
| --- | --- |
| `project-settings`, `project-access` | Use settings for preferences and editable configuration. Use access for roles and permissions with explicit effects. |
| `collection-browser`, `artifact-library` | Use the collection browser for finding a record and viewing its details. Use the artifact library for finding and inspecting outputs. |
| `decision-review`, `attention-inbox` | Review one decision when its object and consequence are known. Use an inbox when several tasks need a person's attention and each has its own recovery path. |
| `agent-workspace`, `agent-profile` | Open on work and its evidence. Selecting an agent reveals their contribution. Use the profile for identity. |
| `work-direction` | Edit one field on the object. Keep the draft, its original revision and any proposed effects distinct. |
| `project-workspace`, `operations-library`, `run-inspector` | Use the project workspace for scoped work, the operations library for events and routines, and the run inspector for evidence about one execution. |
| `agent-sidebar`, `project-sidebar` | Choose the sidebar by what the user is switching between. Keep scope and active destination visible at every size. |

## Compatibility inventory

| IDs | Migration |
| --- | --- |
| `message`, `transcript`, `composer`, `streaming-reply` | Retained for existing consumers only. For new and revised workspaces, move observed activity into the work log and direction onto the object. Remove chat routes and secondary entry points. |
