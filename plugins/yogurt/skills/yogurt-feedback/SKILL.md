---
name: yogurt-feedback
description: Triage a Yogurt UI, client, brand, or UX gap, reusable pattern proposal, or request to file a design-system issue. Resolve product versus SDK ownership and authorized GitHub filing.
---

Reproduce every reported UI, client, brand, or UX gap against the pinned SDK before classifying ownership:

1. Run `node ../../bin/resolve-sdk.mjs <project-root> web --lookup <id>` (and `--brand` for identity, palette, mark, or voice defects) relative to this skill folder. Check the installed `PHILOSOPHY.md` and `DESIGN.md` to confirm whether the failure violates a shared Yogurt contract or a host responsibility.
2. Compare the failing screen against its smallest unedited SDK primitive or archetype using the same data and both appearances (Day and Night). If only the local composition fails (host keys, clipping, local CSS overrides, copied edits, or missing host permissions/receipts), route ownership to the **product**. Route reproducible shared control, token, brand-asset, motion, or accessibility defects to **Yogurt**.
3. Prepare a portable, clean-room report with the pinned SDK version/revision, renderer (`web` browser or desktop WebView), stable public ID, minimal reproduction steps, expected vs observed result, and a checkable acceptance criterion—never include private host data or external provenance.
4. Use the [report contract](references/issue-report.md) for drafts or delegated filing. The host broker verifies delegation authority, searches for existing issues, and reconciles lost responses; preserve its returned status and issue URL honestly.
