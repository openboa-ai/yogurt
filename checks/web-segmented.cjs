const { chromium } = require(`${process.cwd()}/node_modules/playwright-core`);
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");
const assert = require("node:assert/strict");

async function checkTabReversal(page) {
  const tabs = page.locator('.specimen[data-component="tabs"] .yg-tabs[data-presentation="pill"]');
  await tabs.locator(".yg-selection-marker[data-ready]").waitFor();
  await tabs.scrollIntoViewIfNeeded();
  assert.equal(await tabs.locator(".yg-shutter-veil").count(), 0);
  const samples = await tabs.evaluate(async (root) => {
    await document.fonts.ready;
    const frame = () => new Promise(requestAnimationFrame);
    await frame();
    const marker = root.querySelector(".yg-selection-marker");
    const start = root.querySelector('[role="tab"][aria-selected="true"]');
    const end = root.querySelector('[role="tab"]:not([aria-selected="true"], :disabled)');
    const inkRanges = () =>
      [...(CSS.highlights.get("yg-incoming") ?? [])].filter((r) => root.contains(r.startContainer));
    const incoming = (tab) => {
      const panel = document.getElementById(tab.getAttribute("aria-controls"));
      const ranges = inkRanges();
      return (
        !panel.hidden &&
        panel.querySelector('.yg-causal-shutter[data-mode="optical"] .yg-shutter-veil') !== null &&
        root.querySelectorAll(".yg-shutter-veil").length === 1 &&
        ranges.length > 0 &&
        ranges.every((r) => panel.contains(r.startContainer))
      );
    };
    const x = (el) => el.getBoundingClientRect().left;
    const destination = document
      .getElementById(end.getAttribute("aria-controls"))
      .querySelector(".yg-causal-shutter-content");
    destination.style.backgroundColor = "rgb(121, 121, 121)";
    const origin = x(marker);
    const progress = () => (x(marker) - origin) / (x(end) - x(start));
    end.click();
    await frame();
    await frame();
    await frame();
    const outbound = progress();
    const firstArrival = incoming(end);
    const paint = destination
      .getAnimations()
      .find((a) =>
        a.effect.getKeyframes().some((frame) => frame.backgroundColor === "rgb(121, 121, 121)"),
      );
    const outgoing = inkRanges();
    const ink = getComputedStyle(end).mixBlendMode;
    const front = getComputedStyle(marker);
    const pattern = front.maskImage !== "none";
    const depth = Math.max(
      parseFloat(front.getPropertyValue("--yg-edge-left")),
      parseFloat(front.getPropertyValue("--yg-edge-right")),
    );
    start.click();
    await frame();
    await frame();
    await frame();
    const panel = root.querySelector('[role="tabpanel"]:not([hidden])');
    destination.style.removeProperty("background-color");
    return {
      paintReleased: paint?.playState === "idle",
      outbound,
      firstArrival,
      returnArrival: incoming(start),
      released: outgoing.every((range) => !CSS.highlights.get("yg-incoming")?.has(range)),
      ink,
      pattern,
      depth,
      returning: progress(),
      reversed: start.getAttribute("aria-selected"),
      panelMotion: getComputedStyle(panel).animationName,
    };
  });
  assert(samples.outbound > 0 && samples.outbound < 1, JSON.stringify(samples));
  assert(samples.returning > 0 && samples.returning < 1, JSON.stringify(samples));
  assert.equal(samples.reversed, "true");
  assert(samples.paintReleased, "A changed surface must settle and release when reversed");
  assert(
    samples.firstArrival && samples.returnArrival && samples.released,
    JSON.stringify(samples),
  );
  assert(samples.pattern && samples.depth > 0 && samples.depth <= 16, JSON.stringify(samples));
  assert.equal(samples.ink, "difference", "The moving pill must carry contrast across the label");
  assert.equal(samples.panelMotion, "none");
  await page.waitForFunction(
    (root) => {
      const marker = root.querySelector(".yg-selection-marker").getBoundingClientRect();
      const active = root.querySelector('[aria-selected="true"]').getBoundingClientRect();
      return (
        !root.querySelector(".yg-selection-marker[data-moving]") &&
        !root.querySelector(".yg-shutter-veil") &&
        Math.abs(marker.x - active.x) < 1 &&
        Math.abs(marker.width - active.width) < 1
      );
    },
    await tabs.elementHandle(),
  );
  assert.equal(
    await tabs.locator(".yg-selection-marker").evaluate((el) => getComputedStyle(el).maskImage),
    "none",
  );
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [320, 1440]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        colorScheme: width === 320 ? "dark" : "light",
      });
      const guide = pathToFileURL(join(process.cwd(), "apps/guide/generated/components.html")).href;
      await page.goto(`${guide}#segmented-control`);
      const root = page
        .locator('.specimen[data-component="segmented-control"] .yg-segment')
        .first();
      await root.waitFor();
      const buttons = root.locator(":scope > button");
      assert((await buttons.count()) >= 2);
      const before = await root.locator('button[data-state="on"]').innerText();
      const target = buttons.nth(1);
      await target.click();
      assert.equal(await target.getAttribute("data-state"), "on");
      const track = await root.evaluate((el) => ({
        shadow: getComputedStyle(el).boxShadow,
        padding: getComputedStyle(el).padding,
        outline: getComputedStyle(el).outlineStyle,
        gap: getComputedStyle(el).columnGap,
      }));
      assert(track.shadow.includes("inset"), "segmented track carries subtle inset groove cue");
      assert.equal(track.padding, "2px");
      assert.equal(track.gap, "2px");
      assert.equal(
        await buttons.first().evaluate((el) => getComputedStyle(el).paddingInlineStart),
        width === 320 ? "9.6px" : "10px",
      );
      assert.equal(
        await buttons.first().evaluate((el) => getComputedStyle(el).paddingInlineEnd),
        width === 320 ? "9.6px" : "10px",
      );
      const marker = root.locator(".yg-selection-marker");
      await page.waitForTimeout(700);
      assert(await marker.isVisible());
      const [m, b] = await Promise.all([marker.boundingBox(), target.boundingBox()]);
      assert(Math.abs(m.x - b.x) < 2 && Math.abs(m.width - b.width) < 2);
      await buttons.first().focus();
      await buttons.first().press("Space");
      assert.notEqual(
        await root.locator('button[data-state="on"]').innerText(),
        await target.innerText(),
      );
      await page.waitForTimeout(700);
      const focus = await buttons.first().evaluate((el) => ({
        outline: getComputedStyle(el).outlineStyle,
        shadow: getComputedStyle(el).boxShadow,
      }));
      assert.equal(focus.outline, "none");
      assert.notEqual(focus.shadow, "none");
      console.log(
        JSON.stringify({
          width,
          before,
          track,
          selection: await root.locator('button[data-state="on"]').innerText(),
        }),
      );
      await page.goto(`${guide}#tabs`);
      const rail = page.getByRole("tablist", { name: "Workspace view" });
      await rail.locator(".yg-selection-marker[data-ready]").waitFor();
      const corners = await rail.evaluate((node) =>
        [node, node.querySelector('[role="tab"]'), node.querySelector(".yg-selection-marker")].map(
          (item) => getComputedStyle(item).borderRadius,
        ),
      );
      assert.deepEqual(corners, ["4px", "2px", "2px"]);
      if (width === 1440) {
        await checkTabReversal(page);
        const list = page.getByRole("tablist", { name: "Project details" });
        const tab = list.getByRole("tab", { selected: true });
        await tab.press("Home");
        assert.equal(
          await tab.evaluate((el) => getComputedStyle(el).boxShadow),
          focus.shadow,
          "A selected underline must keep the same keyboard ring as a segment",
        );
        await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
        await tab.press("End");
        assert.equal(await tab.evaluate((el) => getComputedStyle(el).outlineStyle), "solid");
        assert.equal(await page.locator(".yg-tabs .yg-shutter-veil").count(), 0);
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
