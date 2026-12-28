const { chromium } = require("playwright-core");
const { openPreview } = require("./lib/guide.cjs");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [320, 390, 1440]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        hasTouch: width === 390,
        isMobile: width === 390,
      });
      const sample = await openPreview(page, "text-formatting");
      const bold = sample.getByRole("button", { name: "Bold" });
      const italic = sample.getByRole("button", { name: "Italic" });
      for (const control of [bold, italic]) {
        assert.equal((await control.boundingBox()).height, 28);
        if (width === 390) await control.tap();
        else await control.press("Enter");
        assert.equal(await control.getAttribute("aria-pressed"), "true");
      }
      await sample.locator("strong em").waitFor();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await bold.press("Space");
      assert.equal(await bold.getAttribute("aria-pressed"), "false");
      await sample.locator("strong").waitFor({ state: "hidden" });
      assert.equal(await italic.getAttribute("aria-pressed"), "true");
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
