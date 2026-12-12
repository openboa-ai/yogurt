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
    sourcefile: "yogurt-2-atelier-fixture.jsx",
    loader: "jsx",
    contents: `
      import React, { useState } from "react";
      import { createRoot } from "react-dom/client";
      import {
        Yogurt,
        Stack,
        Button,
        OpenBoaMark,
        ProjectMark,
        KineticGlyph,
        CausalShutter,
        BinaryGate,
        CoordinateRail,
        CalibratedVernier,
        GuardbandTray,
      } from "./packages/web/dist/index.js";
      import {
        LivingCultureAvatar,
        FreeCultureTray,
        HoldButton,
        QuantizedLedger,
        HonestRealityTray,
        resolveLivingCulture,
        LIVING_CULTURE_FORMS,
        LIVING_CULTURE_PIGMENTS,
      } from "./packages/web/dist/agent-kit.js";

      function AtelierProbe({ appearance }) {
        const [armed, setArmed] = useState(false);
        const [plane, setPlane] = useState("desk");
        const [ceiling, setCeiling] = useState(60);
        const [gaze, setGaze] = useState(null);
        const [fracValue, setFracValue] = useState(0.5);
        const [sciValue, setSciValue] = useState(1e-7);
        const [rtlVernier, setRtlVernier] = useState(50);
        const [lockCeiling, setLockCeiling] = useState(false);
        const [selectedCulture, setSelectedCulture] = useState("worker-a");
        const [glyph, setGlyph] = useState("plus");
        const [shutterCount, setShutterCount] = useState(0);
        const [ditherCount, setDitherCount] = useState(0);
        const [shutterMode, setShutterMode] = useState("optical");
        const [bayer, setBayer] = useState(0);
        const [bayerCommits, setBayerCommits] = useState(0);
        const [retries, setRetries] = useState(0);

        const resolvedA = resolveLivingCulture("worker-a");
        const resolvedARepeat = resolveLivingCulture("worker-a");

        return (
          <Yogurt appearance={appearance} data-atelier-root={appearance}>
            <Stack gap={12}>
              <div data-marks>
                <OpenBoaMark face="organic" size={32} label="OpenBoa organic" />
                <OpenBoaMark face="geometric" size={32} label="OpenBoa geometric" />
                <ProjectMark project="coffee" size={32} label="Coffee" />
              </div>

              <div data-resolved-check={JSON.stringify({
                deterministic: resolvedA.form === resolvedARepeat.form && resolvedA.pigment === resolvedARepeat.pigment,
                forms: LIVING_CULTURE_FORMS.length,
                pigments: LIVING_CULTURE_PIGMENTS.length,
              })} />

              <KineticGlyph variant={glyph} size={16} label="State glyph" />
              <Button size="compact" onClick={() => setGlyph(g => g === "plus" ? "minus" : "equals")}>
                Morph glyph
              </Button>

              <CausalShutter mode={shutterMode} triggerKey={shutterCount} progress={0}>
                <Button size="compact" onClick={() => setShutterCount(c => c + 1)}>
                  Fire shutter
                </Button>
                <Button size="compact" onClick={() => setShutterMode(m => (m === "optical" ? "bayer" : "optical"))}>
                  Switch shutter mode
                </Button>
              </CausalShutter>

              <CausalShutter mode="bayer" progress={bayer}>
                <Button size="compact" onClick={() => setBayer(b => (b === 0 ? 0.5 : 0))}>
                  Toggle bayer
                </Button>
              </CausalShutter>

              <BinaryGate
                label="Live execution"
                checked={armed}
                onCheckedChange={setArmed}
              />
              <BinaryGate
                label="Locked gate"
                checked={false}
                onCheckedChange={() => {}}
                disabled
              />

              <CoordinateRail
                label="Atelier plane"
                value={plane}
                onValueChange={setPlane}
                options={[
                  { id: "desk", label: "Desk" },
                  { id: "ledger", label: "Ledger" },
                  { id: "guard", label: "Guardbands" },
                ]}
              />
              <output data-plane-value>{plane}</output>

              <CoordinateRail
                label="Disabled-selected rail"
                value="desk"
                onValueChange={() => {}}
                options={[
                  { id: "desk", label: "Locked Desk", disabled: true },
                  { id: "ledger", label: "Active Ledger" },
                ]}
              />

              <CalibratedVernier
                label="Risk ceiling"
                value={ceiling}
                min={0}
                max={100}
                step={5}
                unit="%"
                disabled={lockCeiling}
                onValueChange={setCeiling}
                onGazeChange={setGaze}
              />
              <Button size="compact" onMouseDown={(e) => { e.preventDefault(); setLockCeiling(v => !v); }}>
                Toggle ceiling lock
              </Button>
              <output data-ceiling-value>{ceiling}</output>
              <output data-gaze-value>{gaze === null ? "idle" : gaze.toFixed(2)}</output>

              <CalibratedVernier
                label="Fractional vernier"
                value={fracValue}
                min={0.5}
                max={5.5}
                step={1}
                onValueChange={setFracValue}
              />
              <output data-frac-value>{fracValue}</output>

              <CalibratedVernier
                label="Scientific vernier"
                value={sciValue}
                min={0}
                max={1}
                step={1e-7}
                onValueChange={setSciValue}
              />
              <output data-sci-value>{String(sciValue)}</output>

              <CalibratedVernier
                label="Sub-step vernier"
                value={0.5}
                min={0}
                max={0.5}
                step={1}
                onValueChange={() => {}}
              />

              <GuardbandTray
                label="Nominal budget"
                value={50}
                limit={75}
                max={100}
                unit="%"
              />
              <GuardbandTray
                label="Breached budget"
                value={90}
                limit={75}
                max={100}
                unit="%"
              />
              <GuardbandTray
                label="Over-max budget"
                value={120}
                limit={100}
                max={100}
                unit="%"
              />
              <GuardbandTray
                label="Fractional budget"
                value={0.05}
                limit={0.075}
                max={0.1}
              />
              <GuardbandTray
                label="Unavailable budget"
                value={Number.NaN}
                limit={75}
                max={100}
                unit="%"
              />

              <FreeCultureTray
                label="Living cultures"
                selectedId={selectedCulture}
                onSelect={setSelectedCulture}
                externalGaze={gaze}
                cultures={[
                  { id: "worker-a", form: "arch", pigment: "sage", state: "working", roleLabel: "Verifier", summary: "Checking contracts." },
                  { id: "worker-b", form: "pear", pigment: "ochre", state: "blocked", roleLabel: "Planner", summary: "Waiting on input." },
                  { id: "worker-c", form: "dome", pigment: "coral", state: "done", roleLabel: "Builder", summary: "Compiled cleanly." },
                ]}
              />

              <LivingCultureAvatar seed="standalone-1" state="blocked" size={48} animated={false} label="Blocked culture" />
              <LivingCultureAvatar seed="standalone-2" state="done" size={48} animated={false} label="Done culture" />
              <LivingCultureAvatar seed="standalone-3" state="ready" size={48} animated={false} label="Static ready culture" />

              <QuantizedLedger
                label="Run ledger"
                rows={[
                  {
                    id: "r1",
                    title: "Contrast check",
                    valueLabel: "14=14",
                    ratio: 0.9,
                    status: "verified",
                    trace: ["step-1", "step-2"],
                  },
                  {
                    id: "r2",
                    title: "Zero errors",
                    valueLabel: "0",
                    ratio: 0,
                    status: "verified",
                  },
                  {
                    id: "r3",
                    title: "Missing feed",
                    valueLabel: "unavailable",
                    ratio: Number.NaN,
                    status: "breach",
                  },
                ]}
              />

              <HonestRealityTray
                title="Feed unavailable"
                reason="Upstream paused"
                elapsedLabel="× 14m"
                tone="breach"
                onRetry={() => setRetries(r => r + 1)}
              />
              <output data-retry-count>{retries}</output>

              <CausalShutter mode="dither" triggerKey={ditherCount}>
                <Button size="compact" onClick={() => setDitherCount(c => c + 1)}>
                  Fire dither wipe
                </Button>
                <p data-oversized-text>{"Oversized payload text. ".repeat(16)}</p>
              </CausalShutter>

              <HoldButton
                variant="bayer"
                tone="brand"
                fullWidth
                durationMs={260}
                label="Hold Bayer commit"
                doneLabel="Committed Bayer"
                onConfirm={() => setBayerCommits(c => c + 1)}
              />
              <output data-bayer-commits>{bayerCommits}</output>

              <div dir="rtl" data-rtl-probe>
                <BinaryGate label="RTL armed gate" checked={true} onCheckedChange={() => {}} />
                <CoordinateRail
                  label="RTL rail"
                  value="ledger"
                  onValueChange={() => {}}
                  options={[
                    { id: "desk", label: "Desk" },
                    { id: "ledger", label: "Ledger" },
                    { id: "guard", label: "Guardbands" },
                  ]}
                />
                <CalibratedVernier
                  label="RTL vernier"
                  value={rtlVernier}
                  min={0}
                  max={100}
                  step={5}
                  onValueChange={setRtlVernier}
                />
                <output data-rtl-vernier>{rtlVernier}</output>
              </div>
            </Stack>
          </Yogurt>
        );
      }

      createRoot(document.getElementById("root")).render(
        <div>
          <AtelierProbe appearance="light" />
          <AtelierProbe appearance="dark" />
        </div>,
      );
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

function isAchromaticRgb(str) {
  const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  assert(m, `Expected rgb/rgba color, got ${str}`);
  const channels = [Number(m[1]), Number(m[2]), Number(m[3])];
  return Math.max(...channels) - Math.min(...channels) <= 4;
}

(async () => {
  const browser = await chromium.launch({
    channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 1000 },
      reducedMotion: "no-preference",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.setContent(
      `<!doctype html><html><head><style>${css}</style></head><body><div id="root"></div></body></html>`,
    );
    await page.addScriptTag({ content: bundle });
    await page.locator('[data-atelier-root="light"]').waitFor();

    for (const mode of ["light", "dark"]) {
      const root = page.locator(`[data-atelier-root="${mode}"]`);

      // 1. Deterministic 12x8 Living Culture resolution + static eye modes + optical peripheral props
      const resolved = JSON.parse(
        await root.locator("[data-resolved-check]").getAttribute("data-resolved-check"),
      );
      assert.deepEqual(resolved, { deterministic: true, forms: 12, pigments: 8 });
      assert.equal(
        await root
          .locator('[aria-label="Blocked culture"] .yg-lc-eyes')
          .getAttribute("data-eye-mode"),
        "cross",
      );
      assert.equal(
        await root.locator('[aria-label="Done culture"] .yg-lc-eyes').getAttribute("data-eye-mode"),
        "smile",
      );
      assert.equal(await root.locator('[aria-label="Blocked culture"] .yg-lc-props').count(), 1);
      assert.equal(
        await root.locator('[aria-label="Static ready culture"] .yg-lc-prop[opacity="0"]').count(),
        12,
        `${mode} Ready culture must render zero active optical peripheral props`,
      );
      // Verify static (animated=false) avatar incurs zero per-frame DOM mutations alongside animated siblings
      const staticMutations = await root.locator('[aria-label="Blocked culture"]').evaluate(
        (svg) =>
          new Promise((resolve) => {
            let count = 0;
            const obs = new MutationObserver((records) => {
              count += records.length;
            });
            obs.observe(svg, { attributes: true, subtree: true });
            setTimeout(() => {
              obs.disconnect();
              resolve(count);
            }, 160);
          }),
      );
      assert.equal(
        staticMutations,
        0,
        `${mode} animated={false} LivingCultureAvatar must skip per-frame DOM mutations`,
      );
      const staticReadyCssAnimations = await root
        .locator('[aria-label="Static ready culture"]')
        .evaluate((svg) => svg.getAnimations({ subtree: true }).length);
      assert.equal(
        staticReadyCssAnimations,
        0,
        `${mode} LivingCultureAvatar must not inherit legacy CSS eye animations`,
      );
      const animatedWorkingCssAnimations = await root
        .getByRole("option", { name: /Verifier/ })
        .locator(".yg-living-culture")
        .evaluate((svg) => svg.getAnimations({ subtree: true }).length);
      assert.equal(
        animatedWorkingCssAnimations,
        0,
        `${mode} animated LivingCultureAvatar must not stack legacy CSS eye keyframes on top of soft-body engine`,
      );

      // 2. BinaryGate toggle + #E27D31 armed dot + keyboard focus-visible ring + opaque disabled gate
      const gate = root.getByRole("switch", { name: "Live execution" });
      assert.equal(await gate.getAttribute("aria-checked"), "false");
      const unfocusedShadow = await gate.evaluate((el) => getComputedStyle(el).boxShadow);
      await gate.click();
      assert.equal(await gate.getAttribute("aria-checked"), "true");
      await root.getByRole("button", { name: "Toggle bayer" }).focus();
      await page.keyboard.press("Tab");
      const focusedShadow = await gate.evaluate((el) => getComputedStyle(el).boxShadow);
      assert.notEqual(
        focusedShadow,
        unfocusedShadow,
        `${mode} focused BinaryGate must expose focus-visible ring shadow`,
      );
      const dotColor = await gate
        .locator(".yg-binary-gate-dot")
        .evaluate((el) => getComputedStyle(el).backgroundColor);
      assert.equal(dotColor, "rgb(226, 125, 49)", `${mode} armed gate dot must be #E27D31`);
      const disabledGate = root.getByRole("switch", { name: "Locked gate" });
      assert.equal(
        await disabledGate.evaluate((el) => getComputedStyle(el).opacity),
        "1",
        `${mode} disabled BinaryGate must not use opacity haze`,
      );

      // 3. CoordinateRail keyboard roving selection + disabled-selected tab-order fallback
      const deskRadio = root.getByRole("radio", { name: /Desk/ }).first();
      await deskRadio.focus();
      await page.keyboard.press("ArrowRight");
      assert.equal(await root.locator("[data-plane-value]").textContent(), "ledger");
      await page.keyboard.press("End");
      assert.equal(await root.locator("[data-plane-value]").textContent(), "guard");

      const disabledSelectedRail = root.getByRole("radiogroup", { name: "Disabled-selected rail" });
      assert.equal(
        await disabledSelectedRail
          .getByRole("radio", { name: /Locked Desk/ })
          .getAttribute("tabindex"),
        "-1",
      );
      assert.equal(
        await disabledSelectedRail
          .getByRole("radio", { name: /Active Ledger/ })
          .getAttribute("tabindex"),
        "0",
      );

      // 4. CalibratedVernier keyboard step + direct inline numeric edit + #E27D31 needle + fractional min precision
      const slider = root.getByRole("slider", { name: "Risk ceiling" });
      const needleColor = await root
        .locator(".yg-vernier-needle")
        .first()
        .evaluate((el) => getComputedStyle(el).backgroundColor);
      assert.equal(needleColor, "rgb(226, 125, 49)", `${mode} Vernier needle must be #E27D31`);
      await slider.focus();
      await page.keyboard.press("ArrowRight");
      assert.equal(await root.locator("[data-ceiling-value]").textContent(), "65");
      await root.getByRole("button", { name: /Edit Risk ceiling/ }).click();
      const inlineEdit = root.getByRole("textbox", { name: "Edit Risk ceiling" });
      await inlineEdit.fill("80");
      await inlineEdit.press("Enter");
      assert.equal(await root.locator("[data-ceiling-value]").textContent(), "80");

      const fracSlider = root.getByRole("slider", { name: "Fractional vernier" });
      await fracSlider.focus();
      await page.keyboard.press("ArrowRight");
      assert.equal(await root.locator("[data-frac-value]").textContent(), "1.5");
      await page.keyboard.press("Home");
      assert.equal(await root.locator("[data-frac-value]").textContent(), "0.5");
      await page.keyboard.press("End");
      assert.equal(await root.locator("[data-frac-value]").textContent(), "5.5");

      // Scientific notation preservation on open + blur
      await root.getByRole("button", { name: /Edit Scientific vernier/ }).click();
      const sciEdit = root.getByRole("textbox", { name: "Edit Scientific vernier" });
      await sciEdit.blur();
      assert.equal(await root.locator("[data-sci-value]").textContent(), "1e-7");

      // Range smaller than step maps max endpoint to 100% rather than inflating span by step
      const subStepNeedlePct = await root
        .getByRole("slider", { name: "Sub-step vernier" })
        .evaluate((el) => getComputedStyle(el).getPropertyValue("--yg-vernier-pct").trim());
      assert.equal(
        subStepNeedlePct,
        "100%",
        `${mode} Sub-step vernier at max=0.5 must sit at 100% (got ${subStepNeedlePct})`,
      );

      // Disabling a vernier while its inline editor is open closes and locks it
      await root.getByRole("button", { name: /Edit Risk ceiling/ }).click();
      const ceilingEditor = root.getByRole("textbox", { name: "Edit Risk ceiling" });
      await ceilingEditor.fill("10");
      await root.getByRole("button", { name: "Toggle ceiling lock" }).click();
      assert.equal(await root.getByRole("textbox", { name: "Edit Risk ceiling" }).count(), 0);
      assert.equal(await root.locator("[data-ceiling-value]").textContent(), "80");
      await root.getByRole("button", { name: "Toggle ceiling lock" }).click();

      // 5. GuardbandTray breach markers, over-max readings, fractional scale, unavailable honesty, & zero colored borders
      const nominal = root.locator('.yg-guardband[aria-label="Nominal budget"]');
      const breached = root.locator('.yg-guardband[aria-label="Breached budget"]');
      const overMax = root.locator('.yg-guardband[aria-label="Over-max budget"]');
      const fractional = root.locator('.yg-guardband[aria-label="Fractional budget"]');
      const unavailable = root.locator('.yg-guardband[aria-label="Unavailable budget"]');
      assert.equal(await root.getByRole("meter", { name: "Breached budget" }).count(), 1);
      assert.equal(await nominal.locator(".yg-guardband-breach").count(), 0);
      assert.ok((await breached.locator(".yg-guardband-breach").count()) > 0);
      assert.equal(await overMax.getAttribute("data-breached"), "true");
      assert.match(await overMax.locator(".yg-guardband-reading").textContent(), /120 % \/ 100 %/);
      assert.match(
        await overMax.locator(".yg-guardband-status").textContent(),
        /\u00d7 \+20 % over guardband/,
      );
      assert.ok((await overMax.locator(".yg-guardband-breach").count()) > 0);
      assert.equal(await fractional.locator("meter").getAttribute("max"), "0.1");
      assert.equal(await fractional.locator(".yg-guardband-slot[data-filled]").count(), 8);
      assert.match(
        await fractional.locator(".yg-guardband-status").textContent(),
        /= 0\.025 headroom/,
      );
      assert.equal(await unavailable.getAttribute("data-unavailable"), "true");
      assert.equal(await unavailable.locator("meter").count(), 0);
      assert.equal(await unavailable.locator(".yg-guardband-slot[data-filled]").count(), 0);
      assert.match(
        await unavailable.locator(".yg-guardband-status").textContent(),
        /reading unavailable/,
      );
      const breachedBorder = await breached.evaluate((el) => getComputedStyle(el).borderTopColor);
      assert.ok(
        isAchromaticRgb(breachedBorder),
        `${mode} breached GuardbandTray must keep pure achromatic border (got ${breachedBorder})`,
      );

      // 6. FreeCultureTray partition-free listbox navigation + wavefront footer decode settle
      const firstCulture = root.getByRole("option", { name: /Verifier/ });
      await firstCulture.focus();
      await page.keyboard.press("ArrowRight");
      assert.equal(
        await root.getByRole("option", { name: /Planner/ }).getAttribute("aria-selected"),
        "true",
      );
      await page.waitForFunction(
        (m) => {
          const scope = document.querySelector(`[data-atelier-root="${m}"]`);
          const foot = scope?.querySelector(".yg-culture-tray-foot")?.textContent ?? "";
          const veils = scope?.querySelectorAll(".yg-shutter-veil").length ?? 0;
          return /Waiting on input/.test(foot) && veils === 0;
        },
        mode,
        { timeout: 2000 },
      );
      assert.match(await root.locator(".yg-culture-tray-foot").textContent(), /Waiting on input/);

      // 7. QuantizedLedger 4-column hairline rows + left expander + smooth inert trace expansion
      const ledgerTrigger = root.locator(".yg-ledger-trigger").first();
      const ledgerTrace = root.locator(".yg-ledger-trace").first();
      assert.equal(await ledgerTrigger.getByRole("img", { name: "Verified" }).count(), 1);
      assert.equal(await ledgerTrigger.locator('.yg-ledger-pm svg[aria-hidden="true"]').count(), 1);
      assert.equal(await ledgerTrigger.getAttribute("aria-expanded"), "false");
      assert.notEqual(await ledgerTrace.getAttribute("inert"), null);
      assert.ok((await ledgerTrace.evaluate((el) => el.getBoundingClientRect().height)) < 1);
      await ledgerTrigger.click();
      assert.equal(await ledgerTrigger.getAttribute("aria-expanded"), "true");
      assert.equal(await ledgerTrace.getAttribute("inert"), null);
      await page.waitForTimeout(240);
      assert.ok((await ledgerTrace.evaluate((el) => el.getBoundingClientRect().height)) > 20);
      assert.equal(await root.locator(".yg-ledger-stem li").count(), 2);
      const zeroRow = root.locator(".yg-ledger-item").nth(1);
      assert.equal(await zeroRow.locator(".yg-ledger-bead").count(), 10);
      assert.equal(await zeroRow.locator(".yg-ledger-bead[data-lit]").count(), 0);
      assert.equal(await zeroRow.locator("[data-unavailable]").count(), 0);
      const unavailableRow = root.locator(".yg-ledger-item").nth(2);
      assert.equal(await unavailableRow.locator(".yg-ledger-bead").count(), 0);
      assert.equal(await unavailableRow.locator('[data-unavailable="true"]').count(), 1);
      assert.equal(await unavailableRow.locator('[data-unavailable="true"]').textContent(), "—");

      // 8. HonestRealityTray borderless 5x5 dot-matrix × (9 diagonal dots), zero border, Retry callback
      const reality = root.locator(".yg-reality-tray");
      assert.equal(await reality.locator(".yg-reality-cell").count(), 25);
      assert.equal(await reality.locator(".yg-reality-cell[data-diag]").count(), 9);
      const realityBorderWidth = await reality.evaluate(
        (el) => getComputedStyle(el).borderTopWidth,
      );
      assert.equal(realityBorderWidth, "0px", `${mode} HonestRealityTray must stay borderless`);
      await reality.getByRole("button", { name: "Retry" }).click();
      assert.equal(await root.locator("[data-retry-count]").textContent(), "1");

      // 9. CausalShutter 2D Canvas zero idle + wavefront clip-path + quantized 0/1/8-glyph text decode + rapid re-trigger + 4px Bayer fill
      assert.equal(await root.locator(".yg-shutter-veil").count(), 0);
      assert.equal(await root.locator(".yg-bayer-canvas").count(), 0);
      await root.getByRole("button", { name: "Fire shutter" }).click();
      await root.locator(".yg-shutter-veil").waitFor({ state: "attached" });
      await page.waitForTimeout(40);
      const sweepProbe = await root
        .locator('.yg-causal-shutter[data-sweeping="true"]')
        .first()
        .evaluate((el) => ({
          progressVar: el.style.getPropertyValue("--yg-shutter-progress"),
          contentClip: getComputedStyle(el.querySelector(".yg-causal-shutter-content")).clipPath,
        }));
      assert.ok(
        Number(sweepProbe.progressVar) > 0 && Number(sweepProbe.progressVar) <= 1,
        `${mode} CausalShutter must drive --yg-shutter-progress during sweep (got ${sweepProbe.progressVar})`,
      );
      assert.match(
        sweepProbe.contentClip,
        /inset\(/,
        `${mode} CausalShutter content must reveal via wavefront-coupled clip-path`,
      );
      await root.locator(".yg-shutter-veil").waitFor({ state: "detached" });
      assert.equal(
        await root.getByRole("button", { name: "Fire shutter" }).textContent(),
        "Fire shutter",
        `${mode} CausalShutter must restore exact final text after sweep`,
      );
      const oversizedExpected = "Oversized payload text. ".repeat(16);
      await root.getByRole("button", { name: "Fire dither wipe" }).click();
      await root.locator(".yg-shutter-veil").waitFor({ state: "attached" });
      await page.waitForTimeout(40);
      assert.equal(
        await root.locator("[data-oversized-text]").textContent(),
        oversizedExpected,
        `${mode} CausalShutter must skip text nodes exceeding MAX_DECODE_CHARS budget`,
      );
      await root.locator(".yg-shutter-veil").waitFor({ state: "detached" });
      assert.equal(
        await root.getByRole("button", { name: "Fire dither wipe" }).textContent(),
        "Fire dither wipe",
      );
      await root.getByRole("button", { name: "Fire shutter" }).click();
      await root.locator(".yg-shutter-veil").waitFor({ state: "attached" });
      await root.getByRole("button", { name: "Switch shutter mode" }).click();
      await root.getByRole("button", { name: "Switch shutter mode" }).click();
      assert.equal(await root.locator(".yg-shutter-veil").count(), 0);
      assert.equal(
        await root.getByRole("button", { name: "Fire shutter" }).textContent(),
        "Fire shutter",
      );
      await root.getByRole("button", { name: "Toggle bayer" }).click();
      const bayerCanvas = root.locator(".yg-bayer-canvas");
      await bayerCanvas.waitFor({ state: "attached" });
      const bayerNonEmpty = await bayerCanvas.evaluate((c) => {
        const ctx = c.getContext("2d");
        const data = ctx.getImageData(0, 0, c.width, c.height).data;
        let alphaPixels = 0;
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] > 0) alphaPixels += 1;
        }
        return alphaPixels;
      });
      assert.ok(bayerNonEmpty > 0, `${mode} Bayer canvas must paint Ordered Bayer pixels`);

      // 9a. HoldButton variant="bayer": dual-clip Carbon ink + early release drain + host-confirmed * -> = morph
      const bayerHold = root.getByRole("button", { name: "Hold Bayer commit" });
      await bayerHold.scrollIntoViewIfNeeded();
      const holdBox = await bayerHold.boundingBox();
      // Early release must NOT trigger onConfirm
      await page.mouse.move(holdBox.x + holdBox.width / 2, holdBox.y + holdBox.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(90);
      const filledInk = await bayerHold
        .locator(".yg-confirm-label-filled")
        .evaluate((el) => getComputedStyle(el).color);
      assert.equal(
        filledInk,
        "rgb(26, 26, 24)",
        `${mode} Bayer hold filled clip layer must keep Matte Charcoal #1A1A18 ink (5.99:1 AA+)`,
      );
      await page.mouse.up();
      assert.equal(await root.locator("[data-bayer-commits]").textContent(), "0");
      // Full hold completes commit and morphs * -> =
      await page.waitForTimeout(160);
      await page.mouse.down();
      await page.waitForTimeout(320);
      await page.mouse.up();
      assert.equal(await root.locator("[data-bayer-commits]").textContent(), "1");
      assert.equal(
        await bayerHold.locator(".yg-kinetic-glyph").first().getAttribute("data-variant"),
        "equals",
      );

      // 9b. RTL carriage alignment: BinaryGate & CoordinateRail carriages stay inside their tracks over active options
      const rtlCheck = await root.locator("[data-rtl-probe]").evaluate((box) => {
        const gateEl = box.querySelector(".yg-binary-gate");
        const gateCarriage = gateEl.querySelector(".yg-binary-gate-carriage");
        const gRect = gateEl.getBoundingClientRect();
        const gcRect = gateCarriage.getBoundingClientRect();
        const railEl = box.querySelector(".yg-coordinate-rail");
        const railCarriage = railEl.querySelector(".yg-coordinate-rail-carriage");
        const selectedOption = railEl.querySelector('[aria-checked="true"]');
        const rRect = railEl.getBoundingClientRect();
        const rcRect = railCarriage.getBoundingClientRect();
        const stRect = selectedOption.getBoundingClientRect();
        return {
          gateInside: gcRect.left >= gRect.left - 1 && gcRect.right <= gRect.right + 1,
          railInside: rcRect.left >= rRect.left - 1 && rcRect.right <= rRect.right + 1,
          railAligned: Math.abs(rcRect.left - stRect.left) < 4,
        };
      });
      assert.deepEqual(rtlCheck, { gateInside: true, railInside: true, railAligned: true });

      // RTL CalibratedVernier pointer click on right end hits minimum (0), left end hits maximum (100)
      const rtlTrack = root
        .locator("[data-rtl-probe]")
        .getByRole("slider", { name: "RTL vernier" });
      await rtlTrack.scrollIntoViewIfNeeded();
      const rtlBox = await rtlTrack.boundingBox();
      await page.mouse.click(rtlBox.x + rtlBox.width - 2, rtlBox.y + rtlBox.height / 2);
      assert.equal(await root.locator("[data-rtl-vernier]").textContent(), "0");
      await page.mouse.click(rtlBox.x + 2, rtlBox.y + rtlBox.height / 2);
      assert.equal(await root.locator("[data-rtl-vernier]").textContent(), "100");
    }

    // 10. Reduced-motion instant settle: shutter veil stays silent under prefers-reduced-motion: reduce
    await page.emulateMedia({ reducedMotion: "reduce" });
    const lightRoot = page.locator('[data-atelier-root="light"]');
    await lightRoot.getByRole("button", { name: "Fire shutter" }).click();
    assert.equal(await lightRoot.locator(".yg-shutter-veil").count(), 0);

    assert.deepEqual(errors, [], `Page errors: ${errors.join("; ")}`);
    console.log("Yogurt 2.0 Atelier 10 components verified across Day and Night.");
  } finally {
    await browser.close();
  }
})();
