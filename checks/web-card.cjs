const { openExample } = require("./lib/guide.cjs");
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [320, 1440]) {
      const page = await browser.newPage({
        viewport: { width, height: 950 },
        colorScheme: width === 320 ? "dark" : "light",
      });
      await openExample(page, `card`);
      const specimen = page.locator('.specimen[data-component="card"]');
      const card = specimen.locator(".yg-card");
      await card.waitFor();
      assert.equal(await page.locator('[data-variant-component="card"]').count(), 0);
      const measure = () =>
        card.evaluate((el) => {
          const style = getComputedStyle(el);
          return {
            padding: style.padding,
            gap: style.gap,
            radius: style.borderRadius,
            border: style.borderTopWidth,
            shadow: style.boxShadow,
            titleSize: getComputedStyle(el.querySelector(".yg-card-header-copy .yg-heading"))
              .fontSize,
            fits:
              el.scrollWidth <= el.clientWidth + 1 &&
              el.offsetWidth <= el.parentElement.clientWidth + 1,
          };
        });
      const basis = await measure();
      assert.deepEqual(basis, {
        padding: "8px",
        gap: "6px",
        radius: "8px",
        border: "0px",
        shadow: "none",
        titleSize: "14px",
        fits: true,
      });
      const name = card.getByRole("textbox", { name: "View name" });
      await name.fill("");
      await card.getByText("Enter a name for this view.").waitFor();
      assert.equal(await card.getByRole("button", { name: "Save name" }).isDisabled(), true);
      assert.deepEqual(await measure(), basis);
      await name.fill("Weekly notes");
      await card.getByRole("button", { name: "Save name" }).click();
      await name.fill("Next review");
      await card.getByRole("heading", { name: "Weekly notes" }).waitFor();
      assert.equal(
        await name.inputValue(),
        "Next review",
        "A pending save must preserve a later draft",
      );
      await card.getByRole("button", { name: "Discard" }).click();
      assert.equal(await name.inputValue(), "Weekly notes");
      assert.deepEqual(await measure(), basis);
      await page.close();
    }
    console.log("Card geometry, validation and save verified at 320 and 1440 px.");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
