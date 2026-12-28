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
          committedFill: getComputedStyle(option).backgroundColor,
          checks: panel.querySelectorAll(".yg-select-option-check").length,
          labelEdge: option.querySelector(".yg-select-option-label").getBoundingClientRect().left,
          valueEdge: trigger.querySelector(".yg-select-value").getBoundingClientRect().left,
          optionCorner: getComputedStyle(option).borderTopLeftRadius,
          corner: getComputedStyle(panel).borderTopLeftRadius,
          background: getComputedStyle(panel).backgroundColor,
        };
      });
      assert.equal(metrics.checks, 1);
      assert.equal(metrics.committedFill, "rgba(0, 0, 0, 0)");
      assert.equal(metrics.corner, `${radius.menu}px`);
      assert.ok(
        metrics.optionHeight >= (touch ? control.regular : brand.space[24]),
        JSON.stringify(metrics),
      );
      assert.ok(
        Math.abs(metrics.panel.width - metrics.field.width) <= 1 &&
          Math.abs(metrics.panel.x - metrics.field.x) <= 1 &&
          Math.abs(metrics.labelEdge - metrics.valueEdge) <= 1,
        JSON.stringify(metrics),
      );
      assert.equal(metrics.optionCorner, `${radius.menu - brand.space[4]}px`);
      if (!touch) {
        await page.keyboard.press("ArrowDown");
        const active = listbox.locator("[role=option][data-highlighted]");
        await active.waitFor();
        assert.match(await active.innerText(), /Meatball/);
        assert.match(
          await listbox.locator("[data-selected][role=option]").innerText(),
          /Sourdough/,
        );
        const focus = await active.evaluate(async (element) => {
          const style = getComputedStyle(element);
          await Promise.allSettled(element.getAnimations().map((animation) => animation.finished));
          const expected = document.createElement("span");
          expected.style.backgroundColor = "var(--yg-state-active)";
          expected.style.color = "var(--yg-text)";
          element.append(expected);
          const token = getComputedStyle(expected);
          const result = {
            surface: style.backgroundColor,
            ink: style.color,
            shadow: style.boxShadow,
            marker: getComputedStyle(element, "::before").content,
            active: token.backgroundColor,
            text: token.color,
          };
          expected.remove();
          return result;
        });
        assert.equal(focus.shadow, "none");
        assert.equal(focus.surface, focus.active);
        assert.equal(focus.ink, focus.text);
        assert.equal(focus.marker, "none");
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
        await select.click();
        await listbox.waitFor();
        const bg = await page
          .locator(".yg-select-popup[data-open]")
          .evaluate((el) => getComputedStyle(el).backgroundColor);
        assert.notEqual(bg, "rgba(0, 0, 0, 0)");
        seen.push([theme, bg]);
        await page.keyboard.press("Escape");
        await listbox.waitFor({ state: "hidden" });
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
