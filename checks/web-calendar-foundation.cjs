const { openExample } = require("./lib/guide.cjs");
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const touchMeasurements = [];
  try {
    for (const width of [320, 1440]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        colorScheme: width === 320 ? "dark" : "light",
        reducedMotion: "reduce",
      });
      await openExample(page, `calendar`);
      const calendar = page.locator('.specimen[data-component="calendar"] .yg-calendar');
      await calendar.waitFor();
      const bounds = await calendar.boundingBox();
      assert(
        bounds.x >= -1 && bounds.x + bounds.width <= width + 1,
        "calendar fits inside the viewport",
      );
      const selected = calendar.locator(".yg-calendar-day[data-selected]");
      await selected.waitFor();
      const appearance = (el) => ({
        background: getComputedStyle(el).backgroundColor,
        color: getComputedStyle(el).color,
      });
      const beforeHover = await selected.evaluate(appearance);
      assert.notEqual(beforeHover.background, "rgba(0, 0, 0, 0)");
      await selected.hover();
      assert.deepEqual(
        await selected.evaluate(appearance),
        beforeHover,
        "hover preserves the selected state",
      );
      await calendar.locator(".yg-calendar-day", { hasText: /^21$/ }).first().click();
      await calendar.locator(".yg-calendar-day[data-selected]", { hasText: /^21$/ }).waitFor();
      await page.close();

      const touch = await browser.newPage({
        viewport: { width, height: 900 },
        isMobile: true,
        hasTouch: true,
        reducedMotion: "reduce",
      });
      await openExample(touch, `calendar`);
      assert.equal(await touch.evaluate(() => matchMedia("(pointer: coarse)").matches), true);
      const touchDay = touch.locator(
        '.specimen[data-component="calendar"] .yg-calendar .yg-calendar-day[data-selected]',
      );
      await touchDay.waitFor();
      const size = await touchDay.boundingBox();
      assert(size && size.width > 0 && size.height > 0);
      assert(
        size.width >= 44 && size.height >= 44,
        "standalone selected day has a 44px touch target",
      );
      assert(
        (await touch.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 1,
        "standalone calendar must not overflow the page",
      );
      const standaloneCalendar = touch.locator('.specimen[data-component="calendar"] .yg-calendar');
      const standaloneDays = standaloneCalendar.locator(".yg-calendar-day");
      const standaloneSizes = await standaloneDays.evaluateAll((elements) =>
        elements.map((el) => {
          const box = el.getBoundingClientRect();
          return { width: box.width, height: box.height };
        }),
      );
      assert(
        standaloneSizes.length > 27 &&
          standaloneSizes.every((day) => day.width >= 44 && day.height >= 44),
      );
      // A correct bounding box can still be clipped by a transition wrapper.
      const clipped = await standaloneDays.evaluateAll((days) =>
        days
          .filter((day) => {
            if (day.disabled) return false;
            const { left, right, top, height } = day.getBoundingClientRect();
            return [left + 1, right - 1].some(
              (x) => !day.contains(document.elementFromPoint(x, top + height / 2)),
            );
          })
          .map((day) => day.textContent),
      );
      assert.deepEqual(clipped, [], "both edges of every enabled day remain touchable");
      await touchDay.press("ArrowRight");
      const saturday = standaloneCalendar.locator(".yg-calendar-day:focus");
      await saturday.waitFor();
      assert.equal(await saturday.innerText(), "21");
      assert.equal(await touchDay.innerText(), "20", "moving focus preserves the selected date");
      const gridBounds = await standaloneCalendar.boundingBox();
      const dayBounds = await saturday.boundingBox();
      assert(
        dayBounds.x >= gridBounds.x &&
          dayBounds.x + dayBounds.width <= gridBounds.x + gridBounds.width,
        "moving right from Friday reveals the entire Saturday cell without a pointer",
      );
      await standaloneDays.last().focus();
      const focusedBounds = await standaloneCalendar.evaluate((el) => {
        const outer = el.getBoundingClientRect();
        const focused = el.querySelector(":focus").getBoundingClientRect();
        return {
          left: outer.left,
          right: outer.right,
          focusedLeft: focused.left,
          focusedRight: focused.right,
        };
      });
      assert(
        focusedBounds.focusedLeft >= focusedBounds.left - 1 &&
          focusedBounds.focusedRight <= focusedBounds.right + 1,
        "keyboard focus scrolls the day into the calendar viewport",
      );
      touchMeasurements.push({ viewport: width, dayWidth: size.width, dayHeight: size.height });
      await touch.close();
    }
    console.log(
      JSON.stringify({ calendar: "selection, hover and touch targets checked", touchMeasurements }),
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
