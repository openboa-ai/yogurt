const assert = require("node:assert/strict");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");

const url =
  process.env.YOGURT_MOTION_URL ||
  pathToFileURL(join(__dirname, "../apps/guide/generated/motion-comparison.html")).href;
const output = process.env.YOGURT_CAPTURE_DIR;
const recording = process.env.YOGURT_RECORD_DIR;
const translations = (locator) =>
  locator.evaluate((node) => parseFloat(getComputedStyle(node).translate) || 0);

(async () => {
  const browser = await chromium.launch({
    channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
  });
  const problems = [];
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 900 },
      recordVideo: recording ? { dir: recording, size: { width: 960, height: 720 } } : undefined,
    });
    page.setDefaultTimeout(6000);
    page.on("pageerror", (problem) => problems.push(problem.message));
    await page.goto(url);
    await page.getByRole("heading", { name: "Component motion" }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    if (output)
      await page.screenshot({ path: join(output, "yogurt-motion-comparison.png"), fullPage: true });

    const candidate = (name) =>
      page
        .getByRole("region", { name, exact: true })
        .getByRole("group", { name: "Candidate", exact: true });
    const action = candidate("Button");
    const save = action.locator(".yg-button[data-result]");
    const result = action.getByRole("status");
    const states = [];
    await result.evaluate((node) => {
      window.motionResults = [];
      new MutationObserver(() => window.motionResults.push(node.dataset.result)).observe(node, {
        attributes: true,
        attributeFilter: ["data-result"],
      });
    });
    const before = await save.boundingBox();
    await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
    await page.mouse.down();
    await page.mouse.move(before.x - 12, before.y - 12);
    await page.mouse.up();
    assert.equal(await result.getAttribute("data-result"), "idle");
    await save.click();
    assert.equal(await save.getAttribute("aria-busy"), "true");
    await page.keyboard.press("Enter");
    await result.locator('xpath=self::*[@data-result="success"]').waitFor();
    await action.getByRole("button", { name: "Saved", exact: true }).waitFor();
    states.push(...(await result.evaluate(() => window.motionResults)));
    assert.deepEqual(states, ["pending", "success"]);
    await action.getByRole("combobox").click();
    await page.getByRole("option", { name: "Failure", exact: true }).click();
    await save.click();
    await result.locator('xpath=self::*[@data-result="failure"]').waitFor();
    await action.getByRole("button", { name: "Try again", exact: true }).waitFor();
    assert.deepEqual(await save.boundingBox(), before);

    const select = candidate("Select").getByRole("combobox", { name: "Workspace" });
    await select.evaluate((node) => node.scrollIntoView({ block: "center" }));
    await select.click();
    const listbox = page.getByRole("listbox");
    await listbox.waitFor();
    assert.equal(await select.getAttribute("aria-expanded"), "true");
    await page.keyboard.press("Escape");
    await listbox.waitFor({ state: "hidden" });
    assert(await select.evaluate((node) => document.activeElement === node));
    await select.focus();
    await page.keyboard.press("Space");
    await page.locator(".yg-select-popup [data-highlighted]").waitFor();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await listbox.waitFor({ state: "hidden" });
    assert.match(await select.innerText(), /Workshop/i);
    assert(await select.evaluate((node) => document.activeElement === node));
    await page.setViewportSize({ width: 1200, height: 520 });
    await select.evaluate((node) => {
      const top = node.getBoundingClientRect().top;
      window.scrollTo(0, window.scrollY + top - window.innerHeight + 50);
    });
    await select.click();
    await listbox.waitFor();
    assert(await select.evaluate((node) => node.getBoundingClientRect().bottom > innerHeight - 80));
    await page.keyboard.press("Escape");
    await listbox.waitFor({ state: "hidden" });
    await page.setViewportSize({ width: 1200, height: 900 });

    const segmented = candidate("Segmented control");
    const marker = segmented.locator(".yg-selection-marker");
    const start = await translations(marker);
    await segmented.locator("[data-segment-result]").evaluate((node) => {
      window.motionSelections = [];
      new MutationObserver(() => window.motionSelections.push(node.dataset.segmentResult)).observe(
        node,
        { attributes: true, attributeFilter: ["data-segment-result"] },
      );
    });
    await page.getByRole("button", { name: "Replay a quick reversal" }).click();
    await segmented.locator('[data-segment-result="activity"]').waitFor();
    assert.deepEqual(await page.evaluate(() => window.motionSelections), ["files", "activity"]);
    assert.equal(
      await segmented.locator('.yg-segment button[data-state="on"]').textContent(),
      "Activity",
    );
    await marker.evaluate(async (node) => {
      await new Promise(requestAnimationFrame);
      await Promise.all(
        node.getAnimations().map((animation) => animation.finished.catch(() => undefined)),
      );
    });
    assert.notEqual(await translations(marker), start);
    assert(
      await marker.evaluate(
        (node) =>
          Math.abs(
            node.getBoundingClientRect().left -
              node.parentElement.querySelector('[data-state="on"]').getBoundingClientRect().left,
          ) < 1,
      ),
    );

    const narrow = await browser.newPage({
      viewport: { width: 360, height: 700 },
      hasTouch: true,
      colorScheme: "dark",
      reducedMotion: "reduce",
    });
    narrow.setDefaultTimeout(6000);
    narrow.on("pageerror", (problem) => problems.push(problem.message));
    await narrow.goto(url);
    await narrow.locator("[data-motion-candidate] .yg-segment").waitFor();
    assert(await narrow.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await narrow.evaluate(() => window.scrollTo(0, 0));
    if (output)
      await narrow.screenshot({
        path: join(output, "yogurt-motion-comparison-dark.png"),
        fullPage: true,
      });
    assert.deepEqual(problems, []);
    await page.close();
    if (recording && output)
      await page.video().saveAs(join(output, "yogurt-motion-rehearsal.webm"));
    console.log(`Motion comparison passed in Chrome ${browser.version()} at 1200 and 360 px.`);
  } finally {
    await browser.close();
  }
})().catch((problem) => {
  console.error(problem);
  process.exitCode = 1;
});
