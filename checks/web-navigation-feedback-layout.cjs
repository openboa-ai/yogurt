const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { buildSync } = require("esbuild");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");

const bundle = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    loader: "jsx",
    contents: `
    import React from 'react';
    import { flushSync } from 'react-dom';
    import { createRoot } from 'react-dom/client';
    import { Breadcrumb, Pagination } from './packages/web/src/controls/navigation.tsx';
    import { Navbar } from './packages/web/src/controls/advanced.tsx';
    import { Badge, Status, Notice, Skeleton, Progress, Meter } from './packages/web/src/controls/feedback.tsx';
    import { EmptyResult } from './packages/web/src/patterns/collections.tsx';
    const long = 'UnbrokenWorkspaceName'.repeat(6);
    const links = [{id:'a',label:long,href:'#a'},{id:'b',label:long,href:'#b'}];
    const wrap = (id, child) => <section data-layout={id}>{child}</section>;
    function ProgressPair() {
      const [value, setValue] = React.useState();
      return <>
        <Progress label="Upload" value={value} />
        <Progress label="Checks" value={value} presentation="segmented" segments={8} />
        <button type="button" onClick={event => flushSync(() => setValue(Number(event.currentTarget.value)))}>Update</button>
      </>;
    }
    createRoot(document.getElementById('navigation-feedback-fixture'), { identifierPrefix: 'nfl-' }).render(<>
      {wrap('breadcrumb', <Breadcrumb items={links} />)}
      {wrap('navbar', <Navbar label={long} onBack={() => {}} action={<button type="button">Action</button>} />)}
      {wrap('badge', <Badge>{long}</Badge>)}
      {wrap('status', <Status>{long}</Status>)}
      {wrap('progress', <Progress label={long} value={55} />)}
      {wrap('handoff', <ProgressPair />)}
      {wrap('meter', <Meter label={long} used={42} capacity={100} unit="GB" />)}
      {wrap('notice', <Notice title={long}>{long}</Notice>)}
      {wrap('empty-result', <EmptyResult title={long}>{long}</EmptyResult>)}
      {wrap('skeleton', <Skeleton />)}
      {wrap('pagination', <Pagination page={2} pages={10} onPageChange={() => {}} />)}
    </>);
  `,
  },
  bundle: true,
  write: false,
  platform: "browser",
  format: "iife",
  loader: { ".css": "empty", ".module.css": "empty" },
}).outputFiles[0].text;

async function checkProgressHandoff(page, direction, reduced) {
  await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
  const fixture = page.locator('#navigation-feedback-fixture [data-layout="handoff"]');
  if (!reduced) await checkPendingWave(fixture, direction);
  const result = await fixture.evaluate((root, dir) => {
    root.dir = dir;
    const edge = dir === "rtl" ? "right" : "left";
    const native = [...root.querySelectorAll("progress")];
    const values = () => native.map((node) => node.isConnected && node.getAttribute("value"));
    const animations = () => root.getAnimations({ subtree: true });
    const update = (value) => {
      const button = root.querySelector("button");
      button.value = String(value);
      button.click();
    };
    const pending = values();
    const sweeping = animations().length;
    // Read the first committed frame before a stale full-width fill could shrink away.
    update(25);
    const track = root.querySelector(".yg-progress-track");
    const fill = () => track.firstElementChild.getBoundingClientRect();
    const bounds = track.getBoundingClientRect();
    const cells = [...root.querySelectorAll(".yg-progress-segment")];
    // Each character represents one cell in reading order. Only its foreground counts.
    const paint = () => ({
      fraction:
        Number(getComputedStyle(track.firstElementChild).opacity) > 0
          ? fill().width / bounds.width
          : 0,
      cells: cells
        .map((cell) => {
          const ink = getComputedStyle(cell, "::before");
          const width = Number.parseFloat(ink.width);
          if (Number(getComputedStyle(cell).opacity) * Number(ink.opacity) === 0 || !width)
            return ".";
          return width < cell.getBoundingClientRect().width - 0.1 ? "+" : "#";
        })
        .join(""),
    });
    const entry = {
      values: values(),
      ...paint(),
      aligned: [fill(), cells[0].getBoundingClientRect()].every(
        (rect) => Math.abs(rect[edge] - bounds[edge]) < 1,
      ),
    };
    for (const animation of animations()) animation.finish();
    const seek = (progress) => {
      const active = animations();
      const end = Math.max(0, ...active.map((a) => a.effect.getComputedTiming().endTime));
      for (const a of active) a.currentTime = end * progress;
      return paint();
    };
    const move = (value) => {
      update(value);
      const start = paint();
      const first = seek(0.05);
      const early = seek(0.25);
      const late = seek(0.75);
      const last = seek(0.99);
      for (const a of animations()) a.finish();
      return { value, values: values(), start, first, early, late, last, end: paint() };
    };
    const moves = [50, 25, 0, 100, 0].map(move);
    update(100);
    const interrupted = seek(0.5);
    moves.push(move(0));
    return { pending, sweeping, entry, moves, interrupted };
  }, direction);
  assert.deepEqual(result.pending, [null, null]);
  assert.equal(result.sweeping, reduced ? 0 : 2);
  assert.deepEqual(result.entry, {
    values: ["25", "25"],
    fraction: 0.25,
    aligned: true,
    cells: "##......",
  });
  const { moves, interrupted } = result;
  for (const { value, values, start, early, late, end } of moves) {
    assert.deepEqual(values, [String(value), String(value)]);
    const count = (value / 100) * 8;
    assert.deepEqual(end, {
      fraction: value / 100,
      cells: "#".repeat(count) + ".".repeat(8 - count),
    });
    if (reduced) {
      assert.deepEqual(start, end);
    } else {
      const travel = end.fraction - start.fraction;
      const first = (early.fraction - start.fraction) / travel;
      const second = (late.fraction - start.fraction) / travel;
      assert(
        0 < first && first < second && second < 1,
        JSON.stringify({ start, early, late, end }),
      );
    }
  }
  const [forward, backward, , full, , reversal] = moves;
  if (reduced) {
    assert.deepEqual(interrupted, full.end);
    return;
  }
  assert.deepEqual(forward.start, backward.end);
  assert.equal(forward.early.cells, "##+.....");
  assert.equal(forward.late.cells, "###+....");
  // An incoming measurement can replace this one before the first full beat.
  assert(forward.first.fraction > forward.start.fraction);
  assert(backward.first.fraction < backward.start.fraction);
  assert(forward.last.fraction > forward.late.fraction);
  assert(forward.last.fraction <= forward.end.fraction);
  assert(forward.end.fraction - forward.last.fraction < 0.01);
  assert.equal(backward.early.cells, "###+....");
  assert.equal(backward.late.cells, "##+.....");
  assert(interrupted.fraction > 0.25 && interrupted.fraction < 0.75);
  assert.deepEqual(reversal.start, interrupted);
  await checkProgressPixels(fixture);
}

async function readProgressPixels(root) {
  const png = await root.screenshot();
  return root.evaluate(async (node, base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const ctx = new OffscreenCanvas(image.width, image.height).getContext("2d");
    ctx.drawImage(image, 0, 0);
    const top = Math.floor(node.getBoundingClientRect().top);
    return [...node.querySelectorAll(".yg-progress-track, .yg-progress-segments")].map((track) => {
      const { y, width, height } = track.getBoundingClientRect();
      const { data } = ctx.getImageData(0, Math.round(y) - top, width, height);
      const light = Array.from(
        { length: width * height },
        (_, i) => data[4 * i] + data[4 * i + 1] + data[4 * i + 2],
      );
      // Both ends can be empty while the task is pending.
      const threshold = (Math.min(...light) + Math.max(...light)) / 2;
      return light.map((p) => p > threshold);
    });
  }, png.toString("base64"));
}

async function checkPendingWave(root, direction) {
  const width = await root.evaluate((node, dir) => {
    node.dir = dir;
    return node.clientWidth;
  }, direction);
  const sample = async (phase) => {
    await root.evaluate((node, time) => {
      for (const a of node.getAnimations({ subtree: true })) {
        a.pause();
        a.currentTime = a.effect.getComputedTiming().duration * time;
      }
    }, phase);
    return readProgressPixels(root);
  };
  const start = await sample(0.25);
  const next = await sample(0.26);
  const wrap = await sample(0.88);
  assert.deepEqual(await sample(1.25), start, "Each pass must follow the same reading direction");
  const x = (i) => (direction === "rtl" ? width - 1 - (i % width) : i % width);
  for (const [index, pixels] of start.entries()) {
    // A passing crest lights cells ahead and releases them only behind.
    const gained = pixels.flatMap((empty, i) => (empty && !next[index][i] ? [x(i)] : []));
    const lost = pixels.flatMap((empty, i) => (!empty && next[index][i] ? [x(i)] : []));
    assert(gained.length && lost.length && Math.max(...lost) < Math.min(...gained));
    const edges = wrap[index].flatMap((empty, i) => (empty ? [] : [x(i)]));
    assert(edges.some((p) => p < width / 4) && edges.some((p) => p > (3 * width) / 4));
    assert(edges.every((p) => Math.abs(p / width - 0.5) > 0.25));
  }
}

async function checkProgressPixels(root) {
  const sample = async (value, progress) => {
    await root.evaluate(
      (node, [target, time]) => {
        const animations = () => node.getAnimations({ subtree: true });
        for (const a of animations()) a.finish();
        const button = node.querySelector("button");
        button.value = String(target);
        button.click();
        for (const a of animations()) {
          a.pause();
          a.currentTime = a.effect.getComputedTiming().endTime * time;
        }
      },
      [value, progress],
    );
    return readProgressPixels(root);
  };
  // The handoff sequence ends at zero. Both directions must light the same cells halfway.
  const forward = await sample(100, 0.5);
  const reverse = await sample(0, 0.5);
  const rest = await sample(50, 1);
  const width = await root.evaluate((node) => node.clientWidth);
  assert.equal(forward.length, 2);
  for (const [index, pixels] of forward.entries()) {
    assert.deepEqual(pixels, reverse[index], "Reversing must retrace the same Bayer cells");
    const solid = rest[index];
    assert.notEqual(solid[0], solid[width - 1]);
    assert(
      solid.every((p, i) => p === solid[i % width]),
      "Settled ink must be solid",
    );
    assert(
      pixels.every((p, i) => p === solid[i] || Math.abs((i % width) / width - 0.5) < 0.1),
      "Only the moving edge may differ from the settled fill",
    );
    // Alternating diagonals distinguish a dithered edge from a solid step or segment gaps.
    const checkers = pixels.filter(
      (a, i) =>
        i % width !== width - 1 &&
        a === pixels[i + width + 1] &&
        a !== pixels[i + 1] &&
        pixels[i + 1] === pixels[i + width],
    ).length;
    assert(checkers > 1, "The moving edge must contain a checker pattern");
  }
}

(async () => {
  const browser = await chromium.launch({
    channel: process.env.YOGURT_BROWSER_CHANNEL || "chrome",
  });
  try {
    for (const width of [320, 1440])
      for (const colorScheme of ["light", "dark"]) {
        const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme });
        await page.goto(
          pathToFileURL(join(process.cwd(), "apps/guide/generated/components.html")).href,
        );
        await page.evaluate(() => {
          const host = document.createElement("div");
          host.id = "navigation-feedback-fixture";
          host.className = "yg-root";
          Object.assign(host.style, {
            position: "absolute",
            top: "0",
            left: "0",
            width: "min(260px, calc(100vw - 40px))",
            background: "var(--yg-surface)",
            zIndex: "9999",
          });
          document.body.append(host);
        });
        await page.addScriptTag({ content: bundle });
        await page.locator('#navigation-feedback-fixture [data-layout="pagination"]').waitFor();
        const boxes = await page
          .locator("#navigation-feedback-fixture [data-layout]")
          .evaluateAll((nodes) =>
            nodes.map((node) => ({
              id: node.dataset.layout,
              width: node.clientWidth,
              scroll: node.scrollWidth,
            })),
          );
        for (const box of boxes)
          assert(box.scroll <= box.width + 1, `${box.id} overflows: ${box.scroll} > ${box.width}`);
        assert.equal(
          await page
            .locator("#navigation-feedback-fixture")
            .getByRole("navigation", { name: "Breadcrumb" })
            .locator('[aria-current="page"]')
            .count(),
          1,
        );
        assert.equal(
          await page
            .locator('#navigation-feedback-fixture [data-layout="progress"] progress')
            .getAttribute("value"),
          "55",
        );
        await checkProgressHandoff(page, width === 320 ? "rtl" : "ltr", colorScheme === "dark");
        await page.close();
      }
    console.log(
      "Navigation and feedback labels remain inside narrow containers in both appearances.",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
