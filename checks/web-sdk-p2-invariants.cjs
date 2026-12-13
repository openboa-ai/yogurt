const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { dirname, join } = require("node:path");
const { build } = require("esbuild");
const { chromium } = require("playwright-core");

function inlineCss(file) {
  return readFileSync(file, "utf8").replace(/@import\s+["']([^"']+)["']\s*;/g, (_, ref) =>
    inlineCss(join(dirname(file), ref)),
  );
}

const css = inlineCss(join(process.cwd(), "design/styles/ui.css"));

(async () => {
  const bundle = await build({
    stdin: {
      contents: `
        import React, { useState } from "react";
        import { createRoot } from "react-dom/client";
        import {
          AgentMesh,
          AgentRelay,
          ApprovalFolio,
          BudgetGuardband,
          CalibratedVernier,
          CausalShutter,
          Chart,
          Composer,
          Dialog,
          DiffViewer,
          ExecutionTimeline,
          GuardbandTray,
          KineticGlyph,
          Legend,
          Link,
          MarkdownView,
          Message,
          Meter,
          ProjectMark,
          RadioGroup,
          Select,
          StreamingReply,
          Switch,
          Transcript,
          Tree,
          Yogurt,
          parseUnifiedDiff,
        } from "@openboa/yogurt";
        import { describeOpticalOperator } from "./packages/web/src/foundation/optical.ts";
        import { DetailInk } from "./packages/web/src/patterns/detail-ink.tsx";

        const opticalChecks = {
          dot: describeOpticalOperator("·", 10, 10, 2.65),
          plus: describeOpticalOperator("+", 10, 10, 2.65),
          zero: describeOpticalOperator("0", 10, 10, 2.65),
        };

        function buildDeepTree(depth) {
          if (depth === 0) return { id: "leaf-0", label: "Leaf 0" };
          return { id: "node-" + depth, label: "Node " + depth, children: [buildDeepTree(depth - 1)] };
        }

        const cyclicNodes = [
          {
            id: "root",
            label: "Root",
            children: [
              { id: "child", label: "Child", children: [{ id: "root", label: "Cycle Back" }] },
              buildDeepTree(38),
            ],
          },
        ];

        const BS = String.fromCharCode(92);
        const diffSamples = [
          'diff --git "a/old name.ts" "b/new name.ts"\\n@@ -1 +1 @@\\n-a\\n+b',
          'diff --git a/plain.ts "b/quoted name.ts"\\n@@ -1 +1 @@\\n-a\\n+b',
          'diff --git a/dir with space/file.ts b/dir with space/file.ts\\n@@ -1 +1 @@\\n-a\\n+b',
          'diff --git "a/esc' + BS + BS + BS + '"q.ts" "b/esc' + BS + BS + BS + '"q.ts"\\n@@ -1 +1 @@\\n-a\\n+b',
        ].join("\\n");

        const hugeDiff =
          "diff --git a/huge.ts b/huge.ts\\n@@ -1,30000 +1,30000 @@\\n" +
          Array.from({ length: 30000 }, (_, i) => "+line-" + i).join("\\n");

        const standalone252 = Array.from(
          { length: 252 },
          (_, i) => "--- a/file-" + i + ".ts\\n+++ b/file-" + i + ".ts\\n@@ -1 +1 @@\\n-old\\n+new",
        ).join("\\n");

        const parsedSample = parseUnifiedDiff(diffSamples);
        const parsedHuge = parseUnifiedDiff(hugeDiff);
        const parsedStandalone = parseUnifiedDiff(standalone252);

        function Harness() {
          const [vernierVal, setVernierVal] = useState(Number.NaN);
          const [gbVal, setGbVal] = useState(0.2);
          const [overMaxGb, setOverMaxGb] = useState(150);
          const [budgetLimit, setBudgetLimit] = useState(100);
          const [budgetCalls, setBudgetCalls] = useState([]);
          const [fracBudget, setFracBudget] = useState(0.3);
          const [detailToggles, setDetailToggles] = useState(0);
          const [detailFocuses, setDetailFocuses] = useState(0);
          const [swatch, setSwatch] = useState("a");
          const [dialogOpen, setDialogOpen] = useState(false);

          return (
            <Yogurt appearance="light">
              <output data-test="compat-exports">
                {[
                  AgentMesh,
                  AgentRelay,
                  ApprovalFolio,
                  CausalShutter,
                  DiffViewer,
                  ExecutionTimeline,
                  KineticGlyph,
                  MarkdownView,
                  Message,
                  Select,
                  StreamingReply,
                  Switch,
                  Transcript,
                ].every((fn) => typeof fn === "function")
                  ? "ok"
                  : "missing"}
              </output>
              <output data-test="diff-paths">
                {parsedSample.map((f) => f.oldPath + "->" + f.newPath).join("|")}
              </output>
              <output data-test="diff-cap">{String(parsedHuge[0]?.lines.length ?? 0)}</output>
              <output data-test="diff-standalone-last">
                {JSON.stringify({
                  count: parsedStandalone.length,
                  last: parsedStandalone[249]
                    ? {
                        oldPath: parsedStandalone[249].oldPath,
                        newPath: parsedStandalone[249].newPath,
                        added: parsedStandalone[249].added,
                        lines: parsedStandalone[249].lines.length,
                      }
                    : null,
                })}
              </output>
              <output data-test="optical-union">
                {JSON.stringify({
                  dotR: opticalChecks.dot.kind === "dot" ? opticalChecks.dot.r : -1,
                  plusOk: opticalChecks.plus.kind === "path" && opticalChecks.plus.d.startsWith("M"),
                  zeroOk: opticalChecks.zero.kind === "rect" && opticalChecks.zero.rectW > 0,
                })}
              </output>

              <section data-test="service-mark">
                <ProjectMark project="sourdough" face="geometric" entrySweep={false} />
              </section>

              <section data-test="vernier-nan">
                <CalibratedVernier
                  label="Safe dial"
                  value={vernierVal}
                  min={0}
                  max={10}
                  step={0}
                  onValueChange={setVernierVal}
                />
              </section>

              <section data-test="guardband-frac">
                <GuardbandTray
                  label="Fractional guardband"
                  value={gbVal}
                  limit={0.2}
                  max={0.3}
                  step={0.1}
                  onValueChange={setGbVal}
                />
                <output data-test="gb-val">{String(gbVal)}</output>
              </section>

              <section data-test="guardband-overmax">
                <GuardbandTray
                  label="Over-max guardband"
                  value={overMaxGb}
                  limit={80}
                  max={100}
                  step={5}
                  slots={Number.NaN}
                  onValueChange={setOverMaxGb}
                />
                <output data-test="gb-overmax-val">{String(overMaxGb)}</output>
              </section>

              <section data-test="budget-guard">
                <BudgetGuardband
                  label="Token cap"
                  used={105}
                  limit={budgetLimit}
                  max={200}
                  step={10}
                  onLimitChange={(next) => {
                    setBudgetCalls((prev) => [...prev, next]);
                    setBudgetLimit(next);
                  }}
                />
                <output data-test="budget-calls">{budgetCalls.join(",")}</output>
              </section>

              <section data-test="budget-frac">
                <BudgetGuardband
                  label="Frac cap"
                  used={0.3}
                  limit={fracBudget}
                  max={0.3}
                  step={0.1}
                  onLimitChange={setFracBudget}
                />
              </section>

              <section data-test="composer-chips">
                <Composer
                  value=""
                  onValueChange={() => {}}
                  onSend={() => {}}
                  contextChips={[
                    { id: "c1", label: "Small note", tokens: 42 },
                    { id: "c2", label: "Boundary", tokens: 999.6 },
                    { id: "c3", label: "Large spec", tokens: 1500 },
                  ]}
                />
              </section>

              <section data-test="links">
                <Link href="https://openboa.ai" target="_blank">
                  External
                </Link>
                <Link href="https://openboa.ai" target="_BLANK" rel="NoOpener external" emphasis="soft">
                  External Action
                </Link>
              </section>

              <section data-test="legends">
                <Legend label="Zero" seriesIndex={0} />
                <Legend label="Neg" seriesIndex={-5} />
                <Legend label="NaN" seriesIndex={Number.NaN} />
              </section>

              <section data-test="chart-aligned">
                <Chart
                  title="Aligned latency"
                  series="A"
                  unit="ms"
                  points={[]}
                  source="Metrics"
                  asOf="12:00Z"
                  seriesList={[
                    {
                      id: "a",
                      label: "Primary",
                      points: [
                        { id: "t1", label: "10:00", value: 10 },
                        { id: "t2", label: "10:05", value: 20 },
                      ],
                    },
                    {
                      id: "time",
                      label: "Sparse",
                      points: [{ id: "t2", label: "10:05", value: 99 }],
                    },
                  ]}
                />
              </section>

              <section data-test="meter-overflow">
                <Meter
                  label="Storage"
                  used={50}
                  capacity={100}
                  unit="GB"
                  categories={[
                    { id: "logs", label: "Logs", amount: 40 },
                    { id: "cache", label: "Cache", amount: 40 },
                  ]}
                />
              </section>

              <section data-test="meter-single-float">
                <Meter
                  label="Float residue"
                  used={1}
                  capacity={100}
                  unit="GB"
                  categories={[{ id: "only", label: "Only", amount: 49 }]}
                />
              </section>

              <section data-test="tree-cyclic">
                <Tree label="Cyclic files" items={cyclicNodes} defaultExpanded={["root", "child"]} />
              </section>

              <section data-test="detail-ink">
                <DetailInk
                  summary={<summary>Inspect</summary>}
                  onToggle={() => setDetailToggles((n) => n + 1)}
                  onFocusCapture={() => setDetailFocuses((n) => n + 1)}
                >
                  <button type="button">Inner action</button>
                </DetailInk>
                <output data-test="detail-toggles">{detailToggles}</output>
                <output data-test="detail-focuses">{detailFocuses}</output>
              </section>

              <section data-test="swatch-radio">
                <RadioGroup
                  label="Swatches"
                  presentation="swatches"
                  columns={4}
                  value={swatch}
                  onValueChange={setSwatch}
                  options={[
                    { id: "a", label: "A", color: "#c24740", accessibleLabel: "Red" },
                    { id: "b", label: "B", color: "#e27d31", accessibleLabel: "Orange" },
                  ]}
                />
              </section>

              <section data-test="diff-truncated-viewer">
                <DiffViewer diff={standalone252} />
              </section>

              <section data-test="dialog-safe">
                <button type="button" data-test="open-dlg" onClick={() => setDialogOpen(true)}>
                  Open dialog
                </button>
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen} title="Safe modal">
                  <p>Body</p>
                </Dialog>
              </section>
            </Yogurt>
          );
        }

        createRoot(document.getElementById("root")).render(<Harness />);
      `,
      resolveDir: process.cwd(),
      loader: "jsx",
    },
    bundle: true,
    write: false,
    format: "iife",
    alias: { "@openboa/yogurt": join(process.cwd(), "packages/web/dist/index.js") },
    define: { "process.env.NODE_ENV": '"production"' },
  });

  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div id="root"></div><script>${bundle.outputFiles[0].text}</script></body></html>`;
  const browser = await chromium.launch({
    channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });

  try {
    await page.setContent(html, { waitUntil: "load" });

    assert.equal(await page.locator('[data-test="compat-exports"]').textContent(), "ok");
    assert.deepEqual(JSON.parse(await page.locator('[data-test="optical-union"]').textContent()), {
      dotR: 1.9,
      plusOk: true,
      zeroOk: true,
    });
    const sourdoughStroke = await page
      .locator('[data-test="service-mark"] path')
      .first()
      .getAttribute("stroke-width");
    assert.equal(
      sourdoughStroke,
      "1.95",
      "Service mark plus cells must retain canonical 1.95 strokeWidth",
    );

    assert.equal(
      await page.locator('[data-test="diff-paths"]').textContent(),
      'old name.ts->new name.ts|plain.ts->quoted name.ts|dir with space/file.ts->dir with space/file.ts|esc\\"q.ts->esc\\"q.ts',
    );
    const cappedLines = Number(await page.locator('[data-test="diff-cap"]').textContent());
    assert.ok(
      cappedLines <= 25000 && cappedLines > 20000,
      `Expected bounded diff lines, got ${cappedLines}`,
    );
    assert.deepEqual(
      JSON.parse(await page.locator('[data-test="diff-standalone-last"]').textContent()),
      {
        count: 250,
        last: { oldPath: "file-249.ts", newPath: "file-249.ts", added: 1, lines: 3 },
      },
      "Capping standalone unified diffs at 250 files must not corrupt file #250",
    );
    const truncDiff = page.locator('[data-test="diff-truncated-viewer"]');
    assert.equal(await truncDiff.locator(".yg-diff-viewer").getAttribute("data-truncated"), "true");
    assert.match(
      await truncDiff.locator(".yg-diff-toolbar-meta").textContent(),
      /250\+ files \(partial preview\)/,
    );
    assert.match(
      await truncDiff.locator(".yg-reality-tray").textContent(),
      /Diff truncated — partial preview/,
    );
    assert.match(await truncDiff.locator(".yg-reality-tray").textContent(), /2 files omitted/);

    // 1. CalibratedVernier NaN value + step=0 safe fallback
    const vernier = page.locator('[data-test="vernier-nan"]');
    assert.equal((await vernier.locator(".yg-vernier-readout").textContent()).trim(), "0");
    await vernier.getByRole("button", { name: "Increase Safe dial" }).click();
    assert.equal((await vernier.locator(".yg-vernier-readout").textContent()).trim(), "1");
    await vernier.getByRole("slider").focus();
    await page.keyboard.press("ArrowRight");
    assert.equal((await vernier.locator(".yg-vernier-readout").textContent()).trim(), "2");

    // 2. GuardbandTray fractional step hygiene + max clamp + over-max directional step + NaN slots fallback
    const gb = page.locator('[data-test="guardband-frac"]');
    const gbInc = gb.getByRole("button", { name: "Increase Fractional guardband" });
    await gbInc.click();
    assert.equal(await page.locator('[data-test="gb-val"]').textContent(), "0.3");
    assert.equal(await gbInc.isDisabled(), true, "Increase must disable at safeMax");

    const overMax = page.locator('[data-test="guardband-overmax"]');
    assert.equal(
      await overMax.locator(".yg-guardband-slot").count(),
      16,
      "NaN slots must fall back to 16",
    );
    await overMax.getByRole("button", { name: "Decrease Over-max guardband" }).click();
    assert.equal(
      await page.locator('[data-test="gb-overmax-val"]').textContent(),
      "145",
      "Decreasing over-max GuardbandTray must step by -5, not cliff-jump to safeMax",
    );

    // 3. BudgetGuardband direct edit below minCeiling & fractional precision at used === max
    const budget = page.locator('[data-test="budget-guard"]');
    await budget.locator(".yg-vernier-readout").click();
    const editInput = budget.getByRole("textbox", { name: "Edit Token cap ceiling" });
    await editInput.fill("90");
    await editInput.press("Enter");
    assert.equal(await page.locator('[data-test="budget-calls"]').textContent(), "");
    await budget.getByRole("button", { name: "Increase Token cap ceiling" }).click();
    assert.equal(await page.locator('[data-test="budget-calls"]').textContent(), "110");
    assert.equal(
      await page.locator('[data-test="budget-frac"] .yg-vernier-readout').isDisabled(),
      false,
      "Fractional BudgetGuardband at used=0.3 max=0.3 step=0.1 must stay enabled",
    );

    // 4. Composer context chips render exact counts < 1000 and smooth 999.6 -> 1k boundary
    const chipsText = await page.locator('[data-test="composer-chips"]').textContent();
    assert.match(chipsText, /Small note42/);
    assert.match(chipsText, /Boundary1k/);
    assert.doesNotMatch(chipsText, /0k|1000/);
    assert.match(chipsText, /Large spec1\.5k/);

    // 5. Link auto-merges noopener noreferrer case-insensitively on _blank / _BLANK
    const linkRels = await page
      .locator('[data-test="links"] a')
      .evaluateAll((els) => els.map((el) => el.getAttribute("rel")));
    assert.equal(linkRels[0], "noopener noreferrer");
    assert.equal(linkRels[1], "NoOpener external noreferrer");

    // 6. Legend clamps non-positive / NaN seriesIndex to 1
    const seriesAttrs = await page
      .locator('[data-test="legends"] .yg-legend')
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-series")));
    assert.deepEqual(seriesAttrs, ["1", "1", "1"]);

    // 7. Chart aligns BOTH SVG plot dots and multi-series table rows by point.id without id="time" collision
    const dotXs = await page
      .locator('[data-test="chart-aligned"] svg g[data-series]')
      .evaluateAll((groups) =>
        groups.map((g) => [...g.querySelectorAll("circle")].map((c) => c.getAttribute("cx"))),
      );
    assert.equal(
      dotXs[1][0],
      dotXs[0][1],
      "Sparse series t2 SVG dot must align horizontally with Primary series t2 dot",
    );
    await page.locator('[data-test="chart-aligned"] summary').click();
    const chartCells = await page
      .locator('[data-test="chart-aligned"] tbody tr')
      .evaluateAll((rows) =>
        rows.map((row) => [...row.querySelectorAll("td")].map((td) => td.textContent?.trim())),
      );
    assert.deepEqual(chartCells, [
      ["10:00", "10", "No reading"],
      ["10:05", "20", "99"],
    ]);

    // 8. Meter proportional scaling + zero IEEE-754 ghost segment + single-category tone
    const meterSizes = await page
      .locator('[data-test="meter-overflow"] .yg-storage-bar > span')
      .evaluateAll((els) => els.map((el) => el.style.getPropertyValue("--yg-storage-size")));
    assert.deepEqual(meterSizes, ["25%", "25%"]);
    const singleBars = await page
      .locator('[data-test="meter-single-float"] .yg-storage-bar > span')
      .evaluateAll((els) =>
        els.map((el) => ({
          tone: el.getAttribute("data-tone"),
          size: el.style.getPropertyValue("--yg-storage-size"),
        })),
      );
    assert.deepEqual(singleBars, [{ tone: "0", size: "1%" }]);

    // 9. Tree cycle & depth guard renders without stack overflow
    const treeItems = await page.locator('[data-test="tree-cyclic"] .yg-tree-item').count();
    assert.ok(treeItems >= 2 && treeItems < 38, `Expected depth-bounded tree, got ${treeItems}`);

    // 10. DetailInk chains caller onToggle and onFocusCapture
    await page.locator('[data-test="detail-ink"] summary').click();
    await page.waitForFunction(
      () => Number(document.querySelector('[data-test="detail-toggles"]')?.textContent) >= 1,
    );
    await page.locator('[data-test="detail-ink"] button').focus();
    assert.ok(Number(await page.locator('[data-test="detail-toggles"]').textContent()) >= 1);
    assert.ok(Number(await page.locator('[data-test="detail-focuses"]').textContent()) >= 1);

    // 11. RadioGroup swatches resolves 4 computed grid tracks via --yg-radio-columns (zero inline gridTemplateColumns)
    const swatchStyle = await page
      .locator('[data-test="swatch-radio"] .yg-swatch-list')
      .evaluate((el) => ({
        varCols: el.style.getPropertyValue("--yg-radio-columns"),
        inlineGrid: el.style.gridTemplateColumns,
        computedTrackCount: getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length,
      }));
    assert.equal(swatchStyle.varCols, "4");
    assert.equal(swatchStyle.inlineGrid, "");
    assert.equal(
      swatchStyle.computedTrackCount,
      4,
      "Loaded CSS must resolve 4 swatch columns from --yg-radio-columns",
    );

    // 12. Dialog open/close works cleanly
    await page.locator('[data-test="open-dlg"]').click();
    await page.getByRole("dialog", { name: "Safe modal" }).waitFor({ state: "visible" });
    await page.keyboard.press("Escape");
    await page.getByRole("dialog", { name: "Safe modal" }).waitFor({ state: "hidden" });

    assert.deepEqual(errors, [], `Unexpected page errors: ${errors.join("; ")}`);
    console.log("SDK P2 invariants and module compatibility suite passed.");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
