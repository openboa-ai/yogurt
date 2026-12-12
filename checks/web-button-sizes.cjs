const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const [width, hasTouch] of [
      [320, false],
      [1440, false],
      [320, true],
    ]) {
      const page = await b.newPage({
        viewport: { width, height: 950 },
        hasTouch,
        colorScheme: width === 320 ? "dark" : "light",
      });
      await page.goto(
        `${pathToFileURL(join(process.cwd(), "apps/guide/generated/components.html")).href}#button`,
      );
      const section = page.locator(".variation .specimen");
      await section.waitFor();
      const sizes = { Compact: 24, Regular: 28, Comfortable: 32, Spacious: 44, Touch: 44 };
      for (const [label, height] of Object.entries(sizes)) {
        const button = section.getByRole("button", { name: label, exact: true });
        await button.waitFor();
        await button.scrollIntoViewIfNeeded();
        const [target, face, clip, top, bottom] = await button.evaluate((node) => {
          const rect = node.getBoundingClientRect();
          const hits = (y) => node.contains(document.elementFromPoint(rect.x + rect.width / 2, y));
          return [
            rect.height,
            node.clientHeight,
            getComputedStyle(node).backgroundClip,
            hits(rect.top + 1),
            hits(rect.bottom - 1),
          ];
        });
        const faceHeight = hasTouch ? Math.min(36, height + 4) : height - (height === 44 ? 8 : 4);
        assert.equal(target, hasTouch ? 44 : height, label);
        assert.equal(face, faceHeight, label);
        assert.equal(clip, "padding-box");
        assert(top && bottom, `${label} must accept a press above and below its face`);
        await button.click();
        await section
          .getByRole("status")
          .filter({ hasText: `${label} action selected.` })
          .waitFor();
      }
      const pill = section.getByRole("button", { name: "Keep draft" });
      assert(
        (await pill.evaluate((node) => parseInt(getComputedStyle(node).borderRadius, 10))) > 50,
      );
      await page.goto(
        pathToFileURL(join(process.cwd(), "apps/guide/generated/components.html")).href +
          "#icon-button",
      );
      const iconSpecimen = page.locator(".variation .specimen");
      for (const [name, height, glyphWidth] of [
        ["Find a view", 24, 14],
        ["Add a view", 28, 16],
        ["Copy a view", 32, 20],
        ["Save a view", 44, 20],
        ["Close views", 44, 20],
      ]) {
        const button = iconSpecimen.getByRole("button", { name, exact: true });
        const geometry = await button.evaluate((node) => {
          const button = node.getBoundingClientRect();
          const icon = node.querySelector("svg").getBoundingClientRect();
          return [
            button.width,
            button.height,
            icon.width,
            Math.abs(button.x + button.width / 2 - icon.x - icon.width / 2),
            Math.abs(button.y + button.height / 2 - icon.y - icon.height / 2),
          ];
        });
        const target = hasTouch ? 44 : height;
        assert.deepEqual(geometry, [target, target, glyphWidth, 0, 0], name);
        assert.equal(await button.evaluate((node) => node.clientHeight === node.clientWidth), true);
      }
      await iconSpecimen.getByRole("button", { name: "Copy a view" }).press("Enter");
      await iconSpecimen.getByRole("status").filter({ hasText: "View copied." }).waitFor();
      await page.close();
    }
    console.log("Five button sizes, pill shape and actions verified at 320 and 1440 px.");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
