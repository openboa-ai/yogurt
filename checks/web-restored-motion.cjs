const assert = require("node:assert/strict");
const fs = require("node:fs");
const { resolve, join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");

const origin = process.env.YOGURT_GUIDE_URL;
const capture = process.env.YOGURT_CAPTURE_DIR;

async function openSpecimen(page, id) {
  const standalone = pathToFileURL(resolve(__dirname, "../apps/guide/generated/components.html"));
  await page.goto(origin ? new URL(`/components/${id}`, origin).href : `${standalone.href}#${id}`);
  const root = page.locator(`.specimen[data-component="${id}"]`);
  await root.waitFor({ state: "visible" });
  return root;
}

async function openMotionSpecimen(page, id, example) {
  if (origin) {
    const url = new URL(`/components/${id}`, origin);
    if (!id.startsWith("motion-")) url.searchParams.set("preview", example);
    await page.goto(url.href);
    return page.locator(`.specimen[data-component="${id}"]`);
  }
  const gallery = pathToFileURL(resolve(__dirname, "../apps/guide/generated/motion-patterns.html"));
  await page.goto(`${gallery.href}#${example}`);
  return page.locator(".motion-pattern-article");
}

async function sampleTween(locator, property) {
  return locator.evaluate(async (node, prop) => {
    const physical = { "block-size": "height", "inline-size": "width" }[prop];
    const find = () =>
      node
        .getAnimations()
        .find(
          (animation) =>
            [prop, physical].includes(animation.transitionProperty) &&
            typeof animation.transitionProperty === "string",
        );
    for (let i = 0; i < 6 && !find(); i++) await new Promise(requestAnimationFrame);
    const animation = find();
    if (!animation) return null;
    animation.pause();
    await animation.ready;
    const duration = animation.effect.getTiming().duration;
    const samples = [0, 0.22, 1].map((fraction) => {
      animation.currentTime = duration * fraction;
      return getComputedStyle(node).getPropertyValue(prop);
    });
    animation.currentTime = duration * 0.22;
    return { duration, samples, property: animation.transitionProperty };
  }, property);
}

async function verifyTween(root, selector, property, reduced, id) {
  const node = root.locator(selector).first();
  const result = await sampleTween(node, property);
  if (reduced) {
    assert.equal(result, null, `${id} must settle immediately in reduced motion`);
  } else {
    assert(result && result.duration > 0, `${id} should play a ${property} transition`);
    assert.equal(new Set(result.samples).size, 3, `${id} must have a distinct intermediate frame`);
    if (id === "action-menu") {
      const [start, middle, end] = result.samples.map(Number);
      assert(start === 0 && middle > start && middle < end && end === 1, "Menu must enter once");
    }
    if (capture) await root.screenshot({ path: join(capture, `${id}-intermediate.png`) });
    await node.evaluate((el, prop) => {
      el.getAnimations()
        .find((animation) => animation.transitionProperty === prop)
        ?.finish();
    }, result.property);
  }
}

async function checkSwitchSweep(toggle, reduced) {
  const probe = await toggle.evaluate((el) => {
    const animations = el.getAnimations({ subtree: true });
    const thumb = animations.find((a) => a.transitionProperty === "transform");
    const fill = animations.find((a) => a.transitionProperty === "--yg-choice-fill");
    const mask = () => getComputedStyle(el, "::after");
    const duration = fill?.effect.getTiming().duration;
    const samples = [];
    if (fill && thumb) {
      fill.pause();
      thumb.pause();
      for (const fraction of [0, 0.25, 0.5, 1]) {
        fill.currentTime = duration * fraction;
        thumb.currentTime = duration * fraction;
        const style = getComputedStyle(el.querySelector("span"));
        const travel =
          el.clientWidth -
          Number.parseFloat(style.width) -
          2 * Number.parseFloat(style.insetInlineStart);
        const offset = Math.abs(new DOMMatrixReadOnly(style.transform).m41);
        samples.push({
          fill: Number(mask().getPropertyValue("--yg-choice-fill")),
          position: mask().maskPosition,
          size: mask().maskSize,
          thumb: offset / travel,
        });
      }
      fill.currentTime = duration / 4;
      thumb.currentTime = duration / 4;
    }
    return {
      duration,
      thumb: thumb?.effect.getTiming().duration,
      image: mask().maskImage,
      samples,
    };
  });
  if (reduced) {
    assert.equal(probe.image, "none");
    assert.equal(probe.duration, undefined);
    assert.equal(probe.thumb, undefined);
  } else {
    assert.match(decodeURIComponent(probe.image), /pattern id=['"]p['"] width=['"]16['"]/);
    assert(probe.duration > 0 && probe.duration === probe.thumb, "Fill must travel with the thumb");
    assert.equal(
      new Set(probe.samples.map((s) => s.position)).size,
      1,
      "The lattice must stay put",
    );
    assert.equal(
      new Set(probe.samples.map((s) => s.size)).size,
      4,
      "The moving edge must change coverage",
    );
    const progress = probe.samples.map(({ fill, thumb }) => {
      assert(Math.abs(fill - thumb) < 0.01, JSON.stringify({ fill, thumb }));
      return fill;
    });
    const on = (await toggle.getAttribute("aria-checked")) === "true";
    if (!on) progress.reverse();
    assert.deepEqual([progress[0], progress.at(-1)], [0, 1]);
    assert(
      progress.slice(1).every((value, i) => value > progress[i]),
      JSON.stringify(progress),
    );
    if (capture)
      await toggle.screenshot({ path: join(capture, `switch-${on ? "on" : "off"}.png`) });
    await toggle.evaluate((el) => {
      for (const animation of el.getAnimations({ subtree: true })) {
        if (animation.playState === "paused") animation.play();
      }
    });
  }
}

async function checkSwitchRest(toggle, reduced) {
  const state = await toggle.evaluate(async (el) => {
    await Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished));
    return {
      on: el.getAttribute("aria-checked") === "true",
      fill: Number(getComputedStyle(el, "::after").getPropertyValue("--yg-choice-fill")),
      symbols: el.querySelectorAll(".yg-kinetic-glyph").length,
      offset: Math.abs(
        new DOMMatrixReadOnly(getComputedStyle(el.querySelector("span")).transform).m41,
      ),
      travel:
        el.clientWidth -
        el.querySelector("span").offsetWidth -
        2 * Number.parseFloat(getComputedStyle(el.querySelector("span")).insetInlineStart),
    };
  });
  if (!reduced) assert.equal(state.fill, state.on ? 1 : 0);
  assert.equal(state.symbols, 0);
  assert.equal(state.offset, state.on ? state.travel : 0);
}

(async () => {
  if (capture) fs.mkdirSync(capture, { recursive: true });
  const browser = await chromium.launch({
    channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
  });
  try {
    for (const [width, reduced] of [
      [1440, false],
      [390, true],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        reducedMotion: reduced ? "reduce" : "no-preference",
      });
      let root = await openSpecimen(page, "switch");
      const toggle = root.getByRole("switch", { name: "Record dates" });
      const startingValue = await toggle.getAttribute("aria-checked");
      await toggle.press("Space");
      assert.notEqual(await toggle.getAttribute("aria-checked"), startingValue);
      await checkSwitchSweep(toggle, reduced);
      await verifyTween(root, "[role=switch] > span", "transform", reduced, "switch");
      await checkSwitchRest(toggle, reduced);
      await toggle.press("Space");
      await checkSwitchSweep(toggle, reduced);
      await toggle.press("Space");
      assert.notEqual(await toggle.getAttribute("aria-checked"), startingValue);
      await checkSwitchRest(toggle, reduced);

      await toggle.scrollIntoViewIfNeeded();
      const thumb = toggle.locator(":scope > span");
      const before = await thumb.boundingBox();
      const track = await toggle.boundingBox();
      await page.mouse.move(track.x + track.width / 2, track.y + track.height / 2);
      await page.mouse.down();
      await thumb.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const down = await thumb.boundingBox();
      assert.equal(down.width, before.width + (reduced ? 0 : 2));
      const end = (await toggle.getAttribute("aria-checked")) === "true";
      const anchor = (box) => (end ? box.x + box.width : box.x);
      assert(
        Math.abs(anchor(down) - anchor(before)) < 0.25,
        "Press must keep the resting end fixed",
      );
      await page.mouse.up();
      await checkSwitchRest(toggle, reduced);
      assert.equal(await toggle.getAttribute("aria-checked"), startingValue);

      root = await openSpecimen(page, "checkbox");
      await root.getByRole("checkbox", { name: "Include archived views" }).press("Space");
      await verifyTween(root, ".yg-checkbox-check", "stroke-dashoffset", reduced, "checkbox");

      root = await openSpecimen(page, "accordion");
      const accordion = root.getByRole("button", { name: "Who can open this view?" });
      await accordion.press("Enter");
      assert.equal(await accordion.getAttribute("aria-expanded"), "true");
      await verifyTween(root, ".yg-accordion-content", "height", reduced, "accordion");
      await accordion.press("Enter");
      assert.equal(await accordion.getAttribute("aria-expanded"), "false");

      root = await openSpecimen(page, "accordion");
      const disclosureTrigger = root.locator(".yg-disclosure-trigger").first();
      await disclosureTrigger.click();
      assert.equal(await disclosureTrigger.getAttribute("aria-expanded"), "true");
      await root.locator(".yg-disclosure-content").first().waitFor({ state: "visible" });
      await disclosureTrigger.click();
      assert.equal(await disclosureTrigger.getAttribute("aria-expanded"), "false");

      root = await openSpecimen(page, "progress");
      await root.getByRole("button", { name: "Review next record" }).click();
      await verifyTween(root, ".yg-progress-track", "--yg-progress-front", reduced, "progress");

      for (const id of ["dialog"]) {
        root = await openSpecimen(page, id);
        const trigger = root.getByRole("button", { name: "Edit view" });
        await trigger.click();
        await verifyTween(root, "dialog", "translate", reduced, id);
        await root
          .locator("dialog")
          .evaluate((node) =>
            Promise.allSettled(node.getAnimations().map((animation) => animation.finished)),
          );
        await page.keyboard.press("Escape");
        assert.equal(await root.locator("dialog").evaluate((node) => node.open), false);
        assert.equal(await trigger.evaluate((node) => node === document.activeElement), true);
        await verifyTween(root, "dialog", "opacity", reduced, `${id}-exit`);
        await root.locator("dialog").waitFor({ state: "hidden" });
      }

      root = await openSpecimen(page, "action-menu");
      const menu = root.getByRole("button", { name: "View actions" });
      await menu.press("Enter");
      await verifyTween(root, ".yg-popup-menu", "opacity", reduced, "action-menu");
      await page.keyboard.press("Escape");
      assert.equal(await menu.getAttribute("aria-expanded"), "false");
      assert.equal(await menu.evaluate((node) => node === document.activeElement), true);
      assert.equal(await root.getByRole("menuitem").count(), 0);
      root = await openSpecimen(page, "button");
      const action = root.getByRole("button").first();
      await action.scrollIntoViewIfNeeded();
      const press = await action.boundingBox();
      await page.mouse.move(press.x + press.width / 2, press.y + press.height / 2);
      await page.mouse.down();
      try {
        await verifyTween(root, ".yg-button", "scale", reduced, "button-press");
      } finally {
        await page.mouse.up();
      }
      await root.getByRole("status").filter({ hasText: "Subject updated" }).waitFor();
      assert.equal(await root.locator("del").count(), 0);
      await root.getByRole("button", { name: "Undo edit" }).waitFor();
      assert.equal(
        await action.evaluate((node) => Number(getComputedStyle(node).scale) || 1),
        1,
        "a released action settles to its original scale",
      );

      root = await openMotionSpecimen(page, "command", "command-palette");
      const command = root.getByRole("button", { name: "Open command palette" });
      await command.click();
      const field = root.getByRole("combobox", { name: "Find a command" });
      await field.waitFor();
      await verifyTween(root, ".yg-inline-command", "block-size", reduced, "command-open");
      await field.press("Escape");
      assert.equal(await command.getAttribute("aria-expanded"), "false");
      assert.equal(await command.evaluate((node) => node === document.activeElement), true);
      assert.equal(
        await root.locator(".yg-inline-command-panel").evaluate((node) => node.inert),
        true,
      );
      await verifyTween(root, ".yg-inline-command", "block-size", reduced, "command-close");

      root = await openMotionSpecimen(page, "meter", "meter");
      await root.getByRole("button", { name: "Add files" }).click();
      await verifyTween(root, ".yg-storage-bar > span", "inline-size", reduced, "storage-fill");
      const exportsButton = root.getByRole("button", { name: /Exports/ });
      await exportsButton.scrollIntoViewIfNeeded();
      const arrival = await exportsButton.evaluate(async (button) => {
        button.click();
        await Promise.resolve();
        const detail = button.closest("li").querySelector(".yg-storage-category-detail");
        return { text: detail.textContent, sweeping: !!detail.querySelector(".yg-shutter-veil") };
      });
      assert.equal(arrival.text, "Saved review exports");
      assert.equal(arrival.sweeping, !reduced);
      await exportsButton.click();
      assert.equal(await root.locator(".yg-storage-category-detail .yg-shutter-veil").count(), 0);

      await page.close();
    }
    console.log(
      "Press, choice, disclosure, carousel, progress, layers, command, meters and reduced motion verified.",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
