# Visual direction for product work

Start by removing the header in your mental picture. What object or instrument could only belong to this product? Give that object the best space. If every screen could swap titles and still look right, develop the subject further.

## Derive visual structure from Philosophy

Apply [Yogurt 3.0 Philosophy](philosophy.md) and [Brand & Identity](brand.md) before drawing any control:

- **Silent outer chassis, vivid calibrated instrument core**: Keep mastheads, rails, cards, and settled records quiet cool-neutral flat-matte (`--yg-canvas`, `--yg-surface-list`, `--yg-raised`, zero `#FFFFFF`/`#000000`, zero colored borders, zero static card shadows, zero card-in-card nesting). Concentrate deliberate color inside the domain visual (`--yg-chart-1..4`, `--yg-delta-up`/`--yg-delta-down`) and the singular focal commitment (`--yg-brand` `#E27D31`).
- **Color-bound parameter encoding**: Whenever a figure plots 2–4 variables, scenarios, routes, or thresholds, assign each variable one encoder token (`--yg-chart-1` through `--yg-chart-4`) and bind the same swatch 1:1 to its HTML legend (`UI.EncoderLegend`) and controlling rail.
- **Figure-ground non-text contrast (`>= 3.0:1`)**: Active bars, curves, candles, range caps, and selected marks must contrast at `>= 3.0:1` against their card background (`--yg-brand`, `--yg-text`, `--yg-chart-1..4`)—never paint a current/active data bar in faint gray that melts into a light card surface.

## Draw what changes the decision

Choose one treatment that makes the user faster or more certain in under 50 ms:

- **Recognition**: Give a physical object a distinct silhouette, dimensional detail, and a considered crop. Use supplied imagery or a carefully drawn illustration. Label a generic representation honestly; never invent distinguishing details.
- **Selection**: Show alternatives at the same scale (`UI.Compare` / `UI.Variants`). A real preview, cutaway, or accurately differentiated shape beats another wall of copy. Show only verified differences.
- **Relationships & Instrumentation**: For financial series use `UI.Chart` (`presentation="ohlc"`, `"area"`, or `"line"`). For bespoke routes, schedules, allocations, maps, or causal traces, draw `<svg viewBox="...">` in the same coordinates as the data with solid opaque surfaces (`var(--yg-canvas)` or `var(--yg-raised)`, never `#ffffff`) painted above any subtle dot texture.
- **Reading & Editing**: Typeset the work at its real measure (`<= 60ch`). Place changed passages (`UI.DiffViewer`), annotations, or consequences beside their source.

## Strict medium ownership: HTML owns words, SVG owns geometry

- **HTML owns titles, subtitles, legends, status, and prose**: Render headings, legends (`UI.EncoderLegend`), status (`UI.Status`), and explanations in HTML/CSS where wrapping, alignment, and accessibility hold cleanly.
- **SVG owns calibrated geometry & complete short tokens (`<= 12` chars)**: Keep every SVG `<text>` short and complete (`font-size >= 13` in a `<= 620` viewBox so 375 px mobile renders `>= 8px`); never slice labels mid-word with `.slice(0, N)`. Route strokes around labels or paint an opaque `var(--yg-canvas)` / `var(--yg-raised)` `<rect>` pill backdrop behind `<text>` so strokes never cross text.
- **Semiotic discipline**: Suppress routine pills ("Ready", "Active", "Normal"). Avoid stock sparkles, decorative progress bars, giant lettermarks, emoji chrome, and raw `snake_case` identifiers.

## Compose the whole view

At desktop (`1440×900`), give the domain subject and its controls an intentional asymmetric ratio (`Spread`, `InstrumentStage`, `Workbench`, `Review`, or `AutonomousMonitor`)—never a symmetric 4-KPI-card grid or tiny centered form adrift in whitespace. Keep the title, primary instrument (`>= 12%` of viewport), primary control, and dominant readout above the fold. At phone (`375×812`), reflow cleanly with zero horizontal cutoff, zero orphan trailing 2-column cards, and the result right beside the control that changed it. Preserve the visual anchor across every state change.
