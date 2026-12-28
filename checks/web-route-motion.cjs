const assert = require("node:assert/strict");
const { launchBrowser, startSiteServer } = require("./lib/browser-harness.cjs");

async function switchComponent(browser, origin, width, reduced) {
  const page = await browser.newPage({
    viewport: { width, height: 800 },
    colorScheme: width < 600 ? "dark" : "light",
    reducedMotion: reduced ? "reduce" : "no-preference",
  });
  try {
    await page.goto(`${origin}/components/button`);
    const detail = page.locator("#yg-inspect");
    await detail.getByRole("heading", { name: "Button", exact: true }).waitFor();
    if (width < 600) await page.getByRole("button", { name: "Browse components" }).click();
    const link = page.locator('aside a[href="/components/icon-button"]');
    await link.waitFor();
    await page.evaluate(() => document.fonts.ready);
    // Observe every rendered frame, including the first one after the route commits.
    const trace = detail.evaluate(async (main) => {
      const shared = ["Preview", "When to use", "Check in your product", "Use in a project"];
      const touched = new Set();
      let headingPainted = false;
      let outside = false;
      let active = false;
      const deadline = performance.now() + 5000;
      do {
        await new Promise(requestAnimationFrame);
        if (main.querySelector("h1")?.textContent !== "IconButton") continue;
        const slots = [...(CSS.highlights.get("yg-incoming") ?? [])];
        const veils = document.querySelectorAll(".yg-shutter-veil");
        active ||= !!(veils.length || slots.length);
        for (const veil of veils) outside ||= !main.contains(veil);
        for (const range of slots) {
          const text = range.startContainer;
          outside ||= !main.contains(text);
          headingPainted ||= !!text.parentElement.closest("h1");
          if (shared.includes(text.nodeValue)) touched.add(text.nodeValue);
        }
        if (!slots.length && !veils.length)
          return { headingPainted, outside, active, shared: [...touched] };
      } while (performance.now() < deadline);
      throw Error("Component navigation did not settle");
    });
    const [sample] = await Promise.all([trace, link.click()]);
    assert.deepEqual(sample, {
      headingPainted: !reduced,
      outside: false,
      active: !reduced,
      shared: [],
    });
    assert.equal(await link.getAttribute("aria-current"), "page");
  } finally {
    await page.close();
  }
}

(async () => {
  const site = await startSiteServer();
  const browser = await launchBrowser({ engine: process.argv[2] });
  try {
    for (const width of [1280, 390]) {
      for (const reduced of [false, true])
        await switchComponent(browser, site.origin, width, reduced);
    }
    console.log(
      "Only changed detail copy receives ink across wide, narrow and reduced motion navigation.",
    );
  } finally {
    await browser.close();
    await site.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
