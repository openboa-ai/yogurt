const assert = require("node:assert/strict");
const { readdirSync, readFileSync } = require("node:fs");
const { dirname, join } = require("node:path");
const { chromium } = require("playwright-core");
const { buildSync } = require("esbuild");

const ROOT = process.cwd();
const STYLES_DIR = join(ROOT, "design/styles");
const WEB_SRC_DIR = join(ROOT, "packages/web/src");

function inlineCss(file) {
  return readFileSync(file, "utf8").replace(/^@import\s+"\.\/([^"]+)";$/gm, (_, imported) =>
    inlineCss(join(dirname(file), imported)),
  );
}

function walkFiles(dir, ext) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, ext));
    else if (entry.isFile() && ext.some((e) => entry.name.endsWith(e))) out.push(full);
  }
  return out.sort();
}

// 1. Static CSS & SVG invariants (Zero-blur, 0% colored borders, scoped reduced-motion, core.css shutter, zero idle ambient loops)
function assertStaticInvariants() {
  const cssFiles = walkFiles(STYLES_DIR, [".css"]);
  for (const file of cssFiles) {
    const rel = file.slice(ROOT.length + 1);
    const text = readFileSync(file, "utf8");
    assert.equal(
      /filter\s*:\s*(?:blur|grayscale)\(/i.test(text),
      false,
      `${rel} must not use forbidden blur() or grayscale() filters`,
    );
    assert.equal(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*\*\s*\{/.test(text),
      false,
      `${rel} must not declare an unscoped global * reduced-motion override`,
    );
    assert.equal(
      /border(?:-[a-z-]+)?\s*:[^;]*var\(--yg-(?:brand|danger|warning|success|action|accent)\)/.test(
        text,
      ),
      false,
      `${rel} must not use chromatic border colors (0% colored borders)`,
    );
    for (const banned of [
      "yg-status-pulse",
      "yg-task-ruler",
      "yg-glyph-orbit-spin",
      "yg-relay-travel",
      "yg-mesh-photon-glide",
      "yg-streaming-pulse",
    ]) {
      assert.equal(
        text.includes(banned),
        false,
        `${rel} must not retain infinite ambient animation ${banned}`,
      );
    }
  }

  for (const file of walkFiles(WEB_SRC_DIR, [".ts", ".tsx"])) {
    const rel = file.slice(ROOT.length + 1);
    const text = readFileSync(file, "utf8");
    assert.equal(
      text.includes("feGaussianBlur"),
      false,
      `${rel} must not render forbidden SVG <feGaussianBlur>`,
    );
  }

  const coreCss = inlineCss(join(STYLES_DIR, "core.css"));
  assert.ok(
    coreCss.includes(".yg-viewport-shutter"),
    "Tier-2 core.css must include .yg-viewport-shutter for standalone runViewportShutter",
  );
  assert.ok(
    coreCss.includes("html[data-yg-viewport-wipe]::view-transition-new(root)"),
    "Tier-2 core.css must include viewport dot-wipe view-transition rules",
  );
}

assertStaticInvariants();

const css = inlineCss(join(STYLES_DIR, "ui.css"));
const bundle = buildSync({
  stdin: {
    resolveDir: ROOT,
    sourcefile: "slice1-invariants-fixture.jsx",
    loader: "jsx",
    contents: `
      import React, { useState } from "react";
      import { createRoot } from "react-dom/client";
      import {
        Yogurt,
        Stack,
        MetricCard,
        Checkbox,
        RadioGroup,
        Switch,
        SegmentedControl,
        Table,
        Accordion,
        List,
        ListRow,
      } from "./packages/web/dist/index.js";
      import { TrajectoryGraph } from "./packages/web/dist/agent-kit.js";
      import { ProjectAccess } from "./packages/recipes/project-access/web.tsx";

      function Probe() {
        const [checked, setChecked] = useState(false);
        const [plan, setPlan] = useState("a");
        const [gateOn, setGateOn] = useState(false);
        const [rail, setRail] = useState("r1");
        const [selectedNode, setSelectedNode] = useState(null);

        const nodes = [
          { id: "n1", title: "Gather facts", statusLabel: "Done", statusTone: "success", col: 0, row: 0, x: 20, y: 20 },
          { id: "n2", title: "Verify diff", statusLabel: "Working", statusTone: "brand", col: 1, row: 0, x: 320, y: 20 },
          { id: "n3", title: "Publish receipt", statusLabel: "Waiting", statusTone: "warning", col: 2, row: 0, x: 620, y: 20 },
        ];

        return (
          <Yogurt appearance="light" data-probe-root>
            <Stack gap={16}>
              <MetricCard
                label="Gap metric"
                value={42}
                sparkline={[10, 20, null, 35, 50, null, 45]}
                source="Ledger"
                asOf="12:04 UTC"
              />
              <MetricCard
                label="Unavailable metric"
                value={Number.NaN}
                unavailable="Upstream feed paused"
                source="Telemetry"
              />
              <Checkbox
                label="Require approval"
                help="Hold before committing"
                error="Approval is required"
                checked={checked}
                onCheckedChange={(v) => setChecked(v === true)}
              />
              <RadioGroup
                label="Execution mode"
                help="Choose how runs execute"
                error="Select a valid execution mode"
                value={plan}
                onValueChange={setPlan}
                options={[
                  { id: "a", label: "Supervised" },
                  { id: "b", label: "Autonomous" },
                ]}
              />
              <TrajectoryGraph
                label="Verification trajectory"
                nodes={nodes}
                edges={[]}
                width={940}
                height={140}
                selectedId={selectedNode}
                onSelectNode={setSelectedNode}
              />
              <ProjectAccess
                project={{ id: "proj-1", name: "Sourdough" }}
                revision="rev-1"
                members={[
                  { id: "usr-owner", name: "Min", role: "owner" },
                  { id: "usr-42", name: "Joon", role: "edit" },
                ]}
                onRoleChange={() => undefined}
              />
              <div data-slice4-unified>
                <form data-test="gate-form">
                  <Switch
                    variant="gate"
                    label="Arm release gate"
                    name="release_gate"
                    value="armed"
                    required
                    checked={gateOn}
                    onCheckedChange={setGateOn}
                  />
                </form>
                <SegmentedControl
                  variant="rail"
                  label="Audit channel"
                  value={rail}
                  onValueChange={setRail}
                  options={[
                    { id: "r1", label: "Trace", index: "01" },
                    { id: "r2", label: "Diff", index: "02" },
                  ]}
                />
                <div data-test="locked-rail">
                  <SegmentedControl
                    variant="rail"
                    label="Locked channel"
                    disabled
                    value={rail}
                    onValueChange={setRail}
                    options={[
                      { id: "r1", label: "Trace", index: "01" },
                      { id: "r2", label: "Diff", index: "02" },
                    ]}
                  />
                </div>
                <Table
                  caption="Unified runs"
                  columns={[
                    { id: "name", label: "Run" },
                    { id: "steps", label: "Steps", numeric: true, sortValue: (r) => Number(r.cells.steps) },
                  ]}
                  rows={[
                    { id: "a", cells: { name: "Alpha", steps: 12 } },
                    { id: "b", cells: { name: "Beta", steps: 3 } },
                  ]}
                />
                <Accordion label="Single disclosure">
                  <span>Collapsed detail text</span>
                </Accordion>
                <List label="Unified grid" layout="grid" minWidth={140}>
                  <ListRow title="Pinned brief" unread selected />
                </List>
              </div>
            </Stack>
          </Yogurt>
        );
      }

      createRoot(document.getElementById("root")).render(<Probe />);
    `,
  },
  bundle: true,
  write: false,
  format: "iife",
  platform: "browser",
  jsx: "automatic",
  alias: {
    "@openboa/yogurt": join(ROOT, "packages/web/dist/index.js"),
  },
  logOverride: { "ignored-bare-import": "silent" },
  define: { "process.env.NODE_ENV": '"production"' },
}).outputFiles[0].text;

(async () => {
  const browser = await chromium.launch({
    channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));

    await page.setContent(
      `<!doctype html><html><head><style>${css}</style></head><body><div id="root"></div></body></html>`,
    );
    await page.evaluate(() => {
      window.__clipMode = "reject";
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText(text) {
            window.__lastClipText = text;
            if (window.__clipMode === "reject") {
              return Promise.reject(new Error("Clipboard denied"));
            }
            return Promise.resolve();
          },
        },
      });
    });
    await page.addScriptTag({ content: bundle });
    await page.locator("[data-probe-root]").waitFor();

    // 2. MetricCard gap-honest sparkline + isolated point + unavailable + provenance
    const gapCard = page.locator(".yg-metric-card").first();
    const sparkD = await gapCard.locator(".yg-metric-spark path").getAttribute("d");
    const moveCount = (sparkD.match(/M/g) || []).length;
    assert.equal(moveCount, 2, `Gap sparkline must split into 2 M segments (got ${sparkD})`);
    assert.equal(
      await gapCard.locator(".yg-metric-spark circle").count(),
      1,
      "Isolated single point after gap must render as a dot",
    );
    assert.equal(
      await gapCard.locator(".yg-metric-provenance").textContent(),
      "Ledger · 12:04 UTC",
    );

    const unavailCard = page.locator(".yg-metric-card").nth(1);
    assert.equal(await unavailCard.getAttribute("data-unavailable"), "true");
    assert.equal(await unavailCard.locator(".yg-metric-value").textContent(), "—");
    assert.match(await unavailCard.textContent(), /Upstream feed paused/);

    // 3. Checkbox & RadioGroup aria-describedby + aria-invalid wiring
    const cb = page.getByRole("checkbox", { name: /Require approval/ });
    const cbDescribed = await cb.getAttribute("aria-describedby");
    assert.ok(
      cbDescribed && cbDescribed.split(" ").length === 2,
      "Checkbox must link help + error",
    );
    assert.equal(await cb.getAttribute("aria-invalid"), "true");
    for (const id of cbDescribed.split(" ")) {
      assert.equal(await page.locator(`[id="${id}"]`).count(), 1);
    }

    const rg = page.getByRole("radiogroup", { name: "Execution mode" });
    const rgDescribed = await rg.getAttribute("aria-describedby");
    assert.ok(
      rgDescribed && rgDescribed.split(" ").length === 2,
      "RadioGroup must link help + error",
    );
    assert.equal(await rg.getAttribute("aria-invalid"), "true");

    // 4. TrajectoryGraph roving tabindex + keyboard navigation
    const treeItems = page.locator('[role="tree"] [role="treeitem"]');
    assert.equal(await treeItems.count(), 3);
    assert.equal(await page.locator('[role="tree"] [role="treeitem"][tabindex="0"]').count(), 1);
    await treeItems.nth(0).focus();
    await page.keyboard.press("ArrowDown");
    assert.equal(await treeItems.nth(1).getAttribute("tabindex"), "0");
    assert.equal(await treeItems.nth(0).getAttribute("tabindex"), "-1");
    await page.keyboard.press("End");
    assert.equal(await treeItems.nth(2).getAttribute("tabindex"), "0");
    await page.keyboard.press("Home");
    assert.equal(await treeItems.nth(0).getAttribute("tabindex"), "0");

    // 5. ProjectAccess honest clipboard (reject -> danger status, resolve -> success status)
    await page.getByRole("button", { name: "Actions for Joon" }).click();
    await page.getByRole("menuitem", { name: "Copy member ID" }).click();
    await page.getByText(/Could not copy member ID \(usr-42\)/).waitFor();
    assert.equal(await page.getByText(/Copied member ID/).count(), 0);

    await page.evaluate(() => {
      window.__clipMode = "resolve";
    });
    await page.getByRole("button", { name: "Actions for Joon" }).click();
    await page.getByRole("menuitem", { name: "Copy member ID" }).click();
    await page.getByText("Copied member ID: usr-42").waitFor();

    // 6. Slice 4 unified Deep-Module APIs + form & disabled-rail invariants
    const s4 = page.locator("[data-slice4-unified]");
    const gateSwitch = s4.getByRole("switch", { name: "Arm release gate" });
    assert.equal(await gateSwitch.getAttribute("aria-checked"), "false");
    const gateBefore = await page.evaluate(() => {
      const form = document.querySelector('[data-test="gate-form"]');
      return { valid: form.checkValidity(), val: new FormData(form).get("release_gate") };
    });
    assert.equal(gateBefore.valid, false, "Required unchecked gate switch must block validity");
    assert.equal(gateBefore.val, null, "Unchecked gate switch must not emit FormData value");
    await gateSwitch.click();
    assert.equal(await gateSwitch.getAttribute("aria-checked"), "true");
    const gateAfter = await page.evaluate(() => {
      const form = document.querySelector('[data-test="gate-form"]');
      return { valid: form.checkValidity(), val: new FormData(form).get("release_gate") };
    });
    assert.equal(gateAfter.valid, true, "Checked gate switch must satisfy required validation");
    assert.equal(gateAfter.val, "armed", "Checked gate switch must emit configured value");

    const railRadios = s4.locator('.yg-coordinate-rail[aria-label="Audit channel"] [role="radio"]');
    assert.equal(await railRadios.count(), 2);
    await railRadios.nth(1).click();
    assert.equal(await railRadios.nth(1).getAttribute("aria-checked"), "true");

    const lockedRailButtons = page.locator('[data-test="locked-rail"] .yg-coordinate-rail-item');
    assert.equal(await lockedRailButtons.count(), 2);
    assert.equal(
      await lockedRailButtons.nth(0).isDisabled(),
      true,
      "Disabled rail must disable item 0",
    );
    assert.equal(
      await lockedRailButtons.nth(1).isDisabled(),
      true,
      "Disabled rail must disable item 1",
    );
    assert.equal(
      await page.locator('[data-test="locked-rail"] [tabindex="0"]').count(),
      0,
      "Disabled rail must have zero tab stops",
    );

    const unifiedTable = s4.getByRole("table", { name: "Unified runs" });
    await unifiedTable.getByRole("button", { name: /Steps/ }).click();
    assert.deepEqual(await unifiedTable.locator("tbody tr td:last-child").allTextContents(), [
      "3",
      "12",
    ]);

    const singleDisclosure = s4.getByRole("button", { name: "Single disclosure" });
    assert.equal(await singleDisclosure.getAttribute("aria-expanded"), "false");
    await singleDisclosure.click();
    assert.equal(await singleDisclosure.getAttribute("aria-expanded"), "true");
    await s4.getByText("Collapsed detail text").waitFor({ state: "visible" });

    assert.equal(await s4.locator("ul.yg-grid-list").count(), 1);
    assert.equal(await s4.locator('.yg-signal-dot[aria-label="Unread"]').count(), 1);
    assert.equal(await s4.locator('.yg-row[data-current="true"]').count(), 1);

    assert.deepEqual(errors, [], `Page errors: ${errors.join("; ")}`);
    console.log("Yogurt 2.0 static, honesty, accessibility, and unified API invariants verified.");
  } finally {
    await browser.close();
  }
})();
