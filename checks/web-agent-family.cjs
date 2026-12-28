const { guideUrl } = require("./lib/guide.cjs");
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { join } = require("node:path");

const expectedEyeMode = {
  ready: "round",
  thinking: "round",
  working: "round",
  waiting: "round",
  blocked: "cross",
  done: "smile",
};

const stateLabels = {
  ready: "Ready",
  thinking: "Thinking",
  working: "Working",
  waiting: "Waiting for you",
  blocked: "Blocked",
  done: "Finished",
};

async function verifyCultureGroup(avatars, state, expectedWidth) {
  await avatars.last().waitFor({ state: "visible" });
  if (state === "done") {
    // Allow the 160ms anticipation squash to pop into the celebratory smile arc.
    await avatars
      .first()
      .locator('.yg-lc-eyes[data-eye-mode="smile"]')
      .waitFor({ state: "attached", timeout: 2000 });
  }
  const results = await avatars.evaluateAll((all) =>
    all.map((svg) => {
      const eyes = svg.querySelector(".yg-lc-eyes");
      const path = svg.querySelector(".yg-lc-contour");
      const d = path?.getAttribute("d") ?? "";
      return {
        width: Math.round(svg.getBoundingClientRect().width),
        state: svg.getAttribute("data-state"),
        gaze: eyes ? eyes.getAttribute("data-gaze") : null,
        eyeMode: eyes ? eyes.getAttribute("data-eye-mode") : null,
        visibleEyes: [...svg.querySelectorAll(".yg-lc-eye-l > *, .yg-lc-eye-r > *")]
          .filter((shape) => getComputedStyle(shape).opacity !== "0")
          .map((shape) => shape.getAttribute("class")),
        hasContour: d.length > 20,
      };
    }),
  );
  for (const item of results) {
    assert.deepEqual(
      item,
      {
        width: expectedWidth,
        state,
        gaze: state,
        eyeMode: expectedEyeMode[state],
        visibleEyes: Array(2).fill(
          `yg-lc-${expectedEyeMode[state] === "round" ? "dot" : expectedEyeMode[state]}`,
        ),
        hasContour: true,
      },
      `Living culture mismatch in state ${state}`,
    );
  }
  return results.length;
}

(async () => {
  const browser = await chromium.launch({
    channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
  });
  try {
    const capture = process.env.YOGURT_CAPTURE_DIR;
    const summary = [];

    for (const [width, colorScheme] of [
      [736, "light"],
      [320, "dark"],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height: 1300 },
        colorScheme,
        deviceScaleFactor: 1,
      });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(await guideUrl("/agents"));

      const root = page.locator("[data-family]");
      const roster = root.getByRole("region", { name: "Roster preview" });
      const rosterAvatars = roster.locator(".yg-agent-avatar");
      const detail = root.getByRole("region", { name: "Detail preview" });
      const detailAvatars = detail.locator(".yg-agent-avatar");
      const states = root.getByRole("combobox", { name: "Agent state" });
      const palette = root.getByRole("combobox", { name: "Color" });

      await rosterAvatars.last().waitFor();
      assert.equal(await rosterAvatars.count(), 96);
      assert.equal(await detailAvatars.count(), 8);
      assert.equal(await roster.getByRole("button").count(), 12);

      const chooseOption = async (combobox, optionName) => {
        await combobox.click();
        const option = page.getByRole("option", { name: optionName, exact: true });
        await option.waitFor();
        await option.click();
        await option.waitFor({ state: "hidden" });
      };

      await palette.click();
      const paletteOptions = page.getByRole("option");
      await paletteOptions.first().waitFor();
      assert.equal(await paletteOptions.count(), 9);
      await page.keyboard.press("Escape");
      await paletteOptions.first().waitFor({ state: "hidden" });

      assert.equal(
        await root.evaluate(
          (el) =>
            el.ownerDocument.documentElement.scrollWidth - el.ownerDocument.defaultView.innerWidth,
        ),
        0,
      );

      let compactChecks = 0;
      let detailChecks = 0;
      for (const state of Object.keys(expectedEyeMode)) {
        await chooseOption(states, stateLabels[state]);
        await page.waitForTimeout(80);
        compactChecks += await verifyCultureGroup(rosterAvatars, state, 24);
        detailChecks += await verifyCultureGroup(detailAvatars, state, 96);
      }

      await roster.getByRole("button", { name: "Dome", exact: true }).click();
      assert.equal(await detailAvatars.first().getAttribute("data-form"), "dome");
      await chooseOption(palette, "Coral");
      assert.equal(await detailAvatars.first().getAttribute("data-pigment"), "coral");
      await chooseOption(palette, "All pigments");

      await root.getByRole("button", { name: "Play sequence" }).click();
      assert.match(await states.innerText(), /Thinking/);
      await root.getByRole("button", { name: "Stop sequence" }).click();
      assert.match(await states.innerText(), /Ready/);

      await page.emulateMedia({ reducedMotion: "reduce" });
      await chooseOption(states, stateLabels.done);
      await page.waitForTimeout(60);
      await verifyCultureGroup(detailAvatars, "done", 96);

      if (capture) {
        await root.screenshot({ path: join(capture, `motion-agent-family-${colorScheme}.png`) });
      }
      assert.deepEqual(errors, []);
      summary.push({ width, colorScheme, compactChecks, detailChecks, errors });
      await page.close();
    }
    console.log(JSON.stringify(summary));
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
