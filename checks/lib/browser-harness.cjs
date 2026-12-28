const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const rootDir = path.resolve(__dirname, "../..");
const defaultSiteDir = path.join(rootDir, "site");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".png": "image/png",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

const cssCache = new Map();

function resolveBrowserChannel() {
  const raw = process.env.YOGURT_BROWSER_CHANNEL;
  if (raw === undefined) return "chrome";
  const trimmed = raw.trim();
  return trimmed || undefined;
}

function launchBrowser({ engine = "chromium", ...options } = {}) {
  const { chromium, webkit } = require("playwright-core");
  if (engine === "webkit") return webkit.launch(options);
  const channel = "channel" in options ? options.channel : resolveBrowserChannel();
  return chromium.launch({
    ...options,
    ...(channel ? { channel } : {}),
  });
}

function isWithinDir(baseDir, targetPath) {
  const rel = path.relative(baseDir, targetPath);
  return rel !== ".." && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel);
}

function startSiteServer(options = {}) {
  const explicitSiteDir = options.siteDir !== undefined;
  if (!explicitSiteDir && process.env.YOGURT_GUIDE_URL) {
    return Promise.resolve({
      server: null,
      origin: process.env.YOGURT_GUIDE_URL,
      close: async () => undefined,
    });
  }
  const siteDir = options.siteDir ?? defaultSiteDir;
  const resolvedRoot = fs.existsSync(siteDir) ? fs.realpathSync(siteDir) : path.resolve(siteDir);
  const indexHtml = path.join(resolvedRoot, "index.html");
  if (!fs.existsSync(indexHtml)) {
    return Promise.reject(
      new Error(
        `Missing hosted guide entrypoint at ${indexHtml}. Run "npm run guide:build" before starting hosted guide checks.`,
      ),
    );
  }
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      let urlPath;
      try {
        urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      } catch {
        res.writeHead(400);
        res.end();
        return;
      }
      const relativeRequest = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
      let filePath = path.resolve(resolvedRoot, relativeRequest);
      if (!isWithinDir(resolvedRoot, filePath)) {
        res.writeHead(403);
        res.end();
        return;
      }
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, "index.html");
      }
      if (!fs.existsSync(filePath)) {
        filePath = indexHtml;
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end();
        return;
      }
      if (!isWithinDir(resolvedRoot, fs.realpathSync(filePath))) {
        res.writeHead(403);
        res.end();
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
      const stream = fs.createReadStream(filePath);
      stream.on("error", () => {
        if (!res.headersSent) res.writeHead(500);
        res.destroy();
      });
      stream.pipe(res);
    });
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      resolve({
        server,
        origin: `http://127.0.0.1:${server.address().port}`,
        close: () =>
          new Promise((done) => {
            server.close(() => done());
            server.closeAllConnections?.();
          }),
      });
    });
  });
}

function resolveCssFile(filePath, seen = new Set()) {
  const canonical = path.resolve(filePath);
  if (seen.has(canonical)) {
    throw new Error(`Circular CSS @import detected at ${canonical}`);
  }
  const nextSeen = new Set(seen);
  nextSeen.add(canonical);
  return fs
    .readFileSync(canonical, "utf8")
    .replace(/^@import\s+"(\.[^"]+)";\s*$/gm, (_, imported) =>
      resolveCssFile(path.join(path.dirname(canonical), imported), nextSeen),
    );
}

function inlineCss(entryRelPath = "design/styles/ui.css") {
  const canonical = path.resolve(rootDir, entryRelPath);
  if (!cssCache.has(canonical)) {
    cssCache.set(canonical, resolveCssFile(canonical));
  }
  return cssCache.get(canonical);
}

function bundleFixture(contents, sourcefile = "fixture.jsx", options = {}) {
  const distIndex = path.join(rootDir, "packages/web/dist/index.js");
  const distAgentKit = path.join(rootDir, "packages/web/dist/agent-kit.js");
  if (!fs.existsSync(distIndex) || !fs.existsSync(distAgentKit)) {
    throw new Error(
      'Missing built SDK under packages/web/dist. Run "npm run build" before running browser fixture checks.',
    );
  }
  const { buildSync } = require("esbuild");
  const loader =
    options.loader ??
    (sourcefile.endsWith(".tsx") ? "tsx" : sourcefile.endsWith(".ts") ? "ts" : "jsx");
  const built = buildSync({
    stdin: {
      resolveDir: rootDir,
      sourcefile,
      loader,
      contents,
    },
    bundle: true,
    write: false,
    platform: "browser",
    format: "iife",
    jsx: "automatic",
    alias: {
      "@openboa/yogurt": path.join(rootDir, "packages/web/dist/index.js"),
      "@openboa/yogurt/agent-kit": path.join(rootDir, "packages/web/dist/agent-kit.js"),
      ...(options.alias ?? {}),
    },
    define: {
      "process.env.NODE_ENV": '"production"',
      ...(options.define ?? {}),
    },
    loader: {
      ".css": "empty",
      ".module.css": "empty",
      ...(options.loaders ?? {}),
    },
    logLevel: "silent",
  });
  return built.outputFiles[0].text;
}

async function mountFixture(page, bundleCode, { css, headCss = "", tailCss = "", html } = {}) {
  const pageErrors = [];
  const onError = (error) => pageErrors.push(error.stack ?? error.message ?? String(error));
  page.on("pageerror", onError);
  try {
    const stylesheet = css ?? inlineCss();
    const doc =
      html ??
      `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${headCss ? `<style>${headCss}</style>` : ""}
    <style>${stylesheet}</style>
    ${tailCss ? `<style>${tailCss}</style>` : ""}
  </head>
  <body style="margin:0;padding:16px">
    <div id="root"></div>
  </body>
</html>`;
    await page.setContent(doc);
    await page.addScriptTag({ content: bundleCode });
    if (!html) {
      await page.locator("#root > *").first().waitFor({ state: "attached" });
    }
    if (pageErrors.length > 0) {
      throw new Error(`Fixture pageerror: ${pageErrors.join("\n")}`);
    }
  } catch (error) {
    page.off("pageerror", onError);
    throw error;
  }
  return {
    pageErrors,
    dispose() {
      page.off("pageerror", onError);
    },
  };
}

let sharedGuide;
async function guideUrl(pathname) {
  sharedGuide ??= startSiteServer();
  const { server, origin } = await sharedGuide;
  // A check may open multiple pages. The process releases the listener on exit.
  server?.unref();
  return new URL(pathname, origin).href;
}

function parseRgb(rgb) {
  const match =
    /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(?:\s*,\s*(\d+(?:\.\d+)?))?\s*\)$/i.exec(
      String(rgb).trim(),
    );
  if (!match) throw new Error(`Unsupported RGB color: ${rgb}`);
  const alpha = match[4] === undefined ? 1 : Number(match[4]);
  if (!Number.isFinite(alpha) || alpha < 1) {
    throw new Error(`Opaque RGB color required for contrast check, got: ${rgb}`);
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function relativeLuminance(rgb) {
  const [r, g, b] = parseRgb(rgb).map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fgRgb, bgRgb) {
  const l1 = relativeLuminance(fgRgb);
  const l2 = relativeLuminance(bgRgb);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

module.exports = {
  bundleFixture,
  contrastRatio,
  guideUrl,
  inlineCss,
  launchBrowser,
  mimeTypes,
  mountFixture,
  relativeLuminance,
  resolveBrowserChannel,
  rootDir,
  startSiteServer,
};
