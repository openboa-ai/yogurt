import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { launchBrowser, startSiteServer } from "./lib/browser-harness.cjs";

const siteDir = resolve(process.argv[2] ?? "site");
const assets = join(siteDir, "assets");
const routes = [
  "/",
  "/tokens",
  "/components/button",
  "/components/select?preview=spring-dropdown",
  "/patterns",
  "/patterns/project-access",
  "/examples",
  "/examples/request",
  "/agents",
  "/library",
  "/adoption",
  "/playbook",
  "/emoji",
];

const sizes = new Map();
function measure(paths) {
  let bytes = 0;
  let gzip = 0;
  for (const file of paths) {
    if (!sizes.has(file)) {
      const body = readFileSync(file);
      sizes.set(file, { bytes: body.length, gzip: gzipSync(body, { level: 9 }).length });
    }
    const size = sizes.get(file);
    bytes += size.bytes;
    gzip += size.gzip;
  }
  return { files: paths.size, bytes, gzip };
}

const files = readdirSync(assets, { recursive: true })
  .filter((name) => /\.(js|css)$/.test(name))
  .map((name) => join(assets, name));
assert.ok(files.length, "Build the guide before measuring it.");
const output = measure(new Set(files));
const pages = {};
const browser = await launchBrowser();
try {
  const server = await startSiteServer({ siteDir });
  try {
    for (const path of routes) {
      // A new context on every visit keeps cached imports from skewing later routes.
      const page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
        reducedMotion: "reduce",
      });
      const loaded = new Set();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("response", (response) => {
        const { origin, pathname } = new URL(response.url());
        if (origin !== server.origin || !/\.(js|css|json)$/.test(pathname)) return;
        if (!response.ok()) errors.push(`${pathname} ${response.status()}`);
        const file = join(siteDir, decodeURIComponent(pathname));
        if (relative(siteDir, file).startsWith("..")) errors.push(pathname);
        else loaded.add(file);
      });
      await page.goto(server.origin + path, { waitUntil: "networkidle" });
      await page.locator("h1").first().waitFor();
      assert.deepEqual(errors, [], path);
      assert.ok(loaded.size, path);
      pages[path] = measure(loaded);
      await page.close();
    }
  } finally {
    await server.close();
  }
} finally {
  await browser.close();
}

console.log(JSON.stringify({ output, pages }, null, 2));
