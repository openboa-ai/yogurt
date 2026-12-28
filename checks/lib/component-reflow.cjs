const assert = require("node:assert/strict");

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
