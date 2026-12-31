---
name: yogurt-review
description: Verify or critique an implemented interface, screenshot or recording against Yogurt. Use for interaction regressions, accessibility, visual hierarchy, voice or motion in an existing artifact.
---

Start with the requested task and available artifact. For an installed consumer, run `node ../../bin/resolve-sdk.mjs <project-root> web --lookup <id> [<id> ...]` relative to this skill folder. Compare the relevant pattern states, block guidance and control treatments with the actual implementation. For a copied block, compare the edited local source to the installed registry entry.

When reviewing SDK adoption, match the resolved package to the built code and styles, then locate the actual task-critical controls in the running screen. A successful import or a root wrapper alone leaves runtime adoption unverified.

For whole-screen critique, run `node ../../bin/inspect-ui.mjs <project-root>` relative to this skill folder after `npm run build` to capture `.yogurt-inspect/desktop.png` (1440×900) and `.yogurt-inspect/mobile.png` (375×812) alongside automated DOM, SVG `<text>` collision/clipping, number-wrap, overflow, and interactive smoke diagnostics; inspect both screenshots with `read_file`. Apply the [quality checks](../../references/finishing-a-screen.md#finish-in-the-running-screen) and use [screen composition](../../references/composition.md) and the installed `docs/design-system-rules.md`. Compare the same task at desktop (1440 px) and narrow (390 px) widths in Day and Night. Check the page edge and drawing background through light → dark → light. Check the reading edge, spacing, status beside its object, control alignment, action emphasis and return path. Check neutral focus, flat surfaces, mark and avatar identity, disabled text and long labels against the installed roles. Look for colored borders or local token fallbacks. Confirm overlays remain usable, tables stay readable and the page avoids horizontal overflow.

For autonomous work, use the installed `DESIGN.md` and `docs/workspace-patterns.md` when present. Check the main screen, secondary routes and keyboard actions. Flag chat screens, composers, threads and any action that treats an agent as a recipient. Selecting an agent should reveal their work.

For an activity view, follow a result to its actor, evidence and remaining uncertainty. When transfers matter, follow two at once and end one. The other must remain visible. Distinguish a missing source from idle. For an edit, change the underlying revision and check that a stale save preserves the draft. A pending decision should hold only dependent work.

Use the installed Studio review for workspace-scale changes. Test the supported team sizes, reopen an old event after a new revision, and verify that it cannot acknowledge the new work. For a narrower request, choose the failure that would change the user’s outcome.

Follow the selected `motion.treatment` from input through an intermediate frame, interruption and rest. Use the [change and anchor examples](../../references/composition.md#change-and-anchor) for the affected interaction. Verify the first input and the final accessible value. Check reduced motion separately. A canvas or timer alone cannot establish visible movement.

Verify keyboard focus after dismissal and both visible and accessible data after revocation where applicable. A still image can support a layout finding. Leave motion, interaction and runtime behavior unverified unless directly observed.

For an agent-operated surface, inspect what the host exposes and test allowed and refused actions against observed host state. A request can return `ok: true` while an individual step has `result: false`. Verify each step and the actual host state. An action policy does not filter observations, and an unsuccessful multi-step request does not prove earlier steps were undone. Distinguish a local bridge fixture from an actual model or packaged WebView.

Return actionable findings with the file and line for source evidence, or the renderer, action and state for interaction evidence. Name the actual component or recipe, reproduction, expected behavior, owner, concrete repair and any unverified scope. Keep a review request within review.