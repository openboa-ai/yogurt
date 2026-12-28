const { guideUrl } = require("./browser-harness.cjs");
const patterns = new Set(require("../../catalog/blocks.json").map((entry) => entry.id));
function specimen(page, id) {
  return page.locator(
    patterns.has(id) ? `[data-pattern-stage="${id}"]` : `.specimen[data-component="${id}"]`,
  );
}
async function openExample(page, id = "button", preview) {
  const route = patterns.has(id) ? "patterns" : "components";
  const path = `/${route}/${id}${preview ? `?preview=${preview}` : ""}`;
  const url = await guideUrl(path);
  if (new URL(page.url()).origin === new URL(url).origin) {
    if (page.url() !== url)
      await page.evaluate((next) => {
        history.pushState(null, "", next);
        window.dispatchEvent(new PopStateEvent("popstate"));
      }, path);
  } else await page.goto(url);
  const root = specimen(page, id);
  await root.waitFor();
  if (preview) await root.locator(`[id="${preview}"]`).waitFor();
  else if (route === "components") await root.locator(".specimen-inner > *").first().waitFor();
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve(null))));
  await page.locator("#guide-content > [data-sweeping]").waitFor({ state: "detached" });
  await page.evaluate(() => document.fonts.ready);
  return root;
}
const { motionDestinations } = require("../../apps/guide/src/components/component-previews.ts");
async function openPreview(page, id) {
  const component = motionDestinations.get(id);
  if (!component) throw new Error(`Unknown preview: ${id}`);
  const stage = await openExample(page, component, id);
  return stage.locator(`[id="${id}"]`);
}
async function prepareFixture(page) {
  const url = await guideUrl("/__fixture");
  await page.route(url, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/styles/ui.css"></head><body></body></html>',
    }),
  );
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
}
module.exports = { prepareFixture, guideUrl, openExample, openPreview, motionDestinations };
