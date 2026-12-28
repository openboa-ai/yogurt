---
name: yogurt-review
description: Verify or critique an implemented interface, screenshot or recording against Yogurt. Use for interaction regressions, accessibility, visual hierarchy, voice or motion in an existing artifact.
---

Begin with the user's task and the artifact supplied for review. For an installed consumer, resolve its pin with `node ../../bin/resolve-sdk.mjs <project-root> web` relative to this skill folder. Start from the relevant pattern and inspect the user-visible behavior on the named renderer.

For whole-screen critique, use [screen composition](../../references/composition.md) and the installed `docs/design-system-rules.md`. Compare the same task at desktop (1440 px) and narrow (390 px) widths in Day and Night. Check the page edge and drawing background through light → dark → light. Check the reading edge, spacing, status beside its object, control alignment, action emphasis and return path. Check neutral focus, flat surfaces, mark and avatar identity, disabled text and long labels against the installed roles. Look for colored borders or local token fallbacks. Confirm overlays remain usable, tables stay readable and the page avoids horizontal overflow.

For autonomous work, use the installed `DESIGN.md` and `docs/workspace-patterns.md` when present. Check the main screen, secondary routes and keyboard actions. Flag chat screens, composers, threads and any action that treats an agent as a recipient. Selecting an agent should reveal their work.

Return after a change. Can you identify the actor, outcome, evidence and remaining uncertainty? Where transfers matter, follow two at once and end one. Verify the other stays visible. Simulate a stale or missing source and distinguish it from idle. Edit one object, inspect proposed effects and exclusions, then change the underlying revision. Verify that a stale save fails without losing the draft. Leave a decision unanswered and reopen it. Only the dependent action should wait. Match any claimed effect to its receipt and reviewed revision.

Repeat the Studio screen review in the installed `docs/screen-composition.md` when present. For earlier pins, use the installed task map and exercise the supported cases with the host's own objects. Compare one, three and a hundred distinct participants where supported. Open an old observation after a new revision arrives. Check that it cannot acknowledge the new work. Reopen the original draft through another agent, then reconcile task status and active transfers with the same receipt. Check that a copied block still works after a stylesheet upgrade.

Check the installed `docs/motion.md` defaults from the initiating input through intermediate frames, interruption and rest. Change a real log entry in its live region, revisit a view and switch a selection. Inspect the intermediate frame for visible glyph replacement on the incoming words and a Bayer edge within the changing face. A running animation or mounted canvas can paint nothing. Tap a control at the far edge during the wipe, type immediately and reverse the selection. Verify the first input, focus and final value. If only a still image is available, report motion as unverified.

Observe keyboard focus after dismissal, status before and after recovery, or both visible and accessible data after revocation as applicable. Review motion in a normal-speed recording at the real size and check reduced motion separately. A source check or still capture supplies only the evidence it shows.

For an agent-operated surface, inspect what the host exposes and test allowed and refused actions against observed host state. A request can return `ok: true` while an individual step has `result: false`. Verify each step and the actual host state. An action policy does not filter observations, and an unsuccessful multi-step request does not prove earlier steps were undone. Distinguish a local bridge fixture from an actual model or packaged WebView.

Return actionable findings with the file and line for source evidence, or the renderer, action and state for interaction evidence. Name the actual component or recipe, reproduction, expected behavior, owner, concrete repair and any unverified scope. Keep a review request within review.
