# Brand assets

This directory owns the editable artwork and redistributable files used by products and the guide.

- [Company signature](logo/openboa-lockup.svg) pairs the Upright 9 symbol with the outlined Rethink Sans 760 wordmark. See the [logo rules](https://yogurt.openboa.ai/#logo) and [signature proportions](https://yogurt.openboa.ai/#wordmark-study).
- [Project marks](projects/emoji.json) take their colors from the same palette. Change the paths or token names in this file and run `node scripts/brand/export-emoji.mjs` to update the SVGs. Chat PNGs use a transparent 128 × 128 canvas.
- [Animated project marks](projects/yogurt-sweep.svg) use the same faces and optical sweep as `ProjectMark`. Run `node scripts/brand/export-project-motion.mjs` to regenerate them or add `--check` to verify the exports. In a README, pair each `<name>-sweep.svg` with the static `<name>.svg` for reduced motion, as in the [Yogurt README](../../README.md).
- [Agent artwork](agents/) includes silhouettes and motion source. The [asset library](https://yogurt.openboa.ai/library) displays the editable resources.
- [Emoji](emoji/README.md) contains the artwork, searchable inventory and credits.
- [Rethink Sans v1.001](fonts/rethink-sans/) includes the font files and the [SIL Open Font License](fonts/rethink-sans/OFL.txt). Keep the notice with redistributed fonts. [Font source](https://github.com/hans-thiessen/Rethink-Sans/tree/20d5980cd14ce827e82d7fc58d758f7cc5086c91)

Edit the [palette](../tokens/brand.json) and [UI roles](../tokens/ui.json) at their source. Regenerate token styles with `npm run tokens` (`node scripts/brand/export-css.mjs` for brand CSS) and rebuild the SDK with `npm run build`. [Approved product language](../content/terms.json) lives alongside the design sources.
