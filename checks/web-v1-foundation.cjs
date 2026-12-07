const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { buildSync } = require("esbuild");
const { readFileSync } = require("node:fs");
const { dirname, join } = require("node:path");

function inlineCss(file) {
  return readFileSync(file, "utf8").replace(
    /^@import\s+"\.\/([^"]+)";$/gm,
    (_, imported) => inlineCss(join(dirname(file), imported)),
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
        Yogurt, Button, Card, Dialog, ConfirmDialog, Calendar, Tree,
        MetricCard, MetricValue, ToastStack,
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
        const [holdResolver, setHoldResolver] = useState(null);
        const [toasts, setToasts] = useState([]);

        window.__v1 = {
          openDialog: () => setDialogOpen(true),
          openConfirm: () => setConfirmOpen(true),
          showToast: (msg) => setToasts([{ id: "t1", message: msg, tone: "success" }]),
          setReject: (v) => setShouldReject(v),
          resolveHold: () => { if (window.__resolveHold) window.__resolveHold(); },
        };

        return (
          <div>
            {["light", "dark"].map(appearance =>
              ["neutral", "paper", "mist"].map(surface => (
                <Yogurt
                  key={appearance + "-" + surface}
                  appearance={appearance}
                  surface={surface}
                  data-probe-matrix={appearance + "-" + surface}
                >
                  {["z-groove", "z-recessed", "z-ground", "z-raised", "z-thumb", "z-overlay"].map(z => (
                    <div key={z} data-z={z} style={{ backgroundColor: "var(--yg-" + z + ")", height: 4 }} />
                  ))}
                  <div data-brand-fill style={{ backgroundColor: "var(--yg-brand)", color: "var(--yg-brand-ink)" }}>Brand</div>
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
                <MetricCard label="일간 손익" value={-2450000} currency="KRW" locale="ko-KR" delta={-0.0135} />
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

              <ActivityIsland label="Live agent" summary="1 active" tone="brand" pulse>
                <p>Working on Yogurt 1.0 verification</p>
              </ActivityIsland>

              <ToastStack topLayer items={toasts} onDismiss={() => setToasts([])} />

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
                title="ui.json"
                diff={[
                  "--- a/ui.json",
                  "+++ b/ui.json",
                  "@@ -1,2 +1,2 @@",
                  "-old line",
                  "+new line",
                ].join("\\n")}
              />

              <MarkdownView
                content={"## Heading One\\n\\n[safe](https://openboa.ai) and [blocked](javascript:alert(1))"}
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
    await page.setContent(`<!doctype html><html><head><style>${css}</style></head><body><div id="root"></div></body></html>`);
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
          wordBreak: getComputedStyle(root).wordBreak,
          overflowWrap: getComputedStyle(root).overflowWrap,
        };
      }
      return out;
    });
    for (const [key, data] of Object.entries(matrix)) {
      const [mode] = key.split("-");
      assert.equal(data.wordBreak, "keep-all", `${key} must enforce word-break: keep-all`);
      assert.equal(data.overflowWrap, "break-word", `${key} must enforce overflow-wrap: break-word`);
      assert.equal(data.brandFill, "rgb(43, 114, 155)", `${key} --yg-brand must be unified #2B729B`);
      if (mode === "light") {
        assert.equal(data.brandInk, "rgb(43, 114, 155)", `${key} Light --yg-brand-ink`);
      } else {
        assert.equal(data.brandInk, "rgb(121, 179, 214)", `${key} Dark --yg-brand-ink (#79B3D6)`);
      }
      const l = Object.fromEntries(Object.entries(data.z).map(([k, v]) => [k, relLuma(parseRgb(v))]));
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
    assert(densities.compact.btnHeight < densities.default.btnHeight, `compact (${densities.compact.btnHeight}) < default (${densities.default.btnHeight})`);
    assert(densities.default.btnHeight < densities.comfortable.btnHeight, `default (${densities.default.btnHeight}) < comfortable (${densities.comfortable.btnHeight})`);
    assert(densities.compact.metaFontPx >= 11, `compact font floor >= 11px (got ${densities.compact.metaFontPx})`);

    // 3. High Contrast axis
    const contrastWidths = await page.evaluate(() => ({
      standard: getComputedStyle(document.querySelector('[data-probe-contrast="standard"] .yg-card')).borderTopWidth,
      high: getComputedStyle(document.querySelector('[data-probe-contrast="high"] .yg-card')).borderTopWidth,
    }));
    assert.notEqual(contrastWidths.standard, contrastWidths.high, "High contrast must restore stronger card border");

    // 4. Market convention polarity flip (Western vs KR)
    const markets = await page.evaluate(() => ({
      westernUp: getComputedStyle(document.querySelector('[data-probe-market="western"] [data-up]')).color,
      westernDown: getComputedStyle(document.querySelector('[data-probe-market="western"] [data-down]')).color,
      krUp: getComputedStyle(document.querySelector('[data-probe-market="kr"] [data-up]')).color,
      krDown: getComputedStyle(document.querySelector('[data-probe-market="kr"] [data-down]')).color,
    }));
    assert.notEqual(markets.westernUp, markets.krUp, "KR delta-up must differ from Western green");
    assert.notEqual(markets.westernDown, markets.krDown, "KR delta-down must differ from Western red");

    // 5. Typography: U+2212 minus sign & tabular-nums across locales
    const metricTexts = await page.locator("[data-metrics] .yg-metric-value").allTextContents();
    for (const txt of metricTexts) {
      assert(txt.includes("\u2212"), `MetricValue must use U+2212 minus sign: ${txt}`);
      assert(!txt.includes("-"), `MetricValue must not leak ASCII hyphen: ${txt}`);
    }
    const tabNums = await page.locator("[data-metrics] .yg-metric-value").first().evaluate(
      (el) => getComputedStyle(el).fontVariantNumeric,
    );
    assert(tabNums.includes("tabular-nums"), `MetricValue must enforce tabular-nums (got ${tabNums})`);

    // 6. Top Layer stacking: ToastStack(topLayer) + ActivityIsland above an open modal <dialog>
    await page.evaluate(() => {
      window.__v1.openDialog();
      window.__v1.showToast("Saved above modal");
    });
    const dialogVisible = await page.locator("dialog[open]").isVisible();
    assert.equal(dialogVisible, true, "Modal dialog must be open");
    const toastPopover = page.locator(".yg-toast-stack[popover]");
    const toastInTopLayer = await toastPopover.evaluate((el) => el.matches(":popover-open"));
    assert.equal(toastInTopLayer, true, "ToastStack(topLayer) must be open in browser Top Layer above modal dialog");
    await page.keyboard.press("Escape");

    // ActivityIsland Top Layer popover
    const islandTrigger = page.locator(".yg-activity-island-trigger");
    await islandTrigger.click();
    const islandOpen = await page.locator(".yg-activity-island-panel").evaluate((el) => el.matches(":popover-open"));
    assert.equal(islandOpen, true, "ActivityIsland must open in Top Layer popover");
    await page.keyboard.press("Escape");

    // 7. ConfirmDialog: role="alertdialog", focus lands on Cancel, backdrop click does not close
    await page.evaluate(() => window.__v1.openConfirm());
    const alertDialog = page.locator('[role="alertdialog"]');
    await alertDialog.waitFor({ state: "visible" });
    const focusedText = await page.evaluate(() => document.activeElement?.textContent?.trim());
    assert.equal(focusedText, "Cancel", `ConfirmDialog initial focus must land on Cancel (got ${focusedText})`);
    await page.mouse.click(5, 5);
    assert.equal(await alertDialog.isVisible(), true, "Clicking outside ConfirmDialog must not dismiss destructive prompt");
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
    assert.equal(await page.locator("[data-hold-count]").textContent(), "0", "Early release must not fire onConfirm");

    // Full hold -> pending -> resolve -> done
    await page.mouse.down();
    await page.waitForTimeout(320);
    await page.mouse.up();
    assert.equal(await holdBtn.getAttribute("data-phase"), "pending", "HoldButton must stay pending until promise resolves");
    assert.equal(await page.locator("[data-hold-count]").textContent(), "0", "Count must not increment before promise resolves");
    await page.evaluate(() => window.__v1.resolveHold());
    await page.waitForTimeout(40);
    assert.equal(await page.locator("[data-hold-count]").textContent(), "1", "Count increments after promise resolves");
    assert.equal(await holdBtn.getAttribute("data-phase"), "done");

    // Wait for done reset then verify error recovery
    await page.waitForFunction(() => document.querySelector("[data-hold-area] button")?.getAttribute("data-phase") === "idle");
    await page.evaluate(() => window.__v1.setReject(true));
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(320);
    await page.mouse.up();
    await page.evaluate(() => window.__v1.resolveHold());
    await page.waitForTimeout(40);
    assert.equal(await holdBtn.getAttribute("data-phase"), "error", "Rejected onConfirm must enter error phase");

    // 9. Calendar (@ui-sdk/react/calendar) selection
    const day25 = page.locator(".yg-calendar-day", { hasText: /^25$/ }).first();
    await day25.click();
    assert.equal(await page.locator("[data-cal-value]").textContent(), "2026-11-25");

    // 10. Tree (@ui-sdk/react/tree) selection
    await page.locator(".yg-tree-row", { hasText: "spec.md" }).click();
    assert.equal(await page.locator("[data-tree-value]").textContent(), "spec");

    // 11. DiffViewer mode toggle (Unified -> Split)
    await page.getByRole("radio", { name: "Split" }).click();
    assert.equal(await page.locator(".yg-diff-split-table").isVisible(), true, "DiffViewer must switch to Split mode");

    // 12. MarkdownView safe link filtering
    const safeHref = await page.locator(".yg-markdown a", { hasText: "safe" }).getAttribute("href");
    assert.equal(safeHref, "https://openboa.ai");
    const blockedCount = await page.locator('.yg-markdown a[href^="javascript:"]').count();
    assert.equal(blockedCount, 0, "MarkdownView must never render javascript: hrefs");

    assert.deepEqual(errors, [], `Unexpected page errors: ${errors.join("; ")}`);
    console.log("Yogurt 1.0 foundation browser verification passed (12/12 real-browser invariants).");
  } finally {
    await browser.close();
  }
})();
