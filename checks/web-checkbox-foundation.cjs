const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");
const assert = require("node:assert/strict");
const checkboxSize = require("../design/tokens/ui.json").geometry["checkbox-size"];

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [320, 1440]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        colorScheme: width === 320 ? "dark" : "light",
      });
      const gallery = pathToFileURL(
        join(process.cwd(), "apps/guide/generated/components.html"),
      ).href;
      await page.goto(`${gallery}#checkbox`);
      const control = page
        .locator('.specimen[data-component="checkbox"]')
        .getByRole("checkbox", { name: "Include archived views" });
      await control.waitFor();
      const box = await control.boundingBox();
      assert.equal(box.width, checkboxSize);
      assert.equal(box.height, checkboxSize);
      const frame = () =>
        control.evaluate((el) => {
          const style = getComputedStyle(el);
          return [style.borderWidth, style.outlineStyle, style.backgroundColor];
        });
      const [border, outline, fill] = await frame();
      assert.equal(border, "0px");
      assert.equal(outline, "none");
      assert.notEqual(fill, "rgba(0, 0, 0, 0)");
      await control.hover();
      assert.equal((await frame())[0], "0px");
      const before = await control.getAttribute("aria-checked");
      await control.focus();
      await page.keyboard.press("Space");
      assert.notEqual(await control.getAttribute("aria-checked"), before);
      await page.emulateMedia({ forcedColors: "active" });
      assert.equal(await control.evaluate((el) => getComputedStyle(el).borderWidth), "1px");
      await page.emulateMedia({ forcedColors: "none", reducedMotion: "reduce" });
      await control.press("Space");
      assert.equal(await control.getAttribute("aria-checked"), before);
      assert.equal(
        await control
          .locator(".yg-checkbox-check")
          .evaluate((el) => getComputedStyle(el).strokeDashoffset),
        "0px",
      );
      const variation = page.locator(".variation .specimen");
      const form = variation.getByRole("form", { name: "Checkbox form" });
      assert.equal(await form.evaluate((el) => new FormData(el).get("notes")), "include");
      const notes = form.getByRole("checkbox", { name: "Include notes" });
      await notes.uncheck();
      assert.equal(await form.evaluate((el) => new FormData(el).get("notes")), null);
      assert.equal(
        await variation
          .getByRole("checkbox", { name: "Some records selected" })
          .getAttribute("aria-checked"),
        "mixed",
      );
      assert(await variation.getByRole("checkbox", { name: "Unavailable option" }).isDisabled());
      await page.mouse.move(0, 0);
      for (const [id, role] of [
        ["checkbox", "checkbox"],
        ["radio-group", "radio"],
      ]) {
        await page.goto(`${gallery}#${id}`);
        const rest = page
          .locator(
            `.specimen[data-component="${id}"] [role="${role}"][aria-checked="false"]:not(:disabled)`,
          )
          .first();
        const ratio = await rest.evaluate((node) => {
          const ctx = document.createElement("canvas").getContext("2d");
          const luminance = () => {
            const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, (n) => {
              const c = n / 255;
              return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          };
          const layers = [];
          for (let el = node; el; el = el.parentElement)
            layers.unshift(getComputedStyle(el).backgroundColor);
          for (const color of layers.slice(0, -1)) {
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, 1, 1);
          }
          const surface = luminance();
          ctx.fillStyle = layers.at(-1);
          ctx.fillRect(0, 0, 1, 1);
          const face = luminance();
          return (Math.max(face, surface) + 0.05) / (Math.min(face, surface) + 0.05);
        });
        assert(ratio >= 3, `${id} at ${width}px needs a distinct resting face, got ${ratio}`);
      }
      await page.close();
    }
    console.log("Checkbox dimensions, keyboard and forced colors verified at 320 and 1440 px.");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
