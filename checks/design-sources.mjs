import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import "./design-exports.mjs";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { buildSync } from "esbuild";
import { checkProject } from "../bin/check-project.mjs";
import { assertNoPurgedCss } from "../scripts/sdk/dead-css-guard.mjs";
import { json, kit, read, scratch } from "./lib/design-fixtures.mjs";

test("the plugin recognizes the SDK and pattern format shipped together", () => {
  const manifest = json("package.json");
  const format = json("catalog/patterns.json").formatVersion;
  const plugin = json("plugins/yogurt/compatibility.json");
  assert.equal(plugin.sdk, manifest.name);
  assert.ok(
    plugin.catalogs[format]?.includes(manifest.version),
    `Verify the packed SDK with the plugin before declaring support for ${manifest.version} and pattern format ${format}.`,
  );
});

test("the selection index covers the component and block catalogs by entry ID", () => {
  const entries = [...json("catalog/components.json"), ...json("catalog/blocks.json")];
  const ids = new Set(entries.map(({ id }) => id));
  const index = read(join(kit, "docs/component-composition.md"));
  const choices = new Set();
  for (const [, firstColumn] of index.matchAll(/^\|([^|\n]+)\|/gm)) {
    for (const [, id] of firstColumn.matchAll(/`([^`]+)`/g)) choices.add(id);
  }
  assert.deepEqual(
    [...choices].filter((id) => !ids.has(id)),
    [],
    "Unknown selection IDs",
  );
  assert.deepEqual(
    [...ids].filter((id) => !choices.has(id)),
    [],
    "Catalog entries missing from the selection index",
  );
});

test("the task patterns use the current component entries and match example scenarios", () => {
  const componentIds = new Set(json("catalog/components.json").map(({ id }) => id));
  const patternCatalog = json("catalog/patterns.json");
  const examples = json("apps/guide/src/guides/scenarios.json");
  const byId = (rows, label) => {
    const map = new Map(rows.map((row) => [row.id, row]));
    assert.equal(map.size, rows.length, `Duplicate ${label} ID`);
    return map;
  };
  const components = byId(patternCatalog.components, "pattern component");
  const patterns = byId(patternCatalog.patterns, "pattern");
  byId(examples, "scenario");
  for (const { id, sdk } of patternCatalog.components) {
    assert.ok(componentIds.has(id), `Unknown component in catalog/patterns.json: ${id}`);
    assert.equal(sdk.web.entry, `@openboa/yogurt/${id}`);
    assert.equal(sdk.web.registry, `registry/${id}.json`);
  }
  for (const pattern of patternCatalog.patterns) {
    byId(pattern.states, `state in ${pattern.id}`);
    for (const id of pattern.components) {
      assert.ok(components.has(id), `Unknown component ${id} referenced by ${pattern.id}`);
    }
    for (const id of pattern.related) {
      assert.ok(patterns.has(id), `Unknown related pattern ${id} referenced by ${pattern.id}`);
    }
  }
  for (const example of examples) {
    for (const scene of example.scenes) {
      assert.ok(
        patterns.get(scene.pattern)?.states.some((state) => state.id === scene.state),
        `Unknown example state ${scene.pattern}/${scene.state} in ${example.id}`,
      );
    }
  }
});

test("living culture matrix covers 12x8 composable sculptural organic forms and mineral pigments", async () => {
  const { LIVING_CULTURE_FORMS, LIVING_CULTURE_PIGMENTS, resolveLivingCulture } = await import(
    "../packages/web/src/identity/living-culture-shapes.ts"
  );
  assert.equal(LIVING_CULTURE_FORMS.length, 12);
  assert.equal(LIVING_CULTURE_PIGMENTS.length, 8);
  const first = resolveLivingCulture("planner-01");
  const repeat = resolveLivingCulture("planner-01");
  assert.deepEqual(first, repeat);
  assert.ok(LIVING_CULTURE_FORMS.includes(first.form));
  assert.ok(LIVING_CULTURE_PIGMENTS.includes(first.pigment));
});

test("the hosted Vite guide composes Yogurt instead of embedding a separate UI", (t) => {
  const vite = read(join(kit, "apps/guide/vite.config.mjs"));
  assert.doesNotMatch(vite, /packages\/web\/(src|dist)/);
  assert.equal(json("tsconfig.workspace.json").compilerOptions.paths, undefined);
  // Follow lazy previews and re-exports too. The guide owns its editorial examples.
  const { metafile } = buildSync({
    absWorkingDir: kit,
    entryPoints: ["apps/guide/src/main.tsx"],
    bundle: true,
    packages: "external",
    format: "esm",
    loader: { ".svg": "file" },
    metafile: true,
    outdir: "guide-audit",
    write: false,
  });
  const root = "apps/guide/src";
  for (const file of readdirSync(join(kit, root), { recursive: true })) {
    if (!/\.(?:[cm]?[jt]sx?|css)$/.test(file) || file.endsWith(".d.ts")) continue;
    const path = `${root}/${file.replaceAll("\\", "/")}`;
    assert.ok(Object.hasOwn(metafile.inputs, path), `${path} is unreachable from the guide`);
  }
  const editorial = new Set([
    "catalog/specimens/components.json",
    "catalog/specimens/layout.json",
    "design/assets/emoji/catalog.json",
  ]);
  const consumer = scratch(t);
  writeFileSync(
    join(consumer, "yogurt.config.json"),
    JSON.stringify({ surfaces: { guide: { target: "web", root: "apps/guide" } } }),
  );
  for (const path of Object.keys(metafile.inputs)) {
    if (editorial.has(path)) continue;
    assert.ok(path.startsWith("apps/guide/"), `${path} bypasses the public SDK`);
    if (!/\.(?:[cm]?[jt]sx?|css)$/.test(path)) continue;
    const source = read(join(kit, path));
    const destination = join(consumer, path);
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, source);
    assert.doesNotMatch(
      source,
      /\.yg-[\w-]+|\[data-yg-|\[class[*^$~|]?=["']yg-/,
      `${path} targets SDK internals. Use a public component prop or a guide-owned wrapper.`,
    );
    assert.doesNotMatch(
      source,
      /--yg-[\w-]+["']?\s*:|\.setProperty\(\s*["']--yg-/,
      `${path} overrides an SDK variable. Read the shared token or use a public component prop.`,
    );
    if (path.endsWith(".css")) continue;
    assert.doesNotMatch(
      source,
      /className=["'](?:[^"']*\s)?yg-/,
      `${path} must not impersonate an SDK component`,
    );
    assert.doesNotMatch(
      source,
      /dangerouslySetInnerHTML|\.html\?raw|(?:from|import)\s+["'][^"']*\/runtime\//,
      `${path} embeds an offline page`,
    );
    assert.doesNotMatch(
      source,
      /<(?:button|input|select|textarea|a|details|table|h[1-6]|p)(?=[\s>])/,
      `${path} should use the matching public Yogurt component`,
    );
  }
  assert.match(checkProject(consumer, kit), /1 declared surfaces/);
});

test("the React installer and project check use the public entries", (t) => {
  const consumer = scratch(t);
  const config = { surfaces: { desktop: { target: "web", root: "src" } } };
  writeFileSync(join(consumer, "yogurt.config.json"), JSON.stringify(config));
  const cli = join(kit, "bin/yogurt.mjs");
  execFileSync(process.execPath, [cli, "add", "input-otp", "--dir", consumer]);
  assert.match(checkProject(consumer, kit), /1 declared surfaces/);
  config.surfaces.desktop.target = "native";
  writeFileSync(join(consumer, "yogurt.config.json"), JSON.stringify(config));
  assert.throws(() => checkProject(consumer, kit), /Invalid surface desktop/);
});

test("yogurt check catches consumer token fallbacks, font floor, off-scale radii, anywhere wrap and raw controls", (t) => {
  const consumer = scratch(t);
  const srcDir = join(consumer, "src");
  mkdirSync(srcDir, { recursive: true });
  writeFileSync(
    join(consumer, "yogurt.config.json"),
    JSON.stringify({
      surfaces: { app: { target: "web", root: "src" } },
    }),
  );
  writeFileSync(
    join(srcDir, "App.tsx"),
    `${[
      'import { Button } from "@openboa/yogurt/button";',
      'import mark from "@openboa/yogurt/art/logo/upright-9.svg";',
      "// Avoid raw <button> elements in consumer screens",
      "export const App = () => <Button data-mark={mark}>Save</Button>;",
    ].join("\n")}\n`,
  );
  writeFileSync(
    join(srcDir, "app.css"),
    ".panel { color: var(--yg-text); border-radius: 4px; font-size: 14px; overflow-wrap: break-word; }\n",
  );
  assert.match(checkProject(consumer, kit), /1 declared surfaces/);

  writeFileSync(
    join(srcDir, "bad.css"),
    [
      ".a { background: var(--yg-canvas, #ffffff); }",
      ".b { font-size: 10px; }",
      ".c { border-radius: 7px }",
      ".d { overflow-wrap: anywhere; }",
    ].join("\n"),
  );
  assert.throws(
    () => checkProject(consumer, kit),
    (err) => {
      assert.match(err.message, /token-fallback/);
      assert.match(err.message, /font-floor/);
      assert.match(err.message, /radius-scale/);
      assert.match(err.message, /cjk-wrap/);
      return true;
    },
  );
  rmSync(join(srcDir, "bad.css"));

  writeFileSync(
    join(srcDir, "InlineFont.tsx"),
    'import { Text } from "@openboa/yogurt";\nexport const Tiny = () => <Text style={{ fontSize: 9.5 }}>x</Text>;\n',
  );
  assert.throws(() => checkProject(consumer, kit), /font-floor/);
  rmSync(join(srcDir, "InlineFont.tsx"));

  writeFileSync(
    join(srcDir, "Raw.tsx"),
    'import { Button } from "@openboa/yogurt";\nexport const Raw = () => <button>Bypass</button>;\n',
  );
  assert.throws(() => checkProject(consumer, kit), /raw-control/);
  writeFileSync(
    join(srcDir, "Raw.tsx"),
    `${[
      'import { Button } from "@openboa/yogurt";',
      "/* yogurt-allow-raw: intentional bespoke HUD control */",
      "export const Allowed = () => <button>Allowed</button>;",
      "export const Sneaky = () => <button>Unannotated</button>;",
    ].join("\n")}\n`,
  );
  assert.throws(
    () => checkProject(consumer, kit),
    /Raw\.tsx:4 · raw-control/,
    "Line-scoped yogurt-allow-raw must not exempt unannotated raw controls elsewhere in the file",
  );
  writeFileSync(
    join(srcDir, "Raw.tsx"),
    `${[
      'import { Button } from "@openboa/yogurt";',
      "/* yogurt-allow-raw: intentional bespoke HUD control */",
      "export const Allowed = () => <button>Allowed</button>;",
    ].join("\n")}\n`,
  );
  assert.match(checkProject(consumer, kit), /1 declared surfaces/);
  writeFileSync(
    join(srcDir, "Raw.tsx"),
    '// yogurt-allow-raw-file\nimport { Button } from "@openboa/yogurt";\nexport const Raw = () => <button>Allowed</button>;\n',
  );
  assert.match(checkProject(consumer, kit), /1 declared surfaces/);
});

test("dead CSS guard rejects purged legacy selectors, keyframes, and custom properties", () => {
  for (const file of readdirSync(join(kit, "design/styles")).filter(
    (f) => f.endsWith(".css") && (f.startsWith("ui") || f === "core.css" || f === "agent-kit.css"),
  )) {
    assert.doesNotThrow(() => assertNoPurgedCss(file, read(join(kit, "design/styles", file))));
  }
  for (const sample of [
    ".yg-quantity { display: flex; }",
    ".yg-quantity-label { display: grid; }",
    "@keyframes yg-quantity-enter { from { opacity: 0; } }",
    ".yg-button { padding: var(--yg-quantity-card-inset); }",
    ".yg-carousel-track { display: flex; }",
    ".yg-count { font-size: 12px; }",
    ".yg-thinking { display: flex; }",
    ".yg-agent-glyph { display: grid; }",
    ".yg-toast-stack { display: grid; }",
    ".yg-spring-caret { width: 2px; }",
    ".yg-eye { transform: none; }",
  ]) {
    assert.throws(
      () => assertNoPurgedCss("ui-catalog-parts.css", sample),
      /contains dead CSS from purged legacy components/,
      `Expected purged CSS guard to reject: ${sample}`,
    );
  }
});

test("spring integrators reject invalid parameters without diverging", async () => {
  const { advanceSprings, spring } = await import(
    "../packages/web/src/foundation/spring-motion.ts"
  );
  const bad = [
    { ...spring(0, 0, 10), target: 10 },
    { ...spring(0, 100, -5), target: 10 },
    { ...spring(Number.NaN, 100, 10), target: 5 },
  ];
  assert.equal(advanceSprings(bad, 0.016), false);
  assert.equal(bad[0].position, 10);
  assert.equal(bad[1].position, 10);
  assert.equal(bad[2].position, 5);
});

test("living culture eyelid springs remain numerically stable and finite under throttled 20fps frames", async () => {
  const { stepDampedSpring } = await import("../packages/web/src/foundation/spring-motion.ts");
  const lid = { x: 0, v: 0 };
  for (let frame = 0; frame < 200; frame += 1) {
    stepDampedSpring(lid, 1, 500, 29, 0.05);
    assert.ok(Number.isFinite(lid.x) && Number.isFinite(lid.v), `Diverged at frame ${frame}`);
    assert.ok(Math.abs(lid.x) < 1.5, `Overshot bounds at frame ${frame}: ${lid.x}`);
  }
  assert.ok(Math.abs(lid.x - 1) < 1e-3, `Expected convergence to 1, got ${lid.x}`);

  const corrupted = { x: Number.NaN, v: Number.POSITIVE_INFINITY };
  stepDampedSpring(corrupted, 0.8, 500, 29, 0.016);
  assert.deepEqual(corrupted, { x: 0.8, v: 0 });
});

test("shared roving navigation helper and catalog deprecation metadata obey invariants", async () => {
  const { resolveRovingIndex } = await import("../packages/web/src/foundation/roving.ts");
  assert.equal(resolveRovingIndex("ArrowDown", 2, 3, { orientation: "vertical" }), 0);
  assert.equal(resolveRovingIndex("ArrowUp", 0, 3, { orientation: "vertical" }), 2);
  assert.equal(resolveRovingIndex("ArrowRight", 0, 3, { orientation: "vertical" }), undefined);
  assert.equal(resolveRovingIndex("ArrowRight", 0, 3, { orientation: "horizontal" }), 1);
  assert.equal(resolveRovingIndex("ArrowRight", 0, 3, { orientation: "horizontal", rtl: true }), 2);
  assert.equal(
    resolveRovingIndex("ArrowLeft", 0, 3, { orientation: "horizontal", loop: false }),
    0,
  );
  assert.equal(resolveRovingIndex("Home", 2, 3), 0);
  assert.equal(resolveRovingIndex("End", 0, 3), 2);
  assert.equal(resolveRovingIndex("ArrowDown", 0, 0), undefined);

  const components = json("catalog/components.json");
  const deprecated = components.filter((entry) => entry.status === "deprecated");
  assert.deepEqual(deprecated.map((entry) => entry.id).sort(), [
    "composer",
    "message",
    "streaming-reply",
    "transcript",
  ]);
  for (const entry of deprecated) {
    assert.ok(Array.isArray(entry.replacedBy) && entry.replacedBy.length > 0, entry.id);
  }
});

test("shared browser harness enforces channel defaults, contrast math, and site-server traversal bounds", async () => {
  const { default: harness } = await import("./lib/browser-harness.cjs");
  const prevChannel = process.env.YOGURT_BROWSER_CHANNEL;
  const prevGuideUrl = process.env.YOGURT_GUIDE_URL;
  try {
    delete process.env.YOGURT_BROWSER_CHANNEL;
    assert.equal(harness.resolveBrowserChannel(), "chrome");
    process.env.YOGURT_BROWSER_CHANNEL = "";
    assert.equal(harness.resolveBrowserChannel(), undefined);
    process.env.YOGURT_BROWSER_CHANNEL = "chromium";
    assert.equal(harness.resolveBrowserChannel(), "chromium");

    assert.ok(harness.contrastRatio("rgb(255, 255, 255)", "rgb(0, 0, 0)") > 20.9);
    assert.equal(harness.contrastRatio("rgb(120, 120, 120)", "rgb(120, 120, 120)"), 1);
    assert.throws(() => harness.contrastRatio("rgba(0, 0, 0, 0)", "rgb(255, 255, 255)"));

    const emptyRoot = mkdtempSync(join(tmpdir(), "yogurt-empty-site-"));
    try {
      await assert.rejects(() => harness.startSiteServer({ siteDir: emptyRoot }), /guide:build/);
    } finally {
      rmSync(emptyRoot, { recursive: true, force: true });
    }

    delete process.env.YOGURT_GUIDE_URL;
    const siteRoot = mkdtempSync(join(tmpdir(), "yogurt-site-root-"));
    try {
      writeFileSync(join(siteRoot, "index.html"), "<!doctype html><h1>ok</h1>");
      const hosted = await harness.startSiteServer({ siteDir: siteRoot });
      const { default: http } = await import("node:http");
      const { port } = new URL(hosted.origin);
      const rawStatus = (rawPath) =>
        new Promise((resolve, reject) => {
          const req = http.get({ host: "127.0.0.1", port, path: rawPath }, (res) => {
            res.resume();
            resolve(res.statusCode);
          });
          req.on("error", reject);
        });
      try {
        assert.equal(await rawStatus("/"), 200);
        assert.equal(await rawStatus("/%2e%2e/package.json"), 403);
        assert.equal(await rawStatus("/%E0%A4%A"), 400);
      } finally {
        await hosted.close();
      }
    } finally {
      rmSync(siteRoot, { recursive: true, force: true });
    }
  } finally {
    if (prevChannel === undefined) delete process.env.YOGURT_BROWSER_CHANNEL;
    else process.env.YOGURT_BROWSER_CHANNEL = prevChannel;
    if (prevGuideUrl === undefined) delete process.env.YOGURT_GUIDE_URL;
    else process.env.YOGURT_GUIDE_URL = prevGuideUrl;
  }
});
