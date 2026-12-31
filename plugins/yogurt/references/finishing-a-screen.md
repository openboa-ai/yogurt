# Finishing a product screen

## Decide what the person should see and do

Choose the working object, the fact that changes the decision and the next available action. Use [visual direction](visual-direction.md) for a new composition and [screen composition](composition.md) for the installed controls and task boundaries. On a revision keep the person's place and the original interaction available.

A list can mix records that are only visible with records the person can change. Identify the actor and stable target before adding an action. Keep reference data separate from local edits. Use the host's permissions and verify them on the write. Names, positions and a visible control cannot grant permission. Test a neighboring record with the same display name. Verify that it stays untouched on success and failure.

Use the existing service when the work must survive the session or reach someone else. State what was actually saved and where. For a self-contained interaction without a persistence requirement, keep one local state and derive the view from it. Optional storage must not block the first action.

## Choose the root

Use one Yogurt root per app. The editable Page and Spread compositions already import core styles and own the page title. For a host with its own root, reuse it and bring the needed components into the existing tree. Direct consumers import both `@openboa/yogurt/core.css` and the root from `@openboa/yogurt/yogurt`.

Use Page when the work sets its own page geometry. Let Heading express the real outline, Text distinguish reading copy from metadata and Stack group related facts. Keep labels beside their evidence at phone width. A static document stays readable in full without clicking or hovering. If a user requests interaction later, add only the needed control at the affected item.

Use Spread when a person needs to operate on an object and see the effect. Preserve the same working surface through edits. Inspect the rendered heading, body and a real action where present. Check both color modes. A copied directory alone applies no styles.

## Finish in the running screen

Use existing host tooling. Open the first useful state, act on a difficult record and return. Reproduce a nearby case where the correct outcome is different. Verify the exact affected record and value at the host. A rejected or unacknowledged change keeps its recovery next to the original request. A correction invalidates prior confirmation. Keep unrelated work usable throughout.

For host-backed actions, keep validation, proposal and effect tied to the same inputs and revision. Refreshing the evidence invalidates dependent proposals. Rebuild and review the changed proposal before sending. Keep internal field names, opaque tokens and debug output out of user copy. Name the actual outcome in plain language.

## Confirm the same work

- Keep the original subject, version and dependent preparation together. The host verifies that they still belong together at submission. Display a human-readable summary of the result.
- Treat a refresh that generates new evidence as a new review. Invalidate the old preparation before starting the request. Ignore late responses even when the user returned to the same record. Show what needs review again.
- Opening a decision, editing a value, preparing an operation and cancelling it must each leave the final action unsent. After confirmation, check for exactly one submission of the reviewed version. If acknowledgement is missing, use the original request to reconcile before allowing another send.

## Visual choices

Use Variants when the choices differ visually. Supply distinct string IDs, readable labels and a small, noninteractive drawing per option. The group uses SDK buttons. Tab reaches each enabled choice and Space or Enter selects it. Keep the chosen ID in the same state that drives the main illustration and its description. Use Select for long lists or SegmentedControl for short text choices.

```jsx
<UI.Variants
  label="Finish"
  options={finishes}
  value={finish}
  onValueChange={setFinish}
  preview={(item) => <Texture finish={item.id} />}
/>
```

## Show a limit

When the main question is how much of a known resource is in use, give Spread a single `meter={{label, used, capacity, unit}}` in place of art. The SDK Meter shows the exact amounts and the print shows whole percentage points. Amounts must share a unit and the capacity must be positive. Zero usage is valid. Pass null for a missing amount. The print stops at the limit and the actual value stays visible if it exceeds capacity. Add `balance: true` in the meter when the difference matters. It displays the remaining amount, exact fit or excess. Round the inputs to their business precision before passing them in. Missing input clears the balance. Use a separate Readout only for a different consequence. When the person needs to inspect an actual object, give Spread that object as art instead.

Use the SDK Slider for a bounded number, Switch for one immediate setting, Checkbox for inclusion and Select for a longer list. The starter exports all four from Spread. Keep the control mounted when the result changes. Preserve the input state while recomputing derived quantities.

## Reopen and reconcile

When the server supplies the version on lookup, use ReviewedRecord from the same file for non-editable records. Give it id, fields (display labels by key), read(id), a specific action label and submit({id, revision}). Omit the last two for a viewer. Return {id, revision, state, message, values, receipt} from both adapters. Include every approval detail as a nonempty string in values with exactly the fields keys. Reject missing source data before conversion. Return the same operation revision on its receipt. A different revision must be looked up and reviewed again. Put the identifying field first in values. During a lost reply the last reviewed details stay visible without granting permission to retry. The host must check that revision and deduplicate writes.

Use [ReviewedAction](examples/ReviewedAction.jsx) inside the Yogurt root for a prepared operation with authoritative status lookup. The starter includes this file. In an existing project, copy it and Decision.jsx alongside the screen and adjust the import. Keep lookup independent of submit. Map the host’s actual terminal states explicitly. An unrecognized response must never fall through to a write. Keep the details visible while confirming. Check status runs lookup alone, even when submission is available. Set refreshLabel to change its wording. For an accepted request, a stale ready response or a failed read preserves the last known state and keeps submission unavailable. A definite rejection with permission to retry can return retryable. Keep the last verified receipt visible if a later status check fails. Only offer Stop while the operation can still be withheld. The host must check permission and the reviewed revision at commit time and deduplicate the operation across tabs and retries. A browser lock alone cannot provide this guarantee.

```jsx
import { ReviewedAction } from "./yogurt/ReviewedAction.jsx"

<ReviewedAction request={proof} label="Send proof" read={lookup} submit={send} onStop={close}>
  <ProofDetails proof={proof} />
</ReviewedAction>
```

- For status only, omit submit and provide read. Remove any earlier write from initialization and refresh handlers. Withdrawing submit during the preflight cancels that click even if access returns. Once the host has received an operation, removing a button cannot undo it. Read the outcome using the same request identity.
- Supply an immutable request with a stable nonempty string `id` and `revision`. Change the revision whenever inputs or upstream evidence change. Remove the prepared request while editing. Keep the same operation identity across a reload.
- Both adapters return `{ id, revision, state, message }` for the original request. The message is a short human-readable outcome. A read must be side-effect free. Never issue fresh evidence just to inspect status.
- After sending, a lookup that reports `retryable` must include a nonempty `rejectionReceipt` from the host for the latest attempt. Use a distinct host receipt per rejected attempt, never a shared reason code. Previously spent receipts cannot unlock another send on the mounted revision. If the receipt changes during confirmation, wait for fresh approval. Reopening, cross-tab deduplication and proof of freshness require the host. Do not infer rejection from an unchanged queue. If the host cannot verify rejection, keep checking status. A direct rejection returned by submit may immediately offer another deliberate attempt. Only return `ready` for an eligible, unsent request and `retryable` after the host confirms rejection and allows another attempt. Return `confirmed` with verified receipt details, `pending` for accepted work in progress and `unknown` for an unresolved outcome. If there is no trustworthy status, keep reconciliation available without enabling submission.
- For a modal review, use the [SDK decision example](examples/review-decision.web.tsx). Avoid stacking multiple approval steps.

For editable string fields, pass `labels` keyed by field, and return `values` with exactly those keys from both adapters. The host revision identifies the original record. Local edits do not change that revision. Supply `validate(values)` returning a blocking message or an empty string. Validation also runs as the person types. Use `fieldHelp(key, value, index)` for inline guidance such as remaining capacity. Optional `layout(values, controls, draft, status)` wraps the controls in the screen. Use the saved values for review and draft for a live preview. Render the controls exactly once. Use status.state and status.stale to distinguish a preview from the last known result. Discard edits restores the loaded fields before sending. It cannot withdraw submitted work. Handle missing values during lookup. Spread can show an actual object in art with a separate meter below it. A confirmed status may include a separate receipt string if the message does not already contain it. Only `submit(request, values)` writes. The host must verify the original revision and deduplicate the operation. Resolve a stale draft explicitly and derive confirmed fields from the host. Without submit the same view is read-only. After a reload the host must identify unsettled attempts. Never assume a browser storage entry proves acceptance.

Open a completed record in a fresh view. Check the host ledger for no new submission. Test repeated activation, a change while checking, a missing reply and a known rejection. Reconciliation can restore the existing receipt without resending.

## Rendered acceptance

- Compare the same record at desktop and phone widths. Inspect the narrowest supported edge, long values and both appearances. Is there a clear first subject, a meaningful visual relationship and an accessible action? Correct clipped text, page overflow, accidental empty expanses and covered controls. Check that the page edge matches the SDK canvas.
- Operate the primary path with keyboard and pointer. Check selection, cancellation, return focus, reduced motion and late responses. Inspect intermediate frames before claiming motion works.
- Verify the pin, actual bundled code and styles, and the installed controls that operated on the record. Use the consumer checker where available. Recheck after a repair. Name any unverified path or renderer.

## Changing audience

Try changing the audience while a private edit is open. The product may block the transition until it resolves the edit, or retain the draft privately and unmount every editing surface. Mount the shared view from an explicit set of public fields. Apply that same selection to exports. Inspect visible text, input values, keyboard focus and portalled layers. Return to the editor and verify the promised draft state.

## Editable decisions

Use `Decision` from [Spread](examples/Spread.jsx) inside a Yogurt screen when a person needs to check or correct a small proposed change. It displays the current fields, edits a local draft and returns the saved draft to the product for review. Saving does not submit. The review shows replaced text until completion. Withhold onConfirm while unavailable and keep the review mounted so an outstanding request stays locked. Reconcile against the host after navigation or reload. A read-only proposal omits `onChange`. Omit the editor for a selection that needs a specialized control.

- Give `revision` a nonempty string identifying the subject and current evidence. Hold `values` in the product as an immutable record of displayable strings or nonempty arrays of strings. Map the keys to human labels with `labels`. Keep service metadata outside that record. Supply a specific `action`.
- `onChange(next)` updates the displayed values. Recalculate dependent evidence and supply a `blocked` message until the current values are valid. An optional `onStop` may close the review without submitting. Treat a revision change as a new review and protect unsaved edits before replacing it.
- `onConfirm(values)` submits exactly the visible proposal once. `onCheck(values)`, if supplied, reads its existing status. Both return a confirmed result with a human-readable receipt or an explicit rejection with a useful error. Format structured receipts for people. A missing reply leaves the result unresolved. Return a rejection only if another attempt is safe.
- The component prevents repeated interaction during a request. The host must authorize the operation, verify its version, deduplicate attempts and restore existing outcomes on reentry. Never derive success or permission from local storage. If the service needs a fresh status check before submission, use the [prepared action](#reopen-and-reconcile) instead.

Open with storage unavailable, correct a field, cancel the edit and stop. Repeat with a correction, confirm twice quickly, and compare the one recorded change with the reviewed values. Test a definite rejection and a lost reply separately.

## Compose a live result

Use the [editable Spread](examples/Spread.jsx) for an object with controls. A label gives context. The title names the task. Pass the actual visual to art, an accessible equivalent to caption if needed, and the identity of the changed drawing to revision. Keep focusable controls in the children. One selection drives the drawing and the readout. A keyboard user should see the updated result without losing the selected control.

Use Readout inside the work area for one dominant changing quantity. Give it a plain text label and a finite number or a formatted string. Pass the unit separately. Missing values, empty strings and nonfinite numbers show Unavailable without a unit. For unusually long text, use a normal paragraph. The SDK MetricValue handles numbers and the changed digits. Place an explanation of the current result in `detail` and pass related SDK buttons in `actions`. Keep actions mounted and outside the live output. Recompute comparisons from the same values the figure uses. Clear an invalid comparison when its source becomes unavailable. Keep an available recovery action in reach.

Use SegmentedControl for a small mutually exclusive choice. Use the installed SDK's Select for a longer list. ListRow places a short action next to its record. Let actions name the record when the verb repeats. Do not put a second button inside an already clickable row. Check the longest record on a narrow screen before delivery.
