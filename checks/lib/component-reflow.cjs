const assert = require("node:assert/strict");
const { readFileSync, readdirSync } = require("node:fs");
const path = require("node:path");

// Let the browser parse nested rules, shorthands and media queries. Zero is
// unitless in authored CSS but may be reported as 0px by the browser.
function checkGeometry(sources) {
  const violations = [];
  function inspect(rules, file) {
    for (const rule of rules) {
      if (rule.cssRules) inspect(rule.cssRules, file);
      if (!rule.style) continue;
      for (const property of rule.style) {
        if (
          !/^(?:(?:row-|column-)?gap|(?:scroll-)?(?:margin|padding)(?:-.+)?|border-.*radius|(?:min-|max-)?(?:width|height|inline-size|block-size)|font-size|line-height)$/.test(
            property,
          )
        )
          continue;
        const value = rule.style.getPropertyValue(property);
        if (/(?:^|[^\w.])(?:[1-9]\d*(?:\.\d+)?|0?\.\d*[1-9]\d*)px\b/.test(value))
          violations.push([file, rule.selectorText, property, value]);
      }
    }
  }
  for (const [file, css] of sources) {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    inspect(sheet.cssRules, file);
  }
  return violations;
}

// A wide browser can host a small inspector. Constrain only the host and leave the
// rendered component, including any intentional local scrollers, in control of layout.
async function checkFit(stage) {
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const errors = [];
  for (const root of [stage, ...document.querySelectorAll(".variant-body")]) {
    const body = root.querySelector(".specimen-inner");
    if (body.scrollWidth > body.clientWidth + 1) errors.push("content wider than panel");
    const calendar = body.querySelector(".yg-calendar");
    if (calendar) {
      const heading = calendar.querySelector(".yg-calendar-heading");
      const label = document.createRange();
      label.selectNodeContents(heading);
      if (label.getClientRects().length > 1) errors.push("month label split across lines");
      if (body.clientWidth === 240 && calendar.scrollWidth > calendar.clientWidth + 1)
        errors.push("ordinary date grid wider than panel");
    }
    const visible = [];
    for (const control of body.querySelectorAll(
      'button, a[href], input:not([type=hidden]), textarea, select, [role="button"], [role="radio"], [role="switch"]',
    )) {
      const rect = control.getBoundingClientRect();
      const style = getComputedStyle(control);
      if (
        rect.width <= 1 ||
        rect.height <= 1 ||
        style.visibility === "hidden" ||
        style.opacity === "0"
      )
        continue;
      for (const [other, box] of visible) {
        if (other.contains(control)) continue;
        const dx = Math.min(rect.right, box.right) - Math.max(rect.left, box.left);
        const dy = Math.min(rect.bottom, box.bottom) - Math.max(rect.top, box.top);
        if (dx > 1 && dy > 1) errors.push(`${other.className} overlaps ${control.className}`);
      }
      visible.push([control, rect]);
    }
  }
  return errors;
}

async function checkReflow(browser, url, catalog) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  try {
    const failures = [];
    page.on("pageerror", (error) => failures.push(error.message));
    await page.goto(url);
    const styles = path.resolve(__dirname, "../../design/styles");
    const sources = readdirSync(styles)
      .filter((name) => /^ui-.*\.css$/.test(name) && name !== "ui-tokens.css")
      .map((name) => [name, readFileSync(path.join(styles, name), "utf8")]);
    assert(sources.length > 0);
    assert.deepEqual(await page.evaluate(checkGeometry, sources), []);
    const probe = "@media (width > 0px) { .row { gap: 7px; padding: var(--yg-inset-regular); } }";
    assert((await page.evaluate(checkGeometry, [["probe", probe]])).length > 0);
    await page.addStyleTag({
      content: `
      .specimen { inline-size: var(--panel); padding: 0; }
      .specimen > .specimen-inner { inline-size: 100%; max-inline-size: 100%; }
    `,
    });
    await page.evaluate(() => document.fonts.ready);
    for (const [width, scale] of [
      [240, 100],
      [320, 200],
    ]) {
      await page.evaluate(
        ([width, scale]) => {
          document.documentElement.style.fontSize = `${scale}%`;
          document.documentElement.style.setProperty("--panel", `${width}px`);
        },
        [width, scale],
      );
      for (const { id } of catalog) {
        await page.evaluate((id) => {
          location.hash = id;
        }, id);
        const stage = page.locator(`.specimen[data-component="${id}"]`);
        const errors = await stage.evaluate(checkFit);
        if (errors.length) failures.push({ id, width, scale, errors });
      }
    }
    assert.deepEqual(failures, []);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "100%";
      document.documentElement.style.setProperty("--panel", "296px");
      location.hash = "free-culture-tray";
    });
    const rail = page.locator('.specimen[data-component="free-culture-tray"] .yg-coordinate-rail');
    await rail.waitFor();
    for (const selector of [".yg-coordinate-rail-item", ".yg-culture-slot"]) {
      const rows = await page
        .locator(`.specimen[data-component="free-culture-tray"] ${selector}`)
        .evaluateAll((items) => {
          const positions = items.map((item) => Math.round(item.getBoundingClientRect().top));
          return [...new Set(positions)].map((y) => positions.filter((v) => v === y).length);
        });
      assert.deepEqual(rows, [3, 3], selector);
    }
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    const choice = rail.getByRole("radio").last();
    await choice.click();
    await choice.focus();
    for (const width of [720, 240, 480]) {
      await page.evaluate(
        (width) => document.documentElement.style.setProperty("--panel", `${width}px`),
        width,
      );
      await rail.evaluate(checkMarker);
    }
  } finally {
    await page.close();
  }
}

// Moving the same control between rows must preserve the checked item and keyboard focus.
async function checkMarker(rail) {
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const selected = rail.querySelector("[role=radio][aria-checked=true]");
  if (selected !== document.activeElement || selected !== rail.querySelector("button:last-of-type"))
    throw new Error("Reflow moved the active selection");
  const mark = rail.querySelector(".yg-coordinate-rail-carriage").getBoundingClientRect();
  const item = selected.getBoundingClientRect();
  if (["left", "right", "top", "bottom"].some((side) => Math.abs(mark[side] - item[side]) > 1))
    throw new Error("Selection marker detached from the active row");
}

module.exports = { checkReflow };
