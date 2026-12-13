const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { join, resolve } = require("node:path");
const { pathToFileURL } = require("node:url");

const gallery = pathToFileURL(resolve(__dirname, "../apps/guide/generated/components.html")).href;
const capture = process.env.YOGURT_CAPTURE_DIR;
const states = require("../design/assets/agents/presence-motion.json");
const promiseToSettle = (node) =>
  Promise.all(node.getAnimations().map((motion) => motion.finished));
const boundsMatch = (a, b) =>
  ["x", "y", "width", "height"].every((key) => Math.abs(a[key] - b[key]) <= 1);

(async () => {
  const browser = await chromium.launch({
    channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1120, height: 850 } });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.setDefaultTimeout(4500);
    const open = async (id) => {
      await page.goto(`${gallery}#${id}`);
      const root = page.locator(`.specimen[data-component="${id}"]`);
      await root.waitFor();
      return root;
    };

    const agent = await open("agent-avatar");
    const select = agent.getByRole("combobox", { name: "Agent state" });
    const svg = agent.locator(".yg-agent-avatar").first();
    const eyes = svg.locator(".yg-eyes");
    const shape = svg.locator(".yg-lc-contour");
    const rect = await svg.boundingBox();
    const chooseState = async (combobox, stateKey) => {
      await combobox.click();
      await page.getByRole("option", { name: states[stateKey].label, exact: true }).click();
    };
    const expectedEyeModes = {
      ready: "round",
      thinking: "round",
      working: "round",
      waiting: "round",
      blocked: "cross",
      done: "smile",
    };
    // A done expression briefly compresses before smiling. A resolved
    // locator can change pose before a second browser call reads its attributes.
    const readPose = async (state) => {
      const sample = await page.waitForFunction(
        ({ state, mode }) => {
          const eye = document.querySelector(
            '.specimen[data-component="agent-avatar"] .yg-agent-avatar .yg-eyes',
          );
          if (eye?.dataset.gaze === state && eye.dataset.eyeMode === mode)
            return [eye.dataset.gaze, eye.dataset.eyeMode];
          return false;
        },
        { state, mode: expectedEyeModes[state] },
        { timeout: 2000 },
      );
      return sample.jsonValue();
    };
    for (const [state, clip] of Object.entries(states)) {
      await chooseState(select, state);
      const pose = await readPose(state);
      assert.equal(await agent.getByRole("status").textContent(), clip.label);
      assert.deepEqual(pose, [state, expectedEyeModes[state]]);
      assert.ok((await shape.getAttribute("d")).length > 20);
      assert(boundsMatch(await svg.boundingBox(), rect));
      assert.equal(
        await svg.evaluate((el) => getComputedStyle(el).backgroundColor),
        "rgba(0, 0, 0, 0)",
      );
    }

    // Verify 120fps soft-body physics actively drives contour changes in working state
    await chooseState(select, "working");
    const contourChanges = await shape.evaluate(
      (node) =>
        new Promise((resolve) => {
          const initialD = node.getAttribute("d");
          let changed = false;
          const started = performance.now();
          const poll = () => {
            if (node.getAttribute("d") !== initialD) {
              changed = true;
              resolve(true);
              return;
            }
            if (performance.now() - started > 500) {
              resolve(changed);
              return;
            }
            requestAnimationFrame(poll);
          };
          requestAnimationFrame(poll);
        }),
    );
    assert.equal(contourChanges, true, "Working living culture must animate soft-body contour");
    if (capture) await agent.screenshot({ path: join(capture, "motion-agent-working-light.png") });

    await chooseState(select, "blocked");
    await page.waitForTimeout(80);
    assert.equal(await eyes.getAttribute("data-eye-mode"), "cross");
    assert.equal(await agent.getByRole("status").textContent(), "Blocked");
    if (capture) await agent.screenshot({ path: join(capture, "motion-agent-blocked.png") });

    await chooseState(select, "done");
    assert.deepEqual(await readPose("done"), ["done", "smile"]);
    assert.equal(await agent.getByRole("status").textContent(), states.done.label);
    if (capture) await agent.screenshot({ path: join(capture, "motion-agent-finished.png") });

    const workspace = await open("agent-workspace");
    const records = workspace.getByRole("log", { name: "Recent work" });
    assert.deepEqual(
      await records
        .locator(".yg-agent-avatar")
        .evaluateAll((avatars) =>
          avatars.map((group) => group.getAnimations({ subtree: true }).length),
        ),
      [0, 0],
    );
    await workspace
      .getByRole("button", { name: "Open Two release notes need your review." })
      .click();
    assert.equal(await workspace.locator(".yg-composer, .yg-transcript").count(), 0);
    await workspace.getByRole("button", { name: "Edit release note", exact: true }).click();
    const draft = workspace.getByRole("textbox", { name: "Release note" });
    await draft.fill("Keep the draft on hold.");
    const active = workspace.locator(".yg-agent-detail-header");
    await active.locator("[data-gaze=waiting]").waitFor();
    const savedNote = workspace
      .locator('.yg-causal-shutter[data-mode="optical"]')
      .filter({ hasText: "Keep the draft on hold." });
    const sweep = savedNote.locator(".yg-shutter-veil").waitFor({ state: "attached" });
    await Promise.all([
      sweep,
      workspace.getByRole("button", { name: "Save change", exact: true }).click(),
    ]);
    await savedNote.locator(".yg-shutter-veil").waitFor({ state: "detached" });
    assert.equal(await active.locator("[data-gaze=waiting]").count(), 1);
    assert.equal(await workspace.getByText("Keep the draft on hold.", { exact: true }).count(), 1);
    await workspace.getByText("Draft saved in this preview.", { exact: true }).waitFor();
    if (capture) await workspace.screenshot({ path: join(capture, "motion-draft-saved.png") });

    let nav = await open("segmented-control");
    let marker = nav.locator(".yg-selection-marker[data-ready]").first();
    await marker.waitFor();
    const first = nav
      .locator(".yg-segment")
      .first()
      .locator("button")
      .filter({ hasText: "Sourdough" });
    const last = nav.locator(".yg-segment").first().locator("button").filter({ hasText: "Yogurt" });
    await last.press("Space");
    assert.equal(await last.getAttribute("data-state"), "on");
    await first.press("Space");
    await last.press("Space");
    await marker.evaluate(promiseToSettle);
    assert.equal(await last.getAttribute("data-state"), "on");
    assert(boundsMatch(await marker.boundingBox(), await last.boundingBox()));

    const dialog = await open("dialog");
    const sheet = page.locator('.specimen[data-variant-component="dialog"]');
    for (const layer of [dialog, sheet]) {
      const trigger = layer.getByRole("button", { name: "Edit view", exact: true });
      await trigger.click();
      const modal = layer.getByRole("dialog", { name: "Edit view" });
      await modal.waitFor();
      assert.equal(await modal.evaluate((el) => el.matches(".yg-sheet")), layer === sheet);
      await modal.evaluate(promiseToSettle);
      assert.equal(await modal.evaluate((el) => getComputedStyle(el).opacity), "1");
      assert(await modal.isVisible());
      await page.keyboard.press("Escape");
      await modal.waitFor({ state: "hidden" });
      assert(await trigger.evaluate((el) => document.activeElement === el));
      await trigger.click();
      await modal.getByRole("button", { name: "Done" }).click();
      await modal.waitFor({ state: "hidden" });
      assert(await trigger.evaluate((el) => document.activeElement === el));
      assert.equal(await layer.getByRole("status").textContent(), "View updated.");
    }

    const progress = await open("progress");
    const value = progress.getByRole("progressbar", { name: "Reviewed records" });
    const initial = Number(await value.getAttribute("value"));
    await progress.getByRole("button", { name: "Review next record" }).click();
    assert.equal(Number(await value.getAttribute("value")), initial + 1);
    const maximum = Number(await value.getAttribute("max"));
    const track = progress.locator(".yg-progress-track").first();
    await track.evaluate(promiseToSettle);
    const fill = await track.evaluate(
      (el) => el.firstElementChild.getBoundingClientRect().width / el.getBoundingClientRect().width,
    );
    assert(Math.abs(fill - (initial + 1) / maximum) < 0.001);

    const toast = await open("toast");
    await toast.getByRole("button", { name: "Save view" }).click();
    const saved = toast.locator(".yg-toast");
    assert.equal(await saved.getByRole("status").textContent(), "View saved.");
    assert(await saved.isVisible());
    assert.equal(await saved.evaluate((el) => getComputedStyle(el).opacity), "1");

    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
    await page.setViewportSize({ width: 390, height: 850 });
    const reduced = await open("agent-avatar");
    const reducedSelect = reduced.getByRole("combobox", { name: "Agent state" });
    await chooseState(reducedSelect, "working");
    assert.equal(await reduced.getByRole("status").textContent(), "Working");
    assert.equal(
      await reduced.locator(".yg-agent-avatar .yg-eyes").first().getAttribute("data-gaze"),
      "working",
    );
    await chooseState(reducedSelect, "blocked");
    assert.equal(
      await reduced.locator(".yg-agent-avatar .yg-eyes").first().getAttribute("data-eye-mode"),
      "cross",
    );
    await chooseState(reducedSelect, "done");
    assert.equal(
      await reduced.locator(".yg-agent-avatar .yg-eyes").first().getAttribute("data-eye-mode"),
      "smile",
    );
    if (capture) await reduced.screenshot({ path: join(capture, "motion-agent-reduced-dark.png") });
    nav = await open("segmented-control");
    marker = nav.locator(".yg-selection-marker[data-ready]").first();
    await marker.waitFor();
    await nav
      .locator(".yg-segment")
      .first()
      .locator("button")
      .filter({ hasText: "Yogurt" })
      .press("Space");
    assert.equal(await marker.evaluate((el) => el.getAnimations().length), 0);

    assert.deepEqual(errors, []);
    console.log(
      JSON.stringify({
        presence: Object.keys(states),
        livingCultureSoftBody: true,
        blockedCrossEyes: true,
        doneSmileEyes: true,
        contourChanges,
        draftSave: ["optical", "saved", "waiting"],
        navigation: ["keyboard", "retarget", "reduced"],
        pageErrors: errors,
      }),
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
