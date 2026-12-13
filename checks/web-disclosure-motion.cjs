const { chromium } = require("playwright-core");
const { buildSync } = require("esbuild");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");
const assert = require("node:assert/strict");

const fixtureBundle = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    loader: "jsx",
    contents: `
    import React from 'react';
    import { createRoot } from 'react-dom/client';
    import { Accordion, DisclosureRow } from './packages/web/src/controls/advanced.tsx';
    import { createYogurtAgent } from './packages/web/src/agent.ts';
    window.disclosureAgent = createYogurtAgent({ allow: step => step.label === 'Focus accordion' && step.action === 'setValue' });
    const link = <a href="#accordion">Review details 42</a>;
    createRoot(document.getElementById('disclosure-test-root')).render(
      <>
        <Accordion label="Focus accordion" items={[{ id: 'first', title: 'First section', content: <>{link}<br /><input aria-label="Inside section" /></> }]} />
        <DisclosureRow label="More information">{link}<br />End of details.</DisclosureRow>
      </>
    );
  `,
  },
  bundle: true,
  write: false,
  platform: "browser",
  format: "iife",
  loader: { ".css": "empty", ".module.css": "empty" },
}).outputFiles[0].text;

async function checkSkeletonSpace(skeleton) {
  const footprint = await skeleton.evaluate(async (line) => {
    const first = getComputedStyle(line, "::before");
    const second = getComputedStyle(line, "::after");
    const image = new Image();
    image.src = first.maskImage.slice(5, -2);
    await image.decode();
    const offset = parseFloat(second.maskPosition) - parseFloat(first.maskPosition);
    const height = parseFloat(first.height);
    const sheet = parseFloat(first.maskSize.split(" ").at(-1));
    if (!(height > 0 && Number.isInteger(sheet / height))) {
      throw new Error("Skeleton mask must contain whole rows");
    }
    const canvas = document.createElement("canvas");
    canvas.width = 2 * offset;
    canvas.height = line.clientHeight;
    const ctx = canvas.getContext("2d");
    // A quieter step may release ink, but never shift it into a neighboring cell.
    const rows = [];
    for (let y = 0; y < sheet; y += height) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, -y, canvas.width, sheet);
      const { data } = ctx.getImageData(0, 0, canvas.width, height);
      rows.push(data.filter((_, index) => index % 4 === 3));
    }
    // Paint both densest rows at half alpha so any shared pixels stand out.
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.beginPath();
    ctx.rect(0, parseFloat(first.top), canvas.width, height);
    ctx.clip();
    ctx.globalAlpha = 0.5;
    for (const x of [0, -offset, offset]) {
      ctx.drawImage(image, x, parseFloat(first.top), canvas.width, sheet);
    }
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const alpha = data.filter((_, index) => index % 4 === 3);
    return {
      sameMask: first.maskImage === second.maskImage,
      overlap: alpha.some((value) => value > 128),
      coverage: alpha.filter(Boolean).length / alpha.length,
      nested: rows.every((row, i) => !i || row.every((ink, x) => ink <= rows[i - 1][x])),
      counts: rows.map((row) => row.filter(Boolean).length),
    };
  });
  assert(footprint.sameMask && !footprint.overlap);
  assert(footprint.coverage > 0 && footprint.coverage <= 0.25);
  assert(footprint.nested && footprint.counts.length > 2);
  assert(footprint.counts.every((count, i, rows) => count > 0 && (!i || count < rows[i - 1])));
  return footprint.counts;
}

async function checkLayerEdges(fixture, reduced) {
  // Force each placement independently of viewport collision handling.
  const readings = await fixture.evaluate((root) =>
    ["left", "right", "top", "bottom"].map((side) => {
      const layer = document.createElement("div");
      layer.className = "yg-popover";
      layer.dataset.side = side;
      layer.dataset.open = "";
      layer.dataset.startingStyle = "";
      root.append(layer);
      const read = () => {
        const style = getComputedStyle(layer);
        const edge = getComputedStyle(layer, "::before");
        return {
          shift: style.translate,
          masked: style.maskImage !== "none",
          edge: edge.maskImage !== "none",
          origin: edge.maskPosition,
          size: edge.maskSize.split(",")[0],
        };
      };
      const start = read();
      delete layer.dataset.startingStyle;
      const animations = () => layer.getAnimations({ subtree: true });
      for (const a of animations()) {
        a.pause();
        a.currentTime = a.effect.getComputedTiming().endTime / 4;
      }
      const entry = read();
      delete layer.dataset.open;
      layer.dataset.endingStyle = "";
      const interrupted = read();
      for (const a of animations()) a.finish();
      const end = read();
      layer.remove();
      return { side, start, entry, interrupted, end };
    }),
  );
  for (const { side, start, entry, interrupted, end } of readings) {
    assert.equal(entry.masked, false);
    assert.equal(entry.edge, !reduced);
    if (reduced) continue;
    const inline = side === "left" || side === "right";
    const [x, y = 0] = entry.shift.split(" ").map(parseFloat);
    assert.equal(inline ? y : x, 0);
    assert.equal(Math.sign(inline ? x : y), side === "left" || side === "top" ? 1 : -1);
    const depth = (s) => parseFloat(s.size.split(" ")[inline ? 0 : 1]);
    assert(depth(entry) > 0 && depth(entry) < depth(start));
    assert.equal(entry.origin, start.origin);
    assert.equal(interrupted.size, entry.size);
    assert.equal(end.size, start.size);
  }
}

async function checkDisclosureFrames(control, reduced) {
  const samples = await control.evaluate(async (root, reduce) => {
    const frame = () => new Promise(requestAnimationFrame);
    const trigger = root.querySelector("button");
    const bar = trigger.querySelector(".yg-kg-bar-v");
    const horizontal = trigger.querySelector(".yg-kg-bar-h");
    const panel = () => root.querySelector(".yg-accordion-content, .yg-disclosure-content");
    const animations = () => [...bar.getAnimations(), ...(panel()?.getAnimations() ?? [])];
    const read = () => ({
      height: panel()?.getBoundingClientRect().height ?? 0,
      vertical: Number(getComputedStyle(bar).opacity),
      horizontal:
        horizontal.getBoundingClientRect().width * Number(getComputedStyle(horizontal).opacity),
      moving: animations().length,
      veil: !!root.querySelector(".yg-shutter-veil"),
    });
    async function change() {
      trigger.click();
      await frame();
      await frame();
      if (!reduce) {
        for (const animation of animations()) {
          animation.pause();
          animation.currentTime = animation.effect.getComputedTiming().endTime / 4;
        }
      }
      return read();
    }
    async function finish() {
      for (const animation of animations()) animation.finish();
      await frame();
      await frame();
      return read();
    }

    const closed = read();
    const opening = await change();
    const open = await finish();
    const closing = await change();
    const returning = await change();
    const restored = await finish();
    await change();
    const end = await finish();
    return { closed, opening, open, closing, returning, restored, end };
  }, reduced);
  const { closed, opening, open, closing, returning, restored, end } = samples;
  const label = await control.locator("button").first().innerText();
  assert.equal(closed.vertical, 1, label);
  assert.equal(open.vertical, 0, label);
  assert(open.height > 0, label);
  assert(closed.horizontal > 0, label);
  for (const sample of Object.values(samples)) {
    assert.equal(sample.horizontal, closed.horizontal, `${label} horizontal stroke moved`);
  }
  assert.equal(restored.height, open.height, label);
  assert.equal(restored.vertical, 0, label);
  assert.equal(end.height, 0, label);
  assert.equal(end.vertical, 1, label);
  if (reduced) {
    assert(
      Object.values(samples).every((sample) => !sample.veil),
      label,
    );
    assert.deepEqual(opening, open, label);
    assert.deepEqual(closing, closed, label);
    assert.deepEqual(returning, open, label);
    assert.equal(opening.moving + closing.moving + returning.moving, 0, label);
    return;
  }
  for (const sample of [opening, closing]) {
    assert(sample.height > 0 && sample.height < open.height, `${label} panel skipped travel`);
    assert(sample.vertical > 0 && sample.vertical < 1, `${label} glyph skipped travel`);
  }
  assert(
    returning.height > closing.height && returning.height < open.height,
    `${label} reopen jumped`,
  );
  assert(returning.vertical < closing.vertical && returning.vertical > 0, `${label} glyph jumped`);
}

async function checkDisclosureInk(control) {
  const result = await control.evaluate(async (root) => {
    const trigger = root.querySelector("button");
    const veil = () => root.querySelector(".yg-shutter-veil");
    const ranges = () =>
      [...(CSS.highlights.get("yg-incoming") ?? [])].filter((r) => root.contains(r.startContainer));
    const frame = () => new Promise(requestAnimationFrame);
    async function until(condition) {
      const deadline = performance.now() + 1500;
      do {
        await frame();
        if (condition()) return;
      } while (performance.now() < deadline);
      throw new Error(`${trigger.textContent} missed an ink phase`);
    }

    trigger.click();
    await until(() => ranges().length > 0);
    const first = veil();
    const firstRanges = ranges();
    const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    const singleSlots = firstRanges.every((range) => {
      const text = range.toString();
      return text.trim() && Array.from(graphemes.segment(text)).length === 1;
    });
    const foreground = getComputedStyle(root.querySelector("a"), "::highlight(yg-incoming)").color;
    trigger.click();
    await frame();
    const cleared =
      !first.isConnected && firstRanges.every((r) => !CSS.highlights.get("yg-incoming")?.has(r));

    trigger.click();
    await until(() => ranges().length > 0);
    root.querySelector("a").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    await frame();
    const releasedOnInput = !veil() && !ranges().length;
    trigger.click();
    await frame();
    trigger.click();
    await until(() => ranges().length > 0);
    const canvas = veil();
    const link = root.querySelector("a");
    const passesPointer = getComputedStyle(canvas).pointerEvents === "none";
    let painted = false;
    let inGap = false;
    let stable = true;
    await until(() => {
      if (!canvas.isConnected) return true;
      const { width, height } = canvas;
      const pixels = canvas.getContext("2d").getImageData(0, 0, width, height).data;
      // Both fixture lines end before the final quarter of the content box.
      for (let i = 3; i < pixels.length; i += 4) {
        if (!pixels[i]) continue;
        painted = true;
        if (Math.floor(i / 4) % width >= width * 0.75) inGap = true;
      }
      stable &&= link.isConnected && link.textContent === "Review details 42";
      return false;
    });
    return {
      singleSlots,
      foreground,
      cleared,
      passesPointer,
      releasedOnInput,
      painted,
      inGap,
      stable,
      pending: ranges().length,
    };
  });
  assert.deepEqual(result, {
    singleSlots: true,
    foreground: "rgba(0, 0, 0, 0)",
    cleared: true,
    passesPointer: true,
    releasedOnInput: true,
    painted: true,
    inGap: false,
    stable: true,
    pending: 0,
  });
  await control.getByRole("link", { name: "Review details 42" }).focus();
  await control.getByRole("button").press("Enter");
  await control
    .locator(".yg-accordion-content, .yg-disclosure-content")
    .waitFor({ state: "hidden" });
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [320, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const gallery = pathToFileURL(
        join(process.cwd(), "apps/guide/generated/components.html"),
      ).href;
      await page.goto(`${gallery}#accordion`);
      const accordion = page.locator('.specimen[data-component="accordion"]');
      const button = accordion.getByRole("button", { name: "Who can open this view?" });
      await page.keyboard.press("Tab");
      await button.focus();
      const focus = await button.evaluate(async (el) => {
        const mark = el.querySelector(".yg-kinetic-glyph");
        await Promise.all(mark.getAnimations().map((a) => a.finished));
        return [
          el.matches(":focus-visible"),
          getComputedStyle(el).boxShadow,
          getComputedStyle(mark).backgroundColor,
          getComputedStyle(mark).color,
        ];
      });
      assert.equal(focus[0], true);
      assert.equal(focus[1], "none");
      assert.notEqual(focus[2], "rgba(0, 0, 0, 0)");
      assert.notEqual(focus[2], focus[3]);
      assert(
        await accordion
          .locator(".yg-accordion > *")
          .evaluateAll(
            (items) =>
              items.length > 0 &&
              items.every((el) => getComputedStyle(el).borderBottomWidth === "0px"),
          ),
      );
      await page.keyboard.press("Enter");
      assert.equal(await button.getAttribute("aria-expanded"), "true");
      const panel = accordion.locator(".yg-accordion-content").first();
      await panel.waitFor({ state: "visible" });
      assert((await panel.boundingBox())?.height > 0, "opened content is visible");
      await page.keyboard.press("Enter");
      assert.equal(await button.getAttribute("aria-expanded"), "false");
      await panel.waitFor({ state: "hidden" });
      const hiddenState = await accordion.evaluate((root) => {
        const node = root.querySelector(".yg-accordion-content");
        return node ? { inert: node.inert, ariaHidden: node.getAttribute("aria-hidden") } : null;
      });
      if (hiddenState) {
        assert.equal(hiddenState.inert, true);
        assert.equal(hiddenState.ariaHidden, "true");
      }
      assert.equal(await button.evaluate((node) => node === document.activeElement), true);

      // Rapid changes must leave the final open state visible and interactive.
      await button.press("Enter");
      assert.equal(await button.getAttribute("aria-expanded"), "true");
      await button.press("Enter");
      assert.equal(await button.getAttribute("aria-expanded"), "false");
      await button.press("Enter");
      assert.equal(await button.getAttribute("aria-expanded"), "true");
      await panel.waitFor({ state: "visible" });
      await panel.evaluate(async (node) => {
        await Promise.allSettled(node.getAnimations().map((animation) => animation.finished));
      });
      assert.equal(await button.getAttribute("aria-expanded"), "true");
      assert.equal(await panel.evaluate((node) => node.inert), false);
      assert.notEqual(await panel.getAttribute("aria-hidden"), "true");
      assert((await panel.boundingBox())?.height > 0);

      // Exercise the public Accordion with its host-authorized agent bridge.
      // The agent closes it while focus is inside the panel, not on the trigger.
      await page.evaluate(() => {
        const host = document.createElement("div");
        host.id = "disclosure-test-root";
        host.className = "yg-root";
        Object.assign(host.style, {
          position: "fixed",
          top: "20px",
          left: "20px",
          width: "min(280px, calc(100vw - 40px))",
          zIndex: "9999",
        });
        document.body.append(host);
      });
      await page.addScriptTag({ content: fixtureBundle });
      const fixture = page.locator("#disclosure-test-root");
      const fixtureButton = fixture.getByRole("button", { name: "First section" });
      await fixtureButton.waitFor();
      for (const reduced of [false, true]) {
        await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
        await checkLayerEdges(fixture, reduced);
        await checkDisclosureFrames(fixture.locator(".yg-accordion"), reduced);
        await checkDisclosureFrames(fixture.locator(".yg-disclosure"), reduced);
      }
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await checkDisclosureInk(fixture.locator(".yg-accordion"));
      await checkDisclosureInk(fixture.locator(".yg-disclosure"));
      await page.waitForFunction(() =>
        window.disclosureAgent?.snapshot().some((item) => item.label === "Focus accordion"),
      );
      const opened = await page.evaluate(() =>
        window.disclosureAgent.act({
          steps: [{ ref: "Focus accordion", action: "setValue", args: [["first"]] }],
        }),
      );
      assert.equal(opened.ok, true);
      const input = fixture.getByRole("textbox", { name: "Inside section" });
      await input.focus();
      assert.equal(await input.evaluate((node) => node === document.activeElement), true);
      const closed = await page.evaluate(() =>
        window.disclosureAgent.act({
          steps: [{ ref: "Focus accordion", action: "setValue", args: [[]] }],
        }),
      );
      assert.equal(closed.ok, true);
      assert.equal(await fixtureButton.getAttribute("aria-expanded"), "false");
      assert.equal(
        await fixtureButton.evaluate((node) => node === document.activeElement),
        true,
        "closing while focus is inside must restore focus to its trigger",
      );

      await page.goto(`${gallery}#accordion`);
      const disclosure = page
        .locator('.specimen[data-component="accordion"] .yg-disclosure')
        .first();
      const trigger = disclosure.locator(".yg-disclosure-trigger");
      await trigger.focus();
      await page.keyboard.press("Enter");
      assert.equal(await trigger.getAttribute("aria-expanded"), "true");
      await disclosure.locator(".yg-disclosure-content").waitFor({ state: "visible" });
      await page.keyboard.press("Enter");
      assert.equal(await trigger.getAttribute("aria-expanded"), "false");
      await page.goto(`${gallery}#skeleton`);
      const skeleton = page
        .locator('.specimen[data-component="skeleton"] .yg-skeleton span')
        .first();
      await skeleton.waitFor({ state: "visible" });
      const counts = await checkSkeletonSpace(skeleton);
      const pulse = await skeleton.evaluate((line, levels) => {
        const read = (part) => getComputedStyle(line, part);
        const animations = line.getAnimations({ subtree: true });
        const frames = [0, 0.05, 0.46, 1, 2].map((phase) => {
          for (const animation of animations) {
            animation.pause();
            animation.currentTime = phase * animation.effect.getTiming().duration;
          }
          const { x, y, width, height } = line.getBoundingClientRect();
          const faces = ["::before", "::after"].map(read);
          return {
            layout: [x, y, width, height],
            grid: faces.map((face) => [parseFloat(face.maskPosition), face.maskSize, face.opacity]),
            density: faces.map((face) => {
              const position = parseFloat(face.maskPosition.split(" ").at(-1)) / 100;
              return levels[Math.round(position * (levels.length - 1))];
            }),
          };
        });
        return {
          frames,
          masked: ["::before", "::after"].every((part) => read(part).maskImage !== "none"),
          base: getComputedStyle(line).backgroundColor,
          stagger: getComputedStyle(line.nextElementSibling, "::before").animationDelay,
        };
      }, counts);
      assert.equal(pulse.base, "rgba(0, 0, 0, 0)");
      assert(pulse.masked);
      assert.notEqual(pulse.stagger, "0s");
      const [start, hold, middle, crest, end] = pulse.frames;
      for (const frame of pulse.frames) {
        assert.deepEqual(frame.layout, start.layout);
        assert.deepEqual(frame.grid, start.grid);
      }
      assert.notDeepEqual(start.grid[0], start.grid[1]);
      assert.deepEqual(start, hold);
      assert(start.density[0] < middle.density[0] && middle.density[0] < crest.density[0]);
      assert(start.density[1] > middle.density[1] && middle.density[1] > crest.density[1]);
      assert.deepEqual(start, end);
      assert.equal(await skeleton.locator("svg").count(), 0);
      const demo = page.locator('.specimen[data-component="skeleton"]').first();
      const show = demo.getByRole("switch", { name: "Show records" }).first();
      const top = () => show.evaluate((button) => button.getBoundingClientRect().top);
      await show.scrollIntoViewIfNeeded();
      const loadingTop = await top();
      await show.click();
      await demo.getByText("Field notes", { exact: true }).first().waitFor();
      assert.equal(await top(), loadingTop);
      await show.click();
      await skeleton.waitFor({ state: "visible" });
      const patterns = () =>
        skeleton.evaluate((node) => {
          const masked = ["::before", "::after"].filter(
            (part) => getComputedStyle(node, part).maskImage !== "none",
          );
          return [node.getAnimations({ subtree: true }).length, masked.length];
        });
      await page.emulateMedia({ reducedMotion: "reduce" });
      assert.deepEqual(await patterns(), [0, 2]);
      await page.emulateMedia({ forcedColors: "active" });
      assert.deepEqual(await patterns(), [0, 0]);
      await page.emulateMedia({ forcedColors: "none" });
      await page.goto(`${gallery}#spinner`);
      const busy = page.locator('.specimen .yg-loading[role="status"]').first();
      await busy.waitFor();
      assert.equal(await busy.getAttribute("aria-label"), "Loading reviews");
      const phases = () =>
        busy.evaluate((node) =>
          node
            .getAnimations({ subtree: true })
            .map((a) => a.animationName)
            .sort(),
        );
      assert.deepEqual(await phases(), []);
      const bounds = await busy.boundingBox();
      await page.emulateMedia({ reducedMotion: "no-preference" });
      assert.deepEqual(await phases(), ["yg-optical-open", "yg-optical-open", "yg-optical-stem"]);
      const strokes = await busy.evaluate((node) => {
        const arms = [...node.querySelectorAll(".yg-kg-receipt-group line")];
        return [0, 0.19, 0.35, 0.5, 1].map((fraction) => {
          for (const animation of node.getAnimations({ subtree: true })) {
            animation.pause();
            animation.currentTime = animation.effect.getTiming().duration * fraction;
          }
          return arms.map((arm) => {
            const { a, b } = new DOMMatrixReadOnly(getComputedStyle(arm).transform);
            return [Math.round(a * 10) || 0, Math.round(b * 10) || 0];
          });
        });
      });
      const [point, minus, plus, star, loop] = strokes;
      assert.deepEqual(loop, point);
      assert(point[0][0] > 0 && point[0][0] < minus[0][0]);
      assert.deepEqual(minus, [
        [10, 0],
        [0, 0],
        [0, 0],
      ]);
      assert.deepEqual(plus, [
        [10, 0],
        [0, 10],
        [0, 10],
      ]);
      assert(star[1][0] > 0 && star[2][0] < 0 && star[1][1] === star[2][1]);
      assert.deepEqual(await busy.boundingBox(), bounds);
      await page.emulateMedia({ reducedMotion: "reduce" });
      assert.deepEqual(await phases(), []);
      await page.close();
    }
    console.log("Accordion, disclosure and skeleton motion verified at 320 and 1440 px.");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
