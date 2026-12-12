const assert = require("node:assert/strict");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");

async function checkOpeningInk(menu, reducedMotion) {
  const observed = await menu.evaluate(async (node, reduced) => {
    const frame = () => new Promise(requestAnimationFrame);
    const deadline = performance.now() + 1500;
    do {
      await frame();
      const canvas = node.querySelector(".yg-shutter-veil");
      const slots = [...(CSS.highlights.get("yg-incoming") ?? [])].filter((range) =>
        node.contains(range.startContainer),
      );
      if (reduced) return !canvas && slots.length === 0;
      if (!canvas || !slots.length) continue;
      const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
      const hidden = slots.every((range) => {
        const label = range.startContainer.parentElement;
        const text = range.toString();
        return (
          label.closest('[role="menuitem"]') &&
          text.trim() &&
          Array.from(segmenter.segment(text)).length === 1 &&
          getComputedStyle(label, "::highlight(yg-incoming)").color === "rgba(0, 0, 0, 0)"
        );
      });
      const { width, height } = canvas;
      const pixels = canvas.getContext("2d").getImageData(0, 0, width, height).data;
      return {
        hidden,
        painted: pixels.some((value, i) => i % 4 === 3 && value > 0),
        pointerEvents: getComputedStyle(canvas).pointerEvents,
        labels: Array.from(node.querySelectorAll('[role="menuitem"]'), (item) => item.textContent),
      };
    } while (performance.now() < deadline);
    throw new Error("No incoming menu label slots observed");
  }, reducedMotion === "reduce");
  if (reducedMotion === "reduce") {
    assert.equal(observed, true, "Reduced motion must leave menu text untouched");
    return;
  }
  assert.deepEqual(observed, {
    hidden: true,
    painted: true,
    pointerEvents: "none",
    labels: ["Overview", "Notes", "Files"],
  });
}

async function assertMenuSettled(root) {
  const settled = await root.evaluate(async (node) => {
    await new Promise(requestAnimationFrame);
    return (
      !node.querySelector(".yg-shutter-veil") &&
      ![...(CSS.highlights.get("yg-incoming") ?? [])].some((r) => node.contains(r.startContainer))
    );
  });
  assert.equal(settled, true, "Menu input must immediately restore the real labels");
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const reducedMotion of ["no-preference", "reduce"]) {
      const page = await browser.newPage({ viewport: { width: 390, height: 850 }, reducedMotion });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(
        pathToFileURL(join(__dirname, "../apps/guide/generated/motion-patterns.html")).href +
          "#dynamic-menu",
      );
      const root = page.locator(".yg-action-menu-expanding");
      const trigger = root.getByRole("button", { name: "View actions" });
      await trigger.click();
      await page.waitForFunction(
        () => document.querySelector(".yg-action-menu-expanding")?.dataset.open === "true",
      );
      const menu = root.getByRole("menu", { name: "View actions" });
      await menu.waitFor({ state: "visible" });
      assert.equal(await menu.getByRole("menuitem").count(), 3);
      // Measure the expanded menu after its width and label wrapping settle.
      await root.evaluate((el) =>
        Promise.allSettled(
          el.getAnimations({ subtree: true }).map((animation) => animation.finished),
        ),
      );
      for (const item of await menu.getByRole("menuitem").all()) {
        assert.equal(await item.isVisible(), true);
        const box = await item.boundingBox();
        assert(
          box && box.width > 0 && box.height >= 28 && box.height <= 36,
          `menu items retain a compact desktop hit target (got ${box?.height}px)`,
        );
      }
      await trigger.click();
      assert.equal(await root.getAttribute("data-open"), "false");
      assert.equal(await root.locator('[role="menu"]').evaluate((node) => node.inert), true);
      await assertMenuSettled(root);
      await trigger.press("ArrowDown");
      assert.equal(await root.getAttribute("data-open"), "true");
      await checkOpeningInk(menu, reducedMotion);
      await menu.getByRole("menuitem").first().waitFor({ state: "visible" });
      await page.waitForFunction(() => document.activeElement?.getAttribute("role") === "menuitem");
      for (const name of ["Overview", "Notes", "Files"]) {
        assert.equal(await menu.getByRole("menuitem", { name, exact: true }).count(), 1);
      }
      await page.keyboard.press("ArrowDown");
      await assertMenuSettled(root);
      assert.equal(
        await menu
          .getByRole("menuitem", { name: "Notes" })
          .evaluate((el) => el === document.activeElement),
        true,
        "ArrowDown advances focus while the labels settle",
      );
      await page.keyboard.press("Escape");
      assert.equal(await root.getAttribute("data-open"), "false");
      await assertMenuSettled(root);
      assert.equal(
        await trigger.evaluate((node) => node === document.activeElement),
        true,
        "Escape restores trigger focus",
      );
      await trigger.click();
      await menu.waitFor({ state: "visible" });
      await checkOpeningInk(menu, reducedMotion);
      await menu.getByRole("menuitem", { name: "Notes" }).click();
      await page.waitForFunction(
        () => document.querySelector(".yg-action-menu-expanding")?.dataset.open === "false",
      );
      assert.match(await page.locator(".motion-pattern-article").textContent(), /Notes/);
      await assertMenuSettled(root);
      assert.equal(
        await trigger.evaluate((node) => node === document.activeElement),
        true,
        "selection restores trigger focus",
      );
      assert.deepEqual(errors, []);
      await page.close();
    }
    const touchPage = await browser.newPage({
      viewport: { width: 390, height: 850 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    await touchPage.goto(
      pathToFileURL(join(__dirname, "../apps/guide/generated/motion-patterns.html")).href +
        "#dynamic-menu",
    );
    const touchRoot = touchPage.locator(".yg-action-menu-expanding");
    await touchRoot.getByRole("button", { name: "View actions" }).click();
    await touchPage.waitForFunction(
      () => document.querySelector(".yg-action-menu-expanding")?.dataset.open === "true",
    );
    for (const item of await touchRoot.getByRole("menuitem").all()) {
      const box = await item.boundingBox();
      assert(box && box.height >= 44, `coarse menu item height expected >= 44, got ${box?.height}`);
    }
    await touchPage.close();
    console.log(
      "Action menu label replacement, cleanup, keyboard focus, selection, touch targets and reduced motion verified.",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
