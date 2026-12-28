const assert = require("node:assert/strict");
const { buildSync } = require("esbuild");
const { launchBrowser, startSiteServer } = require("./lib/browser-harness.cjs");

// Record the visible glyphs, including any mistakenly swept siblings. Start
// in the input task so even a one-cell update is sampled on a busy runner.
async function updateBalance(page, origin, reduced) {
  await page.goto(`${origin}/components/metric-card`);
  const closing = page.getByText("Closing", { exact: true });
  await closing.waitFor();
  await page.evaluate(() => document.fonts.ready);
  const result = await closing.evaluate(async (label) => {
    const cards = [...document.querySelectorAll(".yg-metric-card")];
    const before = cards.map((card) => card.getBoundingClientRect().toJSON());
    const touched = new Set();
    let shifted = false;
    label.click();
    const end = performance.now() + 1500;
    do {
      await new Promise(requestAnimationFrame);
      for (const range of CSS.highlights.get("yg-incoming") ?? []) {
        if (!cards.some((card) => card.contains(range.startContainer))) continue;
        touched.add(`${range.startContainer.nodeValue}:${range.toString()}`);
      }
      shifted ||= cards.some((card, index) => {
        const { x, y, width, height } = card.getBoundingClientRect();
        const old = before[index];
        return x !== old.x || y !== old.y || width !== old.width || height !== old.height;
      });
      if (
        cards[0].textContent.includes("142,870") &&
        !document.querySelector(".yg-metric-card canvas")
      )
        break;
    } while (performance.now() < end);
    return {
      touched: [...touched].sort(),
      shifted,
      text: cards[0].querySelector(".yg-metric-value").textContent,
    };
  });
  assert.deepEqual(result, {
    touched: reduced ? [] : ["+4.83%:3", "142,870:7"],
    shifted: false,
    text: "$142,870.50",
  });
  await closing.click();
  assert.equal(await page.locator(".yg-metric-card canvas").count(), 0);
}

async function selectRow(row, reduced) {
  const sample = await row.evaluate(async (target) => {
    const pass = (el) => Number(getComputedStyle(el, "::before").getPropertyValue("--yg-pass"));
    const active = (el) => pass(el) > 0 && pass(el) < 1;
    const others = [...document.querySelectorAll(".yg-choice-row")].filter((el) => el !== target);
    const current = () => target.matches("[aria-current=true], [data-selected=true]");
    const before = current();
    let moved = false;
    let elsewhere = false;
    (target.querySelector("button") ?? target).click();
    const deadline = performance.now() + 1500;
    do {
      await new Promise(requestAnimationFrame);
      moved ||= active(target);
      elsewhere ||= others.some(active);
      if (
        current() &&
        (pass(target) === 1 ||
          !getComputedStyle(target, "::before").getPropertyValue("--yg-pass").trim() ||
          getComputedStyle(target, "::before").content === "none")
      )
        break;
    } while (performance.now() < deadline);
    return { before, current: current(), moved, elsewhere };
  });
  assert.deepEqual(sample, { before: false, current: true, moved: !reduced, elsewhere: false });
}

// The short readout finishes in the gap between the two distant glyphs.
// A later frame must still mask the second glyph, then release the registry.
async function concurrentInk(browser) {
  const page = await browser.newPage();
  try {
    const { outputFiles } = buildSync({
      entryPoints: ["packages/web/src/foundation/bayer-shutter.ts"],
      bundle: true,
      format: "iife",
      globalName: "shutter",
      write: false,
    });
    await page.setContent(`<style>div {position:relative;font:20px monospace} canvas{position:absolute;inset:0;width:100%;height:100%}</style>
      <div>1 &nbsp;&nbsp;&nbsp;&nbsp; 2<canvas></canvas></div><div>3<canvas></canvas></div>`);
    await page.addScriptTag({ content: outputFiles[0].text });
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await page.evaluate(() => {
      const frames = [];
      window.observedInk = frames;
      for (const contentEl of document.querySelectorAll("div")) {
        window.shutter.runCanvasSweep(
          contentEl.querySelector("canvas"),
          "optical",
          () => undefined,
          {
            contentEl,
          },
        );
      }
      requestAnimationFrame(function sample() {
        frames.push(
          [...(CSS.highlights.get("yg-incoming") ?? [])]
            .map((r) => r.toString())
            .sort()
            .join(""),
        );
        if (frames.length < 40) requestAnimationFrame(sample);
      });
    });
    await page.clock.runFor(700);
    const frames = await page.evaluate(() => window.observedInk);
    assert(frames.includes("13"), "both sweeps start together");
    assert(frames.includes("2"), "the second glyph is masked after its sibling sweep ends");
    assert.equal(await page.evaluate(() => CSS.highlights.has("yg-incoming")), false);
  } finally {
    await page.close();
  }
}

async function exercise(browser, origin, reduced) {
  const page = await browser.newPage({
    viewport: { width: reduced ? 390 : 1280, height: 860 },
    reducedMotion: reduced ? "reduce" : "no-preference",
    colorScheme: "dark",
    locale: "en-US",
  });
  page.setDefaultTimeout(5500);
  try {
    await updateBalance(page, origin, reduced);
    await page.goto(`${origin}/components/agent-row`);
    const agents = page.locator(".yg-agent-row");
    await selectRow(agents.nth(1), reduced);
    await selectRow(agents.first(), reduced);
    await page.goto(`${origin}/patterns/project-workspace`);
    await page.getByRole("tab", { name: /Sources/ }).click();
    const row = page.locator(".yg-resource-row").filter({ hasText: "Review guidelines" });
    await row.waitFor();
    await selectRow(row, reduced);
  } finally {
    await page.close();
  }
}
(async () => {
  const site = await startSiteServer();
  const browser = await launchBrowser({ engine: process.argv[2] });
  try {
    await concurrentInk(browser);
    for (const reduced of [false, true]) await exercise(browser, site.origin, reduced);
    console.log(
      "Metric positions and only the selected agent or project source respond to updates.",
    );
  } finally {
    await browser.close();
    await site.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
