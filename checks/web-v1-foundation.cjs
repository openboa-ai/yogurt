const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { buildSync } = require("esbuild");
const { readFileSync } = require("node:fs");
const { dirname, join } = require("node:path");

function inlineCss(file) {
  return readFileSync(file, "utf8").replace(/^@import\s+"\.\/([^"]+)";$/gm, (_, imported) =>
    inlineCss(join(dirname(file), imported)),
  );
}

const css = inlineCss(join(process.cwd(), "design/styles/ui.css"));

const bundle = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    sourcefile: "v1-foundation-fixture.jsx",
    loader: "jsx",
    contents: `
      import React, { useState } from "react";
      import { createRoot } from "react-dom/client";
      import {
        Yogurt, Stack, Button, Card, Dialog, ConfirmDialog, Calendar, Tree,
        TextField, Slider, TokenInput, MetricCard, MetricValue, ToastViewport, createToaster,
      } from "./packages/web/dist/index.js";
      import {
        ActivityIsland, HoldButton, DiffViewer, MarkdownView,
      } from "./packages/web/dist/agent-kit.js";

      function App() {
        const [dialogOpen, setDialogOpen] = useState(false);
        const [confirmOpen, setConfirmOpen] = useState(false);
        const [confirmed, setConfirmed] = useState(0);
        const [date, setDate] = useState("2026-11-20");
        const [treeValue, setTreeValue] = useState(null);
        const [holdCount, setHoldCount] = useState(0);
        const [shouldReject, setShouldReject] = useState(false);
        const [toaster] = useState(() => createToaster());
        const [sliderVal, setSliderVal] = useState(40);
        const [tokens, setTokens] = useState([]);

        window.__v1 = {
          openDialog: () => setDialogOpen(true),
          openConfirm: () => setConfirmOpen(true),
          showToast: (msg) => toaster(msg),
          setReject: (v) => setShouldReject(v),
          resolveHold: () => { if (window.__resolveHold) window.__resolveHold(); },
        };

        return (
          <div>
            {["light", "dark"].map(appearance =>
              ["neutral", "paper", "mist"].map(material => (
                <Yogurt
                  key={appearance + "-" + material}
                  appearance={appearance}
                  material={material}
                  data-probe-matrix={appearance + "-" + material}
                >
                  {["z-groove", "z-recessed", "z-ground", "z-raised", "z-thumb", "z-overlay"].map(z => (
                    <div key={z} data-z={z} style={{ backgroundColor: "var(--yg-" + z + ")", height: 4 }} />
                  ))}
                  <div
                    data-brand-fill
                    style={{
                      backgroundColor: "var(--yg-brand)",
                      color: "var(--yg-brand-ink)",
                      borderColor: "var(--yg-on-brand)",
                    }}
                  >
                    Brand
                  </div>
                </Yogurt>
              ))
            )}

            {["compact", "default", "comfortable"].map(density => (
              <Yogurt key={density} appearance="light" density={density} data-probe-density={density}>
                <Button>Action</Button>
                <span className="yg-meta" data-meta>Meta 11px floor</span>
              </Yogurt>
            ))}

            <Yogurt appearance="light" contrast="standard" data-probe-contrast="standard">
              <Card title="Standard">Standard card</Card>
            </Yogurt>
            <Yogurt appearance="light" contrast="high" data-probe-contrast="high">
              <Card title="High">High contrast card</Card>
            </Yogurt>

            <Yogurt appearance="light" marketConvention="western" data-probe-market="western">
              <span data-up style={{ color: "var(--yg-delta-up)" }}>+4.2%</span>
              <span data-down style={{ color: "var(--yg-delta-down)" }}>−1.8%</span>
            </Yogurt>
            <Yogurt appearance="light" marketConvention="kr" data-probe-market="kr">
              <span data-up style={{ color: "var(--yg-delta-up)" }}>+4.2%</span>
              <span data-down style={{ color: "var(--yg-delta-down)" }}>−1.8%</span>
            </Yogurt>

            <Yogurt appearance="dark" data-probe-interactive>
              <div data-metrics>
                <MetricValue value={-142850.5} currency="USD" locale="en-US" />
                <MetricValue value={-2450000} currency="KRW" locale="ko-KR" />
                <MetricValue value={-1234.56} currency="EUR" locale="de-DE" />
                <MetricValue value={-0} locale="en-US" data-neg-zero />
                <MetricCard
                  label="일간 손익"
                  value={-2450000}
                  currency="KRW"
                  locale="ko-KR"
                  delta={-0.0135}
                  sparkline={[10, Number.NaN, 25, 18]}
                />
              </div>

              <div data-disabled-card>
                <Card title="Disabled surface check">
                  <TextField label="Read-only field" value="Locked" disabled />
                  <Slider label="Disabled slider" value={sliderVal} onValueChange={setSliderVal} disabled />
                  <TokenInput label="Tags" values={tokens} onValuesChange={setTokens} />
                  <output data-token-list>{tokens.join("|")}</output>
                </Card>
              </div>

              <div data-tw-check>
                <Button className="tw-pad-override">Tailwind Utility Test</Button>
              </div>

              <div data-hold-area>
                <HoldButton
                  label="Hold to execute"
                  durationMs={250}
                  onConfirm={() => new Promise((resolve, reject) => {
                    window.__resolveHold = () => {
                      if (shouldReject) reject(new Error("Denied"));
                      else { setHoldCount(c => c + 1); resolve(); }
                    };
                  })}
                />
                <output data-hold-count>{holdCount}</output>
              </div>

              <Stack data-island-stack>
                <ActivityIsland label="Live agent" summary="1 active" tone="brand" pulse>
                  <p>Working on Yogurt 1.0 verification</p>
                </ActivityIsland>
              </Stack>

              <ToastViewport toaster={toaster} />

              <Dialog open={dialogOpen} onOpenChange={setDialogOpen} title="Modal stage">
                <p>Dialog content inside Top Layer.</p>
              </Dialog>

              <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                decision={{
                  id: "d1",
                  revision: "1",
                  title: "Delete workspace archive?",
                  consequence: "Archived files cannot be recovered.",
                  confirmLabel: "Delete archive",
                  available: true,
                }}
                onConfirm={() => setConfirmed(c => c + 1)}
              />
              <output data-confirm-count>{confirmed}</output>

              <Calendar label="Schedule" value={date} onValueChange={setDate} />
              <output data-cal-value>{date}</output>

              <Tree
                label="Files"
                value={treeValue}
                onValueChange={setTreeValue}
                defaultExpanded={["docs"]}
                items={[
                  { id: "docs", label: "docs", children: [{ id: "spec", label: "spec.md" }] },
                  { id: "tokens", label: "tokens", children: [{ id: "ui", label: "ui.json" }] },
                ]}
              />
              <output data-tree-value>{treeValue ?? ""}</output>

              <DiffViewer
                diff={[
                  "--- a/ui.json",
                  "+++ b/ui.json",
                  "@@ -1,1 +1,1 @@",
                  "-old line",
                  "+new line",
                  "--- a/second.ts",
                  "+++ b/second.ts",
                  "@@ -1,1 +1,1 @@",
                  "-alpha",
                  "+beta",
                  "diff --git a/logo.png b/logo.png",
                  "Binary files a/logo.png and b/logo.png differ",
                  "",
                ].join("\\n")}
              />

              <MarkdownView
                content={"# \\n## Heading One\\n\\n##### Deep Heading\\n\\n[safe](https://openboa.ai), [rel](/docs/tokens), [hash](#sec), [blocked](javascript:alert(1)) and [obf](java\\tscript:alert(2))"}
              />
            </Yogurt>
          </div>
        );
      }

      createRoot(document.getElementById("root")).render(<App />);
    `,
  },
  bundle: true,
  write: false,
  format: "iife",
  platform: "browser",
  jsx: "automatic",
  logOverride: { "ignored-bare-import": "silent" },
  define: { "process.env.NODE_ENV": '"production"' },
}).outputFiles[0].text;

function parseRgb(str) {
  const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  assert(m, `Expected rgb color, got ${str}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}
function relLuma([r, g, b]) {
  const lin = (c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.setContent(`<!doctype html><html><head><style>
      @layer theme, base, ui-sdk, components, utilities;
      @layer base { button { padding: 0; border: 0; } }
      ${css}
      @layer utilities { .tw-pad-override { padding-top: 24px; } }
    </style></head><body><div id="root"></div></body></html>`);
    await page.addScriptTag({ content: bundle });
    await page.locator("[data-probe-interactive]").waitFor();

    // 1. Bidirectional Z-axis monotonicity + unified brand #2B729B across 3 materials x 2 appearances
    const matrix = await page.evaluate(() => {
      const out = {};
      for (const root of document.querySelectorAll("[data-probe-matrix]")) {
        const key = root.getAttribute("data-probe-matrix");
        const z = {};
        for (const el of root.querySelectorAll("[data-z]")) {
          z[el.getAttribute("data-z")] = getComputedStyle(el).backgroundColor;
        }
        const b = root.querySelector("[data-brand-fill]");
        out[key] = {
          z,
          brandFill: getComputedStyle(b).backgroundColor,
          brandInk: getComputedStyle(b).color,
          onBrand: getComputedStyle(b).borderTopColor,
          wordBreak: getComputedStyle(root).wordBreak,
          overflowWrap: getComputedStyle(root).overflowWrap,
        };
      }
      return out;
    });
    for (const [key, data] of Object.entries(matrix)) {
      const [mode] = key.split("-");
      assert.equal(data.wordBreak, "keep-all", `${key} must enforce word-break: keep-all`);
      assert.equal(
        data.overflowWrap,
        "break-word",
        `${key} must enforce overflow-wrap: break-word`,
      );
      assert.equal(
        data.brandFill,
        "rgb(226, 125, 49)",
        `${key} --yg-brand must be unified Matte Orange #E27D31`,
      );
      assert.equal(
        data.onBrand,
        "rgb(26, 26, 24)",
        `${key} --yg-on-brand must lock to Matte Charcoal ink #1A1A18`,
      );
      if (mode === "light") {
        assert.equal(data.brandInk, "rgb(153, 74, 16)", `${key} Day --yg-brand-ink (#994A10)`);
      } else {
        assert.equal(data.brandInk, "rgb(226, 125, 49)", `${key} Night --yg-brand-ink (#E27D31)`);
      }
      const l = Object.fromEntries(
        Object.entries(data.z).map(([k, v]) => [k, relLuma(parseRgb(v))]),
      );
      assert(l["z-groove"] < l["z-recessed"], `${key} z-groove < z-recessed`);
      assert(l["z-recessed"] < l["z-ground"], `${key} z-recessed < z-ground`);
      assert(l["z-ground"] < l["z-raised"], `${key} z-ground < z-raised`);
      assert(l["z-raised"] < l["z-thumb"], `${key} z-raised < z-thumb`);
      if (mode === "dark") {
        assert(l["z-thumb"] < l["z-overlay"], `${key} Dark z-thumb < z-overlay`);
      } else {
        assert.equal(l["z-thumb"], l["z-overlay"], `${key} Light z-thumb === z-overlay`);
      }
    }

    // Distinct computed ground colors across neutral, paper, and mist in both appearances
    assert.notEqual(
      matrix["light-neutral"].z["z-ground"],
      matrix["light-paper"].z["z-ground"],
      "Light paper must differ from neutral",
    );
    assert.notEqual(
      matrix["light-neutral"].z["z-ground"],
      matrix["light-mist"].z["z-ground"],
      "Light mist must differ from neutral",
    );
    assert.notEqual(
      matrix["dark-neutral"].z["z-ground"],
      matrix["dark-paper"].z["z-ground"],
      "Dark paper must differ from neutral",
    );
    assert.notEqual(
      matrix["dark-neutral"].z["z-ground"],
      matrix["dark-mist"].z["z-ground"],
      "Dark mist must differ from neutral",
    );

    // 2. Orthogonal Density axis + 11px integer floor
    const densities = await page.evaluate(() => {
      const out = {};
      for (const root of document.querySelectorAll("[data-probe-density]")) {
        const d = root.getAttribute("data-probe-density");
        const btn = root.querySelector("button");
        const meta = root.querySelector("[data-meta]");
        out[d] = {
          btnHeight: btn.getBoundingClientRect().height,
          metaFontPx: parseFloat(getComputedStyle(meta).fontSize),
        };
      }
      return out;
    });
    assert(
      densities.compact.btnHeight < densities.default.btnHeight,
      `compact (${densities.compact.btnHeight}) < default (${densities.default.btnHeight})`,
    );
    assert(
      densities.default.btnHeight < densities.comfortable.btnHeight,
      `default (${densities.default.btnHeight}) < comfortable (${densities.comfortable.btnHeight})`,
    );
    assert(
      densities.compact.metaFontPx >= 11,
      `compact font floor >= 11px (got ${densities.compact.metaFontPx})`,
    );

    // 3. High Contrast axis
    const contrastWidths = await page.evaluate(() => ({
      standard: getComputedStyle(
        document.querySelector('[data-probe-contrast="standard"] .yg-card'),
      ).borderTopWidth,
      high: getComputedStyle(document.querySelector('[data-probe-contrast="high"] .yg-card'))
        .borderTopWidth,
    }));
    assert.notEqual(
      contrastWidths.standard,
      contrastWidths.high,
      "High contrast must restore stronger card border",
    );

    // 4. Market convention polarity flip (Western vs KR)
    const markets = await page.evaluate(() => ({
      westernUp: getComputedStyle(document.querySelector('[data-probe-market="western"] [data-up]'))
        .color,
      westernDown: getComputedStyle(
        document.querySelector('[data-probe-market="western"] [data-down]'),
      ).color,
      krUp: getComputedStyle(document.querySelector('[data-probe-market="kr"] [data-up]')).color,
      krDown: getComputedStyle(document.querySelector('[data-probe-market="kr"] [data-down]'))
        .color,
    }));
    assert.notEqual(markets.westernUp, markets.krUp, "KR delta-up must differ from Western green");
    assert.notEqual(
      markets.westernDown,
      markets.krDown,
      "KR delta-down must differ from Western red",
    );

    // 5. Typography: U+2212 minus sign, zero negative-zero leak, finite sparkline, & tabular-nums
    const metricTexts = await page.locator("[data-metrics] .yg-metric-value").allTextContents();
    for (const txt of metricTexts.filter((_, idx) => idx !== 3)) {
      assert(txt.includes("\u2212"), `MetricValue must use U+2212 minus sign: ${txt}`);
      assert(!txt.includes("-"), `MetricValue must not leak ASCII hyphen: ${txt}`);
    }
    assert.equal(
      metricTexts[3],
      "0",
      `MetricValue(-0) must normalize to "0" (got ${metricTexts[3]})`,
    );
    const sparkD = await page.locator("[data-metrics] .yg-metric-spark path").getAttribute("d");
    assert(
      sparkD && !sparkD.includes("NaN"),
      `MetricCard sparkline must skip non-finite values (got ${sparkD})`,
    );
    const tabNums = await page
      .locator("[data-metrics] .yg-metric-value")
      .first()
      .evaluate((el) => getComputedStyle(el).fontVariantNumeric);
    assert(
      tabNums.includes("tabular-nums"),
      `MetricValue must enforce tabular-nums (got ${tabNums})`,
    );

    // 5b. Disabled surface visibility, zero opacity haze, and Tailwind v4 layer compatibility
    const stateCheck = await page.evaluate(() => {
      const wrap = document.querySelector("[data-disabled-card]");
      const card = wrap.querySelector(".yg-card");
      const input = wrap.querySelector(".yg-input");
      const sliderBody = wrap.querySelector(".yg-value-slider-body");
      const twBtn = document.querySelector(".tw-pad-override");
      const island = document.querySelector(".yg-activity-island-trigger");
      return {
        cardBg: getComputedStyle(card).backgroundColor,
        disabledInputBg: getComputedStyle(input).backgroundColor,
        sliderOpacity: getComputedStyle(sliderBody).opacity,
        twPaddingTop: getComputedStyle(twBtn).paddingTop,
        islandWidth: island.getBoundingClientRect().width,
        islandNestedStatus: island.querySelectorAll('[role="status"]').length,
      };
    });
    assert.notEqual(
      stateCheck.cardBg,
      stateCheck.disabledInputBg,
      `Disabled TextField must remain distinct on Card (${stateCheck.disabledInputBg})`,
    );
    assert.equal(
      stateCheck.sliderOpacity,
      "1",
      `Disabled Slider must not use opacity haze (got ${stateCheck.sliderOpacity})`,
    );
    assert.equal(
      stateCheck.twPaddingTop,
      "24px",
      `Tailwind @layer utilities must beat Yogurt @layer components.yg (got ${stateCheck.twPaddingTop})`,
    );
    assert(
      stateCheck.islandWidth < 360,
      `ActivityIsland trigger must stay pill-sized inside Stack (got ${stateCheck.islandWidth}px)`,
    );
    assert.equal(
      stateCheck.islandNestedStatus,
      0,
      "ActivityIsland button must not nest role=status live region",
    );

    // 5c. TokenInput deduplication on intra-batch duplicates
    const tokenEditor = page.locator("[data-disabled-card] .yg-token-editor");
    await tokenEditor.fill("alpha, alpha, beta,");
    assert.equal(await page.locator("[data-token-list]").textContent(), "alpha|beta");
    const replay = await tokenEditor.evaluate((editor) => {
      const chips = [...editor.querySelectorAll(".yg-token-chip")];
      const sweeps = () =>
        editor.getAnimations({ subtree: true }).filter((a) => a.transitionProperty === "--yg-pass");
      for (const animation of sweeps()) animation.finish();
      editor.blur();
      editor.getBoundingClientRect();
      editor.focus();
      return { count: chips.length, passes: sweeps().length };
    });
    assert.deepEqual(replay, { count: 2, passes: 0 }, "Focus must not animate existing tokens");

    // 5d. OS prefers-contrast: more propagates on paper and mist (not overridden by material specificity)
    await page.emulateMedia({ contrast: "more" });
    const paperContrastBorder = await page.evaluate(() =>
      getComputedStyle(document.querySelector('[data-probe-matrix="light-paper"]'))
        .getPropertyValue("--yg-border-chrome")
        .trim(),
    );
    assert(
      paperContrastBorder.includes("0.42"),
      `OS prefers-contrast: more must boost paper border-chrome to 0.42 (got ${paperContrastBorder})`,
    );
    await page.emulateMedia({ contrast: "no-preference" });

    // 6. Top Layer stacking: ToastViewport + ActivityIsland above an open modal <dialog>
    await page.evaluate(() => {
      window.__v1.openDialog();
      window.__v1.showToast("Saved above modal");
    });
    const dialogVisible = await page.locator("dialog[open]").isVisible();
    assert.equal(dialogVisible, true, "Modal dialog must be open");
    await page.locator(".yg-toast-viewport .yg-sdk-toast").first().waitFor({ state: "visible" });
    await page.keyboard.press("Escape");

    // ActivityIsland Top Layer popover
    const islandTrigger = page.locator(".yg-activity-island-trigger");
    await islandTrigger.click();
    const islandOpen = await page
      .locator(".yg-activity-island-panel")
      .evaluate((el) => el.matches(":popover-open"));
    assert.equal(islandOpen, true, "ActivityIsland must open in Top Layer popover");
    await page.keyboard.press("Escape");

    // 7. ConfirmDialog: role="alertdialog", focus lands on Cancel, backdrop click does not close
    await page.evaluate(() => window.__v1.openConfirm());
    const alertDialog = page.locator('[role="alertdialog"]');
    await alertDialog.waitFor({ state: "visible" });
    const focusedText = await page.evaluate(() => document.activeElement?.textContent?.trim());
    assert.equal(
      focusedText,
      "Cancel",
      `ConfirmDialog initial focus must land on Cancel (got ${focusedText})`,
    );
    await page.mouse.click(5, 5);
    assert.equal(
      await alertDialog.isVisible(),
      true,
      "Clicking outside ConfirmDialog must not dismiss destructive prompt",
    );
    await page.getByRole("button", { name: "Cancel" }).click();
    await alertDialog.waitFor({ state: "hidden", timeout: 1500 });

    // 8. Async-safe HoldButton: early release cancels, full hold waits in pending until promise resolves, rejection enters error
    const holdBtn = page.locator("[data-hold-area] button");
    const box = await holdBtn.boundingBox();
    // Early release (80ms < 250ms)
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(80);
    await page.mouse.up();
    assert.equal(
      await page.locator("[data-hold-count]").textContent(),
      "0",
      "Early release must not fire onConfirm",
    );

    // Full hold -> pending -> resolve -> done
    await page.mouse.down();
    await page.waitForTimeout(320);
    await page.mouse.up();
    assert.equal(
      await holdBtn.getAttribute("data-phase"),
      "pending",
      "HoldButton must stay pending until promise resolves",
    );
    assert.equal(
      await page.locator("[data-hold-count]").textContent(),
      "0",
      "Count must not increment before promise resolves",
    );
    await page.evaluate(() => window.__v1.resolveHold());
    await page.waitForTimeout(40);
    assert.equal(
      await page.locator("[data-hold-count]").textContent(),
      "1",
      "Count increments after promise resolves",
    );
    assert.equal(await holdBtn.getAttribute("data-phase"), "done");

    // Wait for done reset then verify error recovery
    await page.waitForFunction(
      () =>
        document.querySelector("[data-hold-area] button")?.getAttribute("data-phase") === "idle",
    );
    await page.evaluate(() => window.__v1.setReject(true));
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(320);
    await page.mouse.up();
    await page.evaluate(() => window.__v1.resolveHold());
    await page.waitForTimeout(40);
    assert.equal(
      await holdBtn.getAttribute("data-phase"),
      "error",
      "Rejected onConfirm must enter error phase",
    );

    // 9. Calendar (@ui-sdk/react/calendar) selection
    const day25 = page.locator(".yg-calendar-day", { hasText: /^25$/ }).first();
    await day25.click();
    assert.equal(await page.locator("[data-cal-value]").textContent(), "2026-11-25");

    // 10. Tree (@ui-sdk/react/tree) selection
    await page.locator(".yg-tree-row", { hasText: "spec.md" }).click();
    assert.equal(await page.locator("[data-tree-value]").textContent(), "spec");

    // 11. DiffViewer multi-file + binary + zero trailing phantom line + Split single full-width hunk
    assert.equal(
      await page.locator(".yg-diff-file").count(),
      3,
      "DiffViewer must separate 2 standalone files + 1 binary file",
    );
    assert.equal(await page.locator(".yg-diff-empty-notice").textContent(), "Binary file changed.");
    const firstFileLines = await page
      .locator(".yg-diff-file")
      .first()
      .locator(".yg-diff-line")
      .count();
    assert.equal(
      firstFileLines,
      3,
      `Unified diff must not append phantom trailing line (got ${firstFileLines})`,
    );
    await page.getByRole("radio", { name: "Split" }).click();
    assert.equal(
      await page.locator(".yg-diff-split-table").first().isVisible(),
      true,
      "DiffViewer must switch to Split mode",
    );
    const firstSplitHunks = await page
      .locator(".yg-diff-file")
      .first()
      .locator(".yg-diff-split-hunk")
      .count();
    assert.equal(
      firstSplitHunks,
      1,
      "Split mode must render one full-width hunk header, not duplicated side-by-side",
    );

    // 12. MarkdownView safe link filtering, H5 support, and zero hang on trailing-space "# "
    const safeHref = await page.locator(".yg-markdown a", { hasText: "safe" }).getAttribute("href");
    assert.equal(safeHref, "https://openboa.ai");
    const relHref = await page.locator(".yg-markdown a", { hasText: "rel" }).getAttribute("href");
    assert.equal(relHref, "/docs/tokens");
    const hashHref = await page.locator(".yg-markdown a", { hasText: "hash" }).getAttribute("href");
    assert.equal(hashHref, "#sec");
    assert.equal(await page.locator(".yg-markdown h5").textContent(), "Deep Heading");
    const blockedCount = await page.locator('.yg-markdown a[href*="script:"]').count();
    assert.equal(
      blockedCount,
      0,
      "MarkdownView must never render javascript: or control-char obfuscated hrefs",
    );

    assert.deepEqual(errors, [], `Unexpected page errors: ${errors.join("; ")}`);
    console.log(
      "Yogurt 1.0 foundation browser verification passed (12/12 real-browser invariants).",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
