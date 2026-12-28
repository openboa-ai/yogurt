const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { buildSync } = require("esbuild");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");

const bundle = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    loader: "jsx",
    contents: `
  import React, {useState} from 'react';
  import {createRoot} from 'react-dom/client';
  import {flushSync} from 'react-dom';
  import {Button, IconButton, Sheet} from './packages/web/dist/index.js';
  window.iconActions = [];
  function Fixture() {
    const [open,setOpen] = useState(false);
    const [status,setStatus] = useState('idle'); window.updateAction = status => flushSync(() => setStatus(status));
    const [dir,setDir] = useState('ltr'); window.setFixtureDirection = setDir;
    return <div dir={dir}>
      {['compact','regular','comfortable','spacious','touch'].map(size => <IconButton key={size} size={size}
        icon="close" label={size + ' icon'} onClick={() => window.iconActions.push(size)} />)}
      <button onClick={() => setOpen(true)}>Open sheet</button>
      <Button status={status} pendingLabel="Saving" statusLabel={{success: 'Saved', error: 'Retry'}[status]}>Save</Button>
      <Sheet open={open} onOpenChange={setOpen} title="Settings">Sheet content</Sheet>
    </div>;
  }
  createRoot(document.getElementById('calibration-fixture'), { identifierPrefix: 'alc-' }).render(<Fixture />);
`,
  },
  bundle: true,
  write: false,
  platform: "browser",
  format: "iife",
  loader: { ".css": "empty", ".module.css": "empty" },
}).outputFiles[0].text;

async function checkActionLabels(page, host) {
  const action = host.getByRole("button", { name: "Save", exact: true });
  const width = (button) => button.evaluate((node) => node.getBoundingClientRect().width);
  const initial = await width(action);
  for (const [status, name] of [
    ["pending", "Saving"],
    ["success", "Saved"],
    ["error", "Retry"],
  ]) {
    await page.evaluate((state) => window.updateAction(state), status);
    const button = host.getByRole("button", { name, exact: true });
    await button.waitFor();
    assert.equal(await button.getAttribute("aria-busy"), status === "pending" ? "true" : null);
    assert.equal(await width(button), initial);
    const ink = button.locator(".yg-button-pending .yg-shutter-veil");
    await ink.waitFor({ state: "attached", timeout: 2500 });
    assert.equal(await button.locator(".yg-button-content canvas").count(), 0);
    await ink.waitFor({ state: "detached" });
    if (status === "pending") continue;
    const reset = await button.evaluate((node) => {
      window.updateAction("idle");
      const label = node.querySelector(".yg-button-content");
      for (const animation of label.getAnimations()) animation.currentTime = 16;
      return {
        idleVisible: Number(getComputedStyle(label).opacity) > 0,
        pending: getComputedStyle(node.querySelector(".yg-button-pending")).visibility,
      };
    });
    assert.deepEqual(reset, { idleVisible: true, pending: "hidden" });
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => window.updateAction("pending"));
  await host.getByRole("button", { name: "Saving", exact: true }).waitFor();
  assert.equal(await host.locator(".yg-button-pending canvas").count(), 0);
  await page.evaluate(() => window.updateAction("idle"));
  assert.equal(await width(action), initial);
  await page.emulateMedia({ reducedMotion: "no-preference" });
}

(async () => {
  const browser = await chromium.launch({
    channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
  });
  try {
    for (const width of [320, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(
        pathToFileURL(join(process.cwd(), "apps/guide/generated/components.html")).href,
      );
      await page.evaluate(() => {
        const host = document.createElement("div");
        host.id = "calibration-fixture";
        host.className = "yg-root";
        Object.assign(host.style, {
          position: "fixed",
          top: "20px",
          left: "20px",
          width: "min(280px, calc(100vw - 40px))",
          zIndex: "9999",
        });
        document.body.append(host);
      });
      await page.addScriptTag({ content: bundle });
      const host = page.locator("#calibration-fixture");
      await checkActionLabels(page, host);
      // Existing JavaScript callers with retired values fall back to the default.
      const sizes = { compact: 28, regular: 28, comfortable: 28, spacious: 28, touch: 28 };
      for (const [size, expected] of Object.entries(sizes)) {
        const button = host.getByRole("button", { name: `${size} icon` });
        const box = await button.boundingBox();
        assert.equal(Math.round(box.width), expected, `${size} width`);
        assert.equal(Math.round(box.height), expected, `${size} height`);
        await button.click();
      }
      assert.deepEqual(await page.evaluate(() => window.iconActions), Object.keys(sizes));
      for (const direction of ["ltr", "rtl"]) {
        await page.evaluate((value) => window.setFixtureDirection(value), direction);
        const trigger = host.getByRole("button", { name: "Open sheet" });
        await trigger.click();
        const sheet = page.getByRole("dialog", { name: "Settings" });
        await sheet.waitFor();
        const corners = await sheet.evaluate((node) => {
          const style = getComputedStyle(node);
          return [
            style.borderTopLeftRadius,
            style.borderTopRightRadius,
            style.borderBottomRightRadius,
            style.borderBottomLeftRadius,
          ].map(parseFloat);
        });
        if (width === 320) {
          assert(
            corners[0] > 0 && corners[1] > 0 && corners[2] === 0 && corners[3] === 0,
            `${direction} mobile sheet corners: ${corners}`,
          );
        } else if (direction === "ltr") {
          assert(
            corners[0] > 0 && corners[3] > 0 && corners[1] === 0 && corners[2] === 0,
            `LTR sheet corners: ${corners}`,
          );
        } else {
          assert(
            corners[1] > 0 && corners[2] > 0 && corners[0] === 0 && corners[3] === 0,
            `RTL sheet corners: ${corners}`,
          );
        }
        await page.keyboard.press("Escape");
        await sheet.waitFor({ state: "hidden" });
        assert.equal(
          await trigger.evaluate((node) => node === document.activeElement),
          true,
          "sheet restores focus",
        );
      }
      await page.close();
    }
    console.log("Icon button size targets and responsive directional sheet corners verified.");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
