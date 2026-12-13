---
name: yogurt-build
description: Implement or change an OpenBoa screen, control or composition with the product's pinned Yogurt SDK in the browser or a desktop WebView. Use when the deliverable is a working product change.
---

Start with what the person needs to do and identify the target from the consumer's configuration. This skill can take a plain-language request through design, implementation and verification.

1. From the consumer root, run `node "<skill-directory>/../../bin/resolve-sdk.mjs" . web` using the directory of this SKILL.md. Open the task map in the returned design entry. If the pin cannot resolve, use `--inspect` and the installation guide. Report unsupported targets.
2. Choose the smallest composition that covers the task. Find pattern IDs with the installed `describe-pattern.mjs --list` and component or block IDs with `yogurt list`. Keep query, selection, routing, permissions and results in the host.
3. Add `--lookup <id> [<id> ...]` to resolve selected patterns and components. Read their `guidance`. Use each Web `importStatement` as printed and open its declaration for props. Resolve additional controls against the same pin. Use `yogurt add <block-id> --target web` separately for an editable block. Preserve existing local edits.
4. For a full screen, follow the installed `docs/screen-composition.md` and `docs/design-system-rules.md`. Start with the public control defaults, shared marks and `design/styles/ui-tokens.css`. Keep an aligned reading edge, related status beside the object, neutral focus and compact actions. Import the shared stylesheet once. Keep app CSS on verified tokens without literal fallbacks or local copies of component styling.
5. Exercise keyboard focus return, scrollable tables, overlays above dialogs and long labels on the target. Keep sidebar headings on one line, size toast stacks explicitly and omit decorative dots on counts. Follow the installed usage guide for packaging. In text-only repos exclude local SDK archives from version control and document how to obtain the reviewed archive. Record SDK and plugin pins in the consumer README.

For autonomous work, follow the installed `DESIGN.md` and `docs/workspace-patterns.md` when available. Selecting an agent opens their work. Exclude chat routes, thread lists and composers from every pane, including secondary actions. Resolve `execution-timeline` for attributed `WorkEvent` rows and `agent-mesh` for relationships. Check the pin for the `log` and `pulse` variants. Bind stable identities and evidence. Pulse only observed transfers and keep unavailable activity explicitly unknown.

Use the work overview example in the installed `docs/using-yogurt.md` when present. For older pins, resolve the same task against the installed catalog and report any missing capability. Bind the node to the current person's work and each event to its own observed revision. Preserve the selected record, draft, focus and return path through updates. Derive task status and active links from the same observations. Never infer completion from a timer.

Use `yogurt list` to check for `work-direction` before installing that block. Bind the draft to the object and revision, reject stale saves and show host proposals and exclusions separately. Keep unrelated work available while one action needs a decision.

Keep the transition owner mounted while replacing the work it presents. Key the transition to the visible revision. Give each incoming log entry a stable slot, preserve the original accessible text and leave the input hit area intact. Exercise the composed screen with a real selection change, including a return to the previous view.

Apply the installed `docs/motion.md` defaults to the composed screen and any interactive preview. Use Optical for changed text, Bayer for changing fills and Geometry for layout. Keep input and accessible state current. Exercise the triggering event and inspect intermediate frames in the target renderer before reporting the transition as working.

For a decision with an uncertain acknowledgement, use the [tested Web recovery example](../../references/examples/review-decision.web.tsx) and resolve `pattern.review-decision pattern.track-request` together. Keep the original receipt with its record and submitted revision in the host so it survives dismiss and reopen.

For a user-requested agent-operated Web surface, check the installed SDK's `@openboa/yogurt/agent` entry and control support before wiring a bridge. The host supplies the action policy, observation scope, confirmations and service authorization. An action policy does not filter snapshots. A request can return `ok: true` while an individual step has `result: false`. Verify the steps and actual host state. Do not create a bridge merely by rendering a control. Report a missing entry or unverified target explicitly.

Run the installed consumer checker and exercise the normal and recovery paths in the actual renderer. Verify layout at a narrow width and keyboard focus where the task changes views. Report the version, target, component IDs, observations and remaining gaps.
