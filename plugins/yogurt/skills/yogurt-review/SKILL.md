---
name: yogurt-review
description: Audit or critique an implemented UI, client, brand surface, UX flow, screenshot, or recording against Yogurt 3.0 philosophy, tokens, accessibility, motion, and host safety.
---

Review every interface, client, brand surface, or UX flow against [Yogurt 3.0 Philosophy](../../references/philosophy.md), [Brand & Identity](../../references/brand.md), [screen composition](../../references/composition.md), and [finishing a screen](../../references/finishing-a-screen.md#finish-in-the-running-screen). Keep a review request within review.

## 1. Ground the review in the pinned SDK and running build

- For an installed consumer, run `node ../../bin/resolve-sdk.mjs <project-root> web --lookup <id> [<id> ...]` and (when checking marks, palette, or copy) `--brand` relative to this skill folder. Compare installed declarations, motion treatments, and copied recipes against the actual implementation.
- For whole-screen review, run `node ../../bin/inspect-ui.mjs <project-root>` relative to this skill folder after `npm run build` to capture `.yogurt-inspect/desktop.png` (1440×900) and `.yogurt-inspect/mobile.png` (375×812) plus automated DOM, SVG, interaction, `tools.json` mount-safety, and **7 Yogurt 3.0 Taste Audit** diagnostics. Open both screenshots in parallel with `read_file`.

## 2. Audit across all five dimensions

1. **Philosophy & Spatial Archetype (UX)**: Does the screen match its domain physics (`Spread`, `InstrumentStage`, `Workbench`, `Review`/`ApprovalFolio`, or `AutonomousMonitor`) rather than a generic 4-card KPI grid? Are 2–4 focal controls and the primary subject above the fold? Are secondary details folded into `Disclosure`/`Accordion` without hiding active edits or approvals?
2. **Brand & 3-Layer Optical Color Order**:
   - Zero colored HTML borders (`0%`), zero `#FFFFFF`/`#000000` glare, zero gradients, zero static card shadows, zero card-in-card nesting (`.yg-card .yg-card`).
   - Calibrated mineral domain semantics (`--yg-chart-1..4`, `--yg-delta-up`/`--yg-delta-down`) with `>= 3.0:1` SVG data mark contrast and at most one filled Matte Orange (`#E27D31`) commitment per decision zone.
   - Company (`OpenBoaMark`), project (`ProjectMark`), and agent (`AgentAvatar` solid body) identities stay distinct; plain English copy with zero `snake_case` leaks and sparse badges.
   - Check Day and Night (`light → dark → light`) at desktop (`1440px`) and narrow (`375px` / `390px`), verifying canvas edge continuity (and `YogurtSurfaceTokens.h` parity for desktop WebViews).
3. **Autonomous Client & Host Truth**:
   - Flag any chat screen, composer, thread, or agent-as-recipient pattern across primary and secondary routes. Selecting an agent must reveal their work; independent work must continue when one decision pauses.
   - Verify honest missing/stale reality (never coerced to `0`), revision fencing (stale save preserves draft; old event never acknowledges a new revision), zero mount-time writes on `tools.json` hosts, and verified host receipts before claiming completion.
   - For an agent-operated surface, verify each step and observed host state even when a batch reports `ok: true`; distinguish local fixtures from packaged WebViews.
4. **Causal Motion & Accessibility**:
   - Follow `motion.treatment` (`Optical`, `Bayer 4×4`, `Geometry`) from input through intermediate frame, interruption, and rest; test `prefers-reduced-motion: reduce` separately.
   - Verify keyboard navigation, achromatic `:focus-visible`, focus restoration on overlay dismissal, and visible + accessible cleanup on audience/mode switches.

Return actionable findings with exact file/line (source) or renderer/width/action/state (runtime), naming the violated principle or invariant, reproduction, expected behavior, owner (host vs SDK), concrete fix, and any unverified scope.
