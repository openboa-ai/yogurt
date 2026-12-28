const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { inlineCss, bundleFixture, launchBrowser } = require("./lib/browser-harness.cjs");

(async () => {
  const css = inlineCss();
  const fixture = readFileSync(join(__dirname, "fixtures/sdk-invariants.jsx"), "utf8");
  const bundle = bundleFixture(fixture, "sdk-invariants.jsx");
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div id="root"></div><script>${bundle}</script></body></html>`;
  const browser = await launchBrowser();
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

    // 1. CalibratedVernier NaN value displays honest unavailable state (no fake zero) + WAI-ARIA 1.2 slider attr + recovers cleanly
    const vernier = page.locator('[data-test="vernier-nan"]');
    assert.equal(await vernier.locator(".yg-vernier").getAttribute("data-unavailable"), "true");
    assert.equal((await vernier.locator(".yg-vernier-readout").textContent()).trim(), "—");
    assert.equal(await vernier.getByRole("slider").getAttribute("aria-valuenow"), "0");
    assert.equal(await vernier.getByRole("slider").getAttribute("aria-valuetext"), "Unavailable");
    assert.equal(
      await vernier.locator(".yg-vernier-needle").evaluate((el) => getComputedStyle(el).opacity),
      "0",
    );
    await vernier.getByRole("button", { name: "Increase Safe dial" }).click();
    assert.equal(await vernier.locator(".yg-vernier").getAttribute("data-unavailable"), null);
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

    // 4. Composer context chips render exact counts < 1000, smooth 999.6 -> 1k, and honest "—" for NaN/negative
    const chipsText = await page.locator('[data-test="composer-chips"]').textContent();
    assert.match(chipsText, /Small note42/);
    assert.match(chipsText, /Boundary1k/);
    assert.doesNotMatch(chipsText, /0k|1000|Unknown0|Negative0/);
    assert.match(chipsText, /Large spec1\.5k/);
    assert.match(chipsText, /Unknown—/);
    assert.match(chipsText, /Negative—/);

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

    // These examples must work without any guide CSS.
    const surface = page.locator('[data-test="public-surface"]');
    const title = surface.getByRole("heading", { level: 2, name: "Project overview" });
    assert.equal(await title.count(), 1);
    assert.equal(await surface.evaluate((node) => getComputedStyle(node).rowGap), "12px");
    assert.equal(
      await surface.getByRole("link").evaluate((node) => getComputedStyle(node).display),
      "block",
    );
    const dots = surface.locator(".yg-progress-segments");
    assert.equal(await dots.locator("> span").count(), 4);
    assert.match(
      await dots.evaluate((node) => getComputedStyle(node).maskImage),
      /^url\(.+\), url\(/,
    );
    const swatches = page.locator('[data-test="swatch-radio"]');
    await swatches.evaluate((node) => {
      node.style.inlineSize = "10rem";
    });
    await swatches.getByText("A", { exact: true }).waitFor({ state: "visible" });
    assert(await swatches.evaluate((node) => node.scrollWidth <= node.clientWidth));
    await swatches.evaluate((node) => {
      node.style.removeProperty("inline-size");
    });
    await swatches.getByText("A", { exact: true }).waitFor({ state: "hidden" });

    // 12. Sync ConfirmDialog with autoClose={false} stays repeatable without permanent lock
    await page.locator('[data-test="open-sync-confirm"]').click();
    const syncApply = page.getByRole("button", { name: "Apply sync" });
    await syncApply.waitFor({ state: "visible" });
    await syncApply.click();
    assert.equal(await page.locator('[data-test="sync-confirm-count"]').textContent(), "1");
    await syncApply.click();
    assert.equal(await page.locator('[data-test="sync-confirm-count"]').textContent(), "2");
    await page.keyboard.press("Escape");
    await syncApply.waitFor({ state: "hidden" });

    // 13. Dialog open/close works cleanly
    await page.locator('[data-test="open-dlg"]').click();
    await page.getByRole("dialog", { name: "Safe modal" }).waitFor({ state: "visible" });
    await page.keyboard.press("Escape");
    await page.getByRole("dialog", { name: "Safe modal" }).waitFor({ state: "hidden" });

    // 14. Badge aria-label forwarding + Progress/Skeleton NaN fallbacks
    const fb = page.locator('[data-test="feedback-nan"]');
    assert.equal(await fb.locator(".yg-badge").getAttribute("aria-label"), "3 unread");
    assert.equal(await fb.locator(".yg-progress-segments > span").count(), 16);
    assert.equal(await fb.locator(".yg-skeleton > span").count(), 2);

    // 15. Chart locale, custom emptyLabel, sparkline seriesList figcaption, and 150k-point sparkline safety
    const i18n = page.locator('[data-test="chart-i18n"]');
    const scaleTexts = await i18n
      .locator(".yg-chart")
      .first()
      .locator(".yg-chart-scale span")
      .allTextContents();
    assert.deepEqual(scaleTexts, ["2.400", "0"]);
    assert.match(
      await i18n.locator(".yg-chart").first().locator(".yg-chart-range").textContent(),
      /Pending/,
    );
    assert.equal(
      (await i18n.locator(".yg-chart").nth(1).locator(".yg-chart-empty").textContent()).trim(),
      "No telemetry",
    );
    assert.equal(
      (await i18n.locator(".yg-chart-sparkline figcaption").textContent()).trim(),
      "Multi sparkline — Alpha, Beta (ms)",
    );
    assert.ok(
      (await i18n.locator(".yg-metric-card .yg-metric-spark path").getAttribute("d"))?.startsWith(
        "M",
      ),
      "150k-point MetricCard sparkline must render without stack overflow",
    );

    // 16. MarkdownView bounds huge documents with HonestRealityTray + keyboard-scrollable table region
    const md = page.locator('[data-test="markdown-bounded"]');
    assert.equal(await md.locator(".yg-markdown").getAttribute("data-truncated"), "true");
    assert.match(
      await md.locator(".yg-reality-tray").textContent(),
      /Document truncated — partial preview/,
    );
    assert.equal(await md.locator(".yg-table-scroll").getAttribute("tabindex"), "0");

    // 17. HoldButton rapid double keyboard confirm executes strictly once
    const holdBtn = page.locator('[data-test="hold-lock"] button');
    await holdBtn.evaluate((btn) => {
      btn.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 0 }));
    });
    await holdBtn.evaluate((btn) => {
      btn.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 0 }));
      btn.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 0 }));
    });
    assert.equal(await page.locator('[data-test="hold-confirm-count"]').textContent(), "1");

    // 18. Expanding ActionMenu honors triggerEmphasis, align, checked, tone="danger", disabled danger color, separatorBefore, and keyboard focus
    const exp = page.locator('[data-test="expanding-menu-props"]');
    assert.equal(await exp.locator(".yg-action-menu-expanding").getAttribute("data-align"), "end");
    const expTrigger = exp.getByRole("button", { name: "Row actions" });
    assert.equal(await expTrigger.getAttribute("data-emphasis"), "quiet");
    assert.equal(await expTrigger.getAttribute("data-control-size"), null);
    await expTrigger.focus();
    await page.keyboard.press("ArrowDown");
    const checkedItem = exp.getByRole("menuitemcheckbox", { name: "Pin workspace" });
    assert.equal(await checkedItem.getAttribute("aria-checked"), "true");
    assert.equal(
      await checkedItem.evaluate((el) => el === document.activeElement),
      true,
      "ArrowDown must move roving focus onto menuitemcheckbox",
    );
    assert.equal(await exp.locator("hr.yg-menu-separator").count(), 1);
    const dangerItem = exp.getByRole("menuitem", { name: "Archive" });
    assert.equal(await dangerItem.getAttribute("data-tone"), "danger");
    const disabledDanger = exp.getByRole("menuitem", { name: "Purge locked" });
    const [activeDangerColor, disabledDangerColor] = await Promise.all([
      dangerItem.evaluate((el) => getComputedStyle(el).color),
      disabledDanger.evaluate((el) => getComputedStyle(el).color),
    ]);
    assert.notEqual(
      disabledDangerColor,
      activeDangerColor,
      "Disabled danger item must render disabled ink instead of danger red",
    );
    await dangerItem.click();
    assert.equal(await page.locator('[data-test="expanding-choice"]').textContent(), "archive");

    // 19. Combobox invalid, SegmentedControl/CoordinateRail name+help+error+compact field width+keyboard chaining, Select form+autoComplete
    const contracts = page.locator('[data-test="prop-contracts"]');
    assert.equal(
      await contracts.getByRole("combobox", { name: "Invalid combo" }).getAttribute("aria-invalid"),
      "true",
    );
    const defaultSeg = contracts.getByRole("radiogroup", { name: "Default channel" });
    assert.equal(await defaultSeg.getAttribute("aria-invalid"), "true");
    assert.ok((await defaultSeg.getAttribute("aria-describedby"))?.split(" ").length === 2);
    const segWidths = await defaultSeg.evaluate((el) => ({
      control: el.getBoundingClientRect().width,
      field: el.parentElement.getBoundingClientRect().width,
    }));
    assert.ok(
      segWidths.control < segWidths.field * 0.6,
      `Field-wrapped SegmentedControl must stay compact (got ${segWidths.control} vs ${segWidths.field})`,
    );

    const railGroup = contracts.getByRole("radiogroup", { name: "Rail channel" });
    assert.equal(await railGroup.getAttribute("aria-invalid"), "true");
    assert.ok((await railGroup.getAttribute("aria-describedby"))?.split(" ").length === 2);
    const railWidths = await railGroup.evaluate((el) => ({
      control: el.getBoundingClientRect().width,
      field: el.parentElement.getBoundingClientRect().width,
    }));
    assert.ok(
      railWidths.control < railWidths.field * 0.6,
      `Field-wrapped non-fullWidth CoordinateRail must stay compact (got ${railWidths.control} vs ${railWidths.field})`,
    );
    const railItems = railGroup.locator('[role="radio"]');
    await railItems.nth(1).click();
    assert.equal(await page.locator('[data-test="rail-value"]').textContent(), "r2");
    assert.equal(
      await page.locator('[data-test="rail-changes"]').textContent(),
      "1",
      "CoordinateRail click must fire onValueChange strictly once via SDKSegmentedControl",
    );
    await railItems.nth(1).focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.locator('[data-test="rail-value"]').textContent(), "r3");
    assert.equal(await page.locator('[data-test="rail-changes"]').textContent(), "2");
    await page.keyboard.press("End");
    assert.equal(
      await page.locator('[data-test="rail-changes"]').textContent(),
      "2",
      "Redundant End on already-selected last option must not re-fire onValueChange",
    );
    await page.keyboard.press("Home");
    assert.equal(await page.locator('[data-test="rail-value"]').textContent(), "r1");
    assert.equal(await page.locator('[data-test="rail-changes"]').textContent(), "3");
    await page.keyboard.press("End");
    assert.equal(await page.locator('[data-test="rail-value"]').textContent(), "r3");
    assert.equal(await page.locator('[data-test="rail-changes"]').textContent(), "4");

    const formData = await page.evaluate(() => {
      const form = document.querySelector('[data-test="seg-form"]');
      const data = new FormData(form);
      const extControl = document.querySelector('[name="ext_country"]');
      return {
        defaultChannel: data.get("default_channel"),
        railChannel: data.get("rail_channel"),
        extCountry: data.get("ext_country"),
        extAutoComplete: extControl?.getAttribute("autocomplete") ?? null,
      };
    });
    assert.deepEqual(formData, {
      defaultChannel: "a",
      railChannel: "r3",
      extCountry: "kr",
      extAutoComplete: "country",
    });

    assert.deepEqual(errors, [], `Unexpected page errors: ${errors.join("; ")}`);
    console.log("SDK P2 invariants and module compatibility suite passed.");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
