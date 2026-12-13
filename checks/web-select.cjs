const { chromium } = require("playwright-core");
const { buildSync } = require("esbuild");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const assert = require("node:assert/strict");
const brand = require("../design/tokens/brand.json");
const { control, radius } = brand;

const gallery = pathToFileURL(resolve(__dirname, "../apps/guide/generated/components.html")).href;
const refBundle = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    loader: "jsx",
    contents: `
      import React, { useEffect, useRef } from "react";
      import { createRoot } from "react-dom/client";
      import { Select } from "./packages/web/src/controls/choice-controls.tsx";
      const opts = [{ id: "a", label: "Alpha" }, { id: "b", label: "Beta" }];
      function RefProbe() {
        const objRef = useRef(null);
        useEffect(() => {
          window.__selectRefProbe = {
            hasObjRef: Boolean(objRef.current),
            objTag: objRef.current?.tagName ?? null,
            focusObj() {
              objRef.current?.focus();
              return document.activeElement === objRef.current;
            },
          };
        }, []);
        return (
          <>
            <Select ref={objRef} label="Object ref select" options={opts} defaultValue="a" />
            <Select
              ref={(node) => {
                if (node) window.__selectCallbackRefTag = node.tagName;
              }}
              label="Callback ref select"
              options={opts}
              defaultValue="b"
            />
          </>
        );
      }
      createRoot(document.getElementById("select-ref-probe")).render(<RefProbe />);
    `,
  },
  bundle: true,
  write: false,
  platform: "browser",
  format: "iife",
  loader: { ".css": "empty", ".module.css": "empty" },
}).outputFiles[0].text;

(async () => {
  const browser = await chromium.launch({
    channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
  });
  const seen = [],
    problems = [];
  try {
    for (const [theme, width, touch] of [
      ["light", 1120, false],
      ["dark", 1120, false],
      ["light", 320, true],
    ]) {
      const context = await browser.newContext({
        colorScheme: theme,
        viewport: { width, height: 800 },
        deviceScaleFactor: 2,
        hasTouch: touch,
        isMobile: touch,
      });
      const page = await context.newPage();
      page.on("pageerror", (e) => problems.push(String(e)));
      await page.goto(`${gallery}#select`);
      await page.evaluate(() => document.fonts.ready);
      const select = page.getByRole("combobox", { name: "Project", exact: true });
      if (touch) await select.tap();
      else await select.click();
      const listbox = page.getByRole("listbox");
      await listbox.waitFor();
      await page.locator(".yg-select-popup[data-open]:not([data-starting-style])").waitFor();
      await page.evaluate(() =>
        Promise.all(
          Array.from(document.querySelectorAll(".yg-select-popup")).flatMap((el) =>
            el.getAnimations().map((a) => a.finished.catch(() => undefined)),
          ),
        ),
      );
      const metrics = await page.evaluate(() => {
        const trigger = document.querySelector(".specimen .yg-select-trigger");
        const panel =
          document.querySelector(".yg-select-popup[data-open]") ||
          document.querySelector(".yg-select-popup");
        const option = panel.querySelector('[role="option"]');
        return {
          field: trigger.getBoundingClientRect().toJSON(),
          panel: panel.getBoundingClientRect().toJSON(),
          optionHeight: option.getBoundingClientRect().height,
          corner: getComputedStyle(panel).borderTopLeftRadius,
          background: getComputedStyle(panel).backgroundColor,
        };
      });
      assert.equal(metrics.corner, `${radius.menu}px`);
      assert.ok(
        metrics.optionHeight >= (touch ? control.touch : control.compact),
        JSON.stringify(metrics),
      );
      assert.ok(
        metrics.panel.width >= 160 && Math.abs(metrics.panel.x - metrics.field.x) <= 2,
        JSON.stringify(metrics),
      );
      if (!touch) {
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("Escape");
        await listbox.waitFor({ state: "hidden" });
        assert.match(await select.innerText(), /Sourdough/);
        await select.focus();
        await page.keyboard.press("Space");
        await page.locator(".yg-select-popup [data-highlighted]").waitFor();
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("Enter");
        await listbox.waitFor({ state: "hidden" });
        assert.match(await select.innerText(), /Meatball/);
        await select.click();
        await listbox.waitFor();
        await page.getByRole("option", { name: "Yogurt", exact: true }).click();
        await listbox.waitFor({ state: "hidden" });
        assert.match(await select.innerText(), /Yogurt/);
        for (const name of ["Paper", "Mist"]) {
          await page.getByRole("radio", { name, exact: true }).click();
          await select.click();
          await listbox.waitFor();
          const bg = await page
            .locator(".yg-select-popup[data-open]")
            .evaluate((el) => getComputedStyle(el).backgroundColor);
          seen.push([theme, name, bg]);
          await page.keyboard.press("Escape");
          await listbox.waitFor({ state: "hidden" });
        }
      } else {
        await page.getByRole("option", { name: "Yogurt", exact: true }).tap();
        await listbox.waitFor({ state: "hidden" });
        assert.match(await select.innerText(), /Yogurt/);
      }
      seen.push(metrics);
      if (theme === "light" && !touch) {
        await page.evaluate(() => {
          const host = document.createElement("div");
          host.id = "select-ref-probe";
          host.className = "yg-root";
          document.body.append(host);
        });
        await page.addScriptTag({ content: refBundle });
        await page.waitForFunction(() => Boolean(window.__selectRefProbe?.hasObjRef));
        const refState = await page.evaluate(() => ({
          objTag: window.__selectRefProbe.objTag,
          callbackTag: window.__selectCallbackRefTag,
          focused: window.__selectRefProbe.focusObj(),
        }));
        assert.deepEqual(
          refState,
          { objTag: "BUTTON", callbackTag: "BUTTON", focused: true },
          "Select must forward object and callback refs to its focusable trigger",
        );
      }
      await context.close();
    }
    assert.deepEqual(problems, []);
    console.log(JSON.stringify({ browser: browser.version(), seen: seen.length }, null, 2));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
