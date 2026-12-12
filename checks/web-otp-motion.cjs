const assert = require("node:assert/strict");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright-core");

(async () => {
  const browser =
    process.argv[2] === "webkit"
      ? await webkit.launch()
      : await chromium.launch({ channel: "chrome" });
  try {
    for (const reducedMotion of ["no-preference", "reduce"]) {
      const page = await browser.newPage({ viewport: { width: 320, height: 850 }, reducedMotion });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(
        pathToFileURL(join(__dirname, "../apps/guide/generated/motion-patterns.html")).href +
          "#otp",
      );
      const input = page.getByRole("textbox", { name: "Verification code" });
      const otp = page.locator(".yg-otp");
      await otp.waitFor();
      const cells = otp.locator("[data-slot=otp-input-slot]");
      assert.equal(await cells.count(), 6);
      const backgrounds = () =>
        cells.evaluateAll((nodes) =>
          nodes.map((node) => getComputedStyle(node, "::before").backgroundColor),
        );
      const resting = await backgrounds();
      const checkFirstSlot = async () => {
        assert.equal(await cells.first().getAttribute("data-active"), "");
        assert.equal(await otp.locator("[data-active]").count(), 1);
        assert.deepEqual((await backgrounds()).slice(1), resting.slice(1));
        assert.notEqual((await backgrounds())[0], resting[0]);
        assert.equal(await otp.evaluate((node) => getComputedStyle(node).outlineStyle), "none");
      };
      await input.click();
      await checkFirstSlot();
      await input.press("Shift+Tab");
      assert.equal(await otp.locator("[data-active]").count(), 0);
      await page.waitForFunction(
        (expected) =>
          [...document.querySelectorAll(".yg-otp [data-slot=otp-input-slot]")].every(
            (node, index) => getComputedStyle(node, "::before").backgroundColor === expected[index],
          ),
        resting,
      );
      assert.deepEqual(await backgrounds(), resting);
      await page.keyboard.press("Tab");
      await checkFirstSlot();
      await input.press("7");
      assert.equal(await input.inputValue(), "7");
      const handoff = await cells.nth(1).evaluate((slot) => {
        const mask = () => getComputedStyle(slot, "::before");
        const animations = slot.getAnimations({ subtree: true });
        const edge = animations.find((a) => a.transitionProperty?.includes("mask-position"));
        const point = animations.find((a) => a.animationName === "yg-optical-point");
        const positions = [];
        if (edge) {
          edge.pause();
          for (const time of [0, 0.25, 1]) {
            edge.currentTime = time * edge.effect.getTiming().duration;
            positions.push(mask().maskPosition);
          }
          edge.finish();
        }
        return {
          active: slot.hasAttribute("data-active"),
          optical: Boolean(point),
          positions,
          size: mask().maskSize,
          image: mask().maskImage,
          digit: slot.previousElementSibling.textContent,
          other: slot.nextElementSibling.getAnimations({ subtree: true }).length,
        };
      });
      assert.equal(handoff.active, true);
      assert.equal(handoff.digit, "7");
      assert.equal(handoff.other, 0);
      assert.equal(handoff.optical, reducedMotion === "no-preference");
      if (reducedMotion === "reduce") {
        assert.equal(handoff.image, "none");
        assert.equal(handoff.positions.length, 0);
      } else {
        assert.equal(handoff.size, "auto 16px");
        assert.equal(new Set(handoff.positions).size, 3);
      }
      await input.fill("12a345678");
      assert.equal(await input.inputValue(), "123456");
      await otp.getByRole("status").getByText("Verified").waitFor();
      assert.equal(await otp.getAttribute("data-verified"), "true");
      assert.equal(await otp.getAttribute("data-complete"), "");
      await input.press("Backspace");
      await otp.getByRole("status").waitFor({ state: "detached" });
      assert.equal(await input.inputValue(), "12345");
      assert.equal(await otp.getAttribute("data-verified"), null);
      assert.equal(await otp.getAttribute("data-complete"), null);
      assert.equal(await input.evaluate((node) => node === document.activeElement), true);
      await input.press("6");
      await otp.getByRole("status").getByText("Verified").waitFor();
      assert.equal(await input.inputValue(), "123456");
      assert.equal(await otp.getAttribute("data-verified"), "true");
      assert.deepEqual(errors, []);
      await page.close();
    }
    console.log(
      "OTP mixed direct input, pointer and keyboard focus, confirmation, reversal and reduced motion verified.",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
