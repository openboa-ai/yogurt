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
        cells.evaluateAll(async (nodes) => {
          const motions = nodes.flatMap((node) => node.getAnimations({ subtree: true }));
          await Promise.allSettled(motions.map((motion) => motion.finished));
          return nodes.map((node) => {
            const face = getComputedStyle(node, "::before");
            const empty =
              face.maskImage !== "none" && Number(face.getPropertyValue("--yg-choice-fill")) === 0;
            return empty ? getComputedStyle(node).backgroundColor : face.backgroundColor;
          });
        });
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
      assert.deepEqual(await backgrounds(), resting);
      await page.keyboard.press("Tab");
      await checkFirstSlot();
      // Sample the handoff in the page before a slow keyboard round trip can outlast it.
      const probe = await cells.nth(1).evaluateHandle((slot) => {
        const sample = {};
        const observer = new MutationObserver(() => {
          if (!slot.hasAttribute("data-active")) return;
          observer.disconnect();
          const mask = () => getComputedStyle(slot, "::before");
          const animations = slot.getAnimations({ subtree: true });
          const edge = animations.find((a) => a.transitionProperty === "--yg-choice-fill");
          const point = animations.find((a) => a.animationName === "yg-optical-point");
          const positions = [];
          const sizes = [];
          if (edge) {
            edge.pause();
            for (const time of [0, 0.25, 1]) {
              edge.currentTime = time * edge.effect.getTiming().duration;
              positions.push(mask().maskPosition);
              sizes.push(mask().maskSize);
            }
            edge.finish();
          }
          Object.assign(sample, {
            optical: Boolean(point),
            positions,
            sizes,
            image: mask().maskImage,
            digit: slot.previousElementSibling.textContent,
            other: slot.nextElementSibling.getAnimations({ subtree: true }).length,
          });
        });
        observer.observe(slot, { attributeFilter: ["data-active"] });
        return sample;
      });
      await input.press("7");
      assert.equal(await input.inputValue(), "7");
      const handoff = await probe.jsonValue();
      await probe.dispose();
      assert.equal(await cells.nth(1).getAttribute("data-active"), "");
      assert.equal(handoff.digit, "7");
      assert.equal(handoff.other, 0);
      assert.equal(handoff.optical, reducedMotion === "no-preference");
      if (reducedMotion === "reduce") {
        assert.equal(handoff.image, "none");
        assert.equal(handoff.positions.length, 0);
      } else {
        assert.match(decodeURIComponent(handoff.image), /pattern id=['"]p['"] width=['"]16['"]/);
        assert.equal(new Set(handoff.positions).size, 1);
        assert.equal(new Set(handoff.sizes).size, 3);
      }
      // Sample at the verification commit so a slow round trip cannot miss the join.
      const gaps = await otp.evaluateHandle((node) => {
        const [first, second] = node.querySelectorAll("[data-slot=otp-input-slot]");
        const gap = () => {
          const pitch = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
          return Math.max(0, pitch - Number.parseFloat(getComputedStyle(first, "::before").width));
        };
        const sample = { start: gap(), middle: null };
        const observer = new MutationObserver(() => {
          observer.disconnect();
          const transition = node
            .getAnimations()
            .find((animation) => animation.transitionProperty === "--yg-otp-confirm");
          // The faces meet before the layout finishes closing the track gap.
          if (transition) transition.currentTime = transition.effect.getTiming().duration * 0.2;
          sample.middle = gap();
        });
        observer.observe(node, { attributeFilter: ["data-verified"] });
        return sample;
      });
      await input.fill("12a345678");
      assert.equal(await input.inputValue(), "123456");
      await otp.getByRole("status").getByText("Verified").waitFor();
      assert.equal(await otp.getAttribute("data-verified"), "true");
      assert.equal(await otp.getAttribute("data-complete"), "");
      const { start, middle } = await gaps.jsonValue();
      await gaps.dispose();
      if (reducedMotion === "reduce") {
        assert.equal(middle, 0);
      } else {
        assert(middle > 0 && middle < start, `Expected an intermediate OTP gap, got ${middle}`);
      }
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
