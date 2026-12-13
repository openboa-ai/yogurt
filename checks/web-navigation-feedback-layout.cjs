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
        <button type="button" onClick={() => flushSync(() => setValue(value ? 50 : 25))}>Advance</button>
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
  const result = await page
    .locator('#navigation-feedback-fixture [data-layout="handoff"]')
    .evaluate((root, dir) => {
      root.dir = dir;
      const edge = dir === "rtl" ? "right" : "left";
      const native = [...root.querySelectorAll("progress")];
      const values = () => native.map((node) => node.isConnected && node.getAttribute("value"));
      const animations = () => root.getAnimations({ subtree: true });
      const advance = () => root.querySelector("button").click();
      const pending = values();
      const sweeping = animations().length;
      // Read the first committed frame before a stale full-width fill could shrink away.
      advance();
      const track = root.querySelector(".yg-progress-track");
      const fill = () => track.firstElementChild.getBoundingClientRect();
      const bounds = track.getBoundingClientRect();
      const fraction = () => fill().width / bounds.width;
      const cells = [...root.querySelectorAll(".yg-progress-segment")];
      const colors = cells.map((cell) => getComputedStyle(cell).backgroundColor);
      const entry = {
        values: values(),
        fraction: fraction(),
        visible: [track.firstElementChild, cells[0]].every(
          (el) => Number(getComputedStyle(el).opacity) > 0,
        ),
        aligned: [fill(), cells[0].getBoundingClientRect()].every(
          (rect) => Math.abs(rect[edge] - bounds[edge]) < 1,
        ),
        filled: colors.filter((color) => color !== colors.at(-1)).length,
      };
      for (const animation of animations()) animation.finish();
      advance();
      const updates = animations();
      for (const animation of updates)
        animation.currentTime = animation.effect.getTiming().duration / 4;
      const middle = fraction();
      for (const animation of updates) animation.finish();
      return { pending, sweeping, entry, values: values(), middle, end: fraction() };
    }, direction);
  assert.deepEqual(result.pending, [null, null]);
  assert.equal(result.sweeping, reduced ? 0 : 2);
  assert.deepEqual(result.entry, {
    values: ["25", "25"],
    fraction: 0.25,
    visible: true,
    aligned: true,
    filled: 2,
  });
  assert.deepEqual(result.values, ["50", "50"]);
  assert(
    reduced ? result.middle === 0.5 : result.middle > 0.25 && result.middle < 0.5,
    JSON.stringify(result),
  );
  assert.equal(result.end, 0.5);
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
