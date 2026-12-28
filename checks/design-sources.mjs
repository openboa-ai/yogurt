import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { checkProject } from "../bin/check-project.mjs";
import { exportGeneralEmoji } from "../scripts/brand/build-general-emoji.mjs";
import { assertNoPurgedCss } from "../scripts/sdk/dead-css-guard.mjs";
import { dimension } from "../scripts/tokens/dimension.mjs";
import { generateTokens } from "../scripts/tokens/generate.mjs";

const kit = fileURLToPath(new URL("../", import.meta.url));
const read = (path) => readFileSync(path, "utf8");
const json = (path) => JSON.parse(read(join(kit, path)));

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
  const examples = json("examples/project-use/scenarios.json");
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

function scratch(t) {
  const dir = mkdtempSync(join(tmpdir(), "yogurt-source-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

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

test("a token edit reaches the React stylesheet and checking never overwrites a stale output", async (t) => {
  generateTokens({ check: true });
  const root = scratch(t);
  const sources = json("catalog/brand.json").sources;
  for (const path of [
    "catalog/brand.json",
    sources.primitives,
    sources.roles,
    "design/styles/tokens.css",
    "design/styles/ui-tokens.css",
    "packages/web/src/foundation/motion-cells.ts",
  ]) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    copyFileSync(join(kit, path), join(root, path));
  }
  const ui = json(sources.roles);
  const gap = dimension(json(sources.primitives), ui.geometry, "gap-peer") + 3;
  ui.geometry["gap-peer"] = gap;
  ui.motionCell.control += 1;
  writeFileSync(join(root, sources.roles), JSON.stringify(ui));
  const css = join(root, "design/styles/ui-tokens.css");
  const before = read(css);
  assert.throws(() => generateTokens({ root, check: true }), /Stale output: .*ui-tokens\.css/);
  assert.equal(read(css), before);
  generateTokens({ root });
  assert(read(css).includes(`--yg-gap-peer: ${gap}px;`));
  assert.equal(read(css).match(/--yg-gap-peer:/g)?.length, 1);
  assert.doesNotMatch(read(css), /--yg-(?:gap-stack|gap-inline|gap-row|list-row-gap):/);
  const cell = ui.motionCell.control;
  assert(read(css).includes(`--yg-cell-control: ${cell}px;`));
  const { motion } = JSON.parse(read(join(root, "design/tokens/tokens.dtcg.json")));
  assert.deepEqual(motion.cell.control.$value, { value: cell, unit: "px" });
  const generated = await import(
    pathToFileURL(join(root, "packages/web/src/foundation/motion-cells.ts")).href
  );
  assert.equal(generated.motionCell.control, cell);
  assert.equal(generated.SWEEP_DURATION_MS, ui.motion.sweep);
  generateTokens({ root, check: true });
});

test("the hosted Vite guide composes Yogurt instead of embedding a separate UI", () => {
  const roots = ["apps/guide/vite", "apps/guide/examples"];
  const offlineOnly = /^(?:motion-extra-(?:cards|controls|gestures|utilities)|spring-field)\.tsx$/;
  const files = roots.flatMap((root) =>
    readdirSync(join(kit, root), { recursive: true })
      .filter((path) => typeof path === "string" && /\.tsx?$/.test(path) && !offlineOnly.test(path))
      .map((path) => join(root, path)),
  );
  files.push(
    "apps/guide/agent-family.tsx",
    "apps/guide/ui-catalog.tsx",
    "apps/guide/brand-tokens.tsx",
  );
  for (const path of files) {
    const source = read(join(kit, path));
    assert.doesNotMatch(
      source,
      /dangerouslySetInnerHTML|\.html\?raw|(?:from|import)\s+["'][^"']*\/runtime\//,
      `${path} embeds an offline page`,
    );
    assert.doesNotMatch(
      source,
      /<(?:button|input|select|textarea|a|details|h[1-6]|p)(?=[\s>])/,
      `${path} should use the matching public Yogurt component`,
    );
  }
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

test("multi-target token generation covers tailwind, dtcg and macOS native headers", (t) => {
  const root = scratch(t);
  const sources = json("catalog/brand.json").sources;
  for (const path of [
    "catalog/brand.json",
    sources.primitives,
    sources.roles,
    "design/styles/tokens.css",
    "design/styles/ui-tokens.css",
    "packages/web/src/foundation/motion-cells.ts",
    "design/styles/tailwind-theme.css",
    "design/tokens/tokens.dtcg.json",
    "design/tokens/native/macos-surfaces.json",
    "design/tokens/native/YogurtSurfaceTokens.h",
    "design/assets/logo/openboa-mark-organic.svg",
    "design/assets/logo/openboa-mark-geometric.svg",
    "design/assets/logo/openboa-wordmark.svg",
    "design/assets/logo/openboa-lockup.svg",
  ]) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    copyFileSync(join(kit, path), join(root, path));
  }
  generateTokens({ root, check: true });
  const headerPath = join(root, "design/tokens/native/YogurtSurfaceTokens.h");
  writeFileSync(headerPath, `${read(headerPath)}\n// drift\n`);
  assert.throws(
    () => generateTokens({ root, check: true }),
    /Stale output: .*YogurtSurfaceTokens\.h/,
  );
  generateTokens({ root });
  generateTokens({ root, check: true });
  const dtcgRaw = read(join(root, "design/tokens/tokens.dtcg.json"));
  assert(
    !dtcgRaw.includes("rgba("),
    "DTCG 2025.10 export must use structured color objects, never CSS rgba() strings",
  );
  const dtcg = JSON.parse(dtcgRaw);
  assert.equal(dtcg.color.orange["500"].$value.colorSpace, "srgb");
  assert.equal(dtcg.color.orange["500"].$value.hex, "#e27d31");
  assert.equal(dtcg.color.orange["700"].$value.hex, "#994a10");
  assert.equal(dtcg.color.red["500"].$value.hex, "#c24740");
  assert.equal(dtcg.color.neutral["0"].$value.hex, "#f7f7f5");
  assert.equal(dtcg.color.neutral["100"].$value.hex, "#ecece9");
  assert.equal(dtcg.color.neutral["850"].$value.hex, "#1a1a18");
  assert(
    read(join(root, "design/assets/logo/openboa-mark-organic.svg")).includes("#E27D31"),
    "Organic mark SVG must stay SSOT-synced with orange.500",
  );
  assert(!Object.hasOwn(dtcg, "materials"));
  assert.deepEqual(dtcg.semantic.canvas.$extensions["ai.openboa.modes"], {
    light: "{color.canvas.0}",
    dark: "{color.canvas.950}",
  });
  assert.equal(dtcg.color.canvas["0"].$value.hex, "#fcfcfc");
  assert.equal(dtcg.color.canvas["950"].$value.hex, "#121212");
  assert.doesNotMatch(read(join(root, "design/styles/ui-tokens.css")), /data-material/);
  assert.doesNotMatch(read(join(root, "design/styles/tokens.css")), /--boa-color-(paper|mist)-/);
  assert.equal(typeof dtcg.semantic["state-hover"].$value.alpha, "number");
  const native = JSON.parse(read(join(root, "design/tokens/native/macos-surfaces.json")));
  assert.equal(native.schemaVersion, 2);
  assert(!Object.hasOwn(native, "materials"));
  assert.equal(native.roles.canvas.light.hex, "#FCFCFC");
  assert.equal(native.roles.canvas.dark.hex, "#121212");
  const header = read(headerPath);
  for (const [role, colors] of Object.entries(native.roles)) {
    const name = role.replaceAll("-", "_").toUpperCase();
    for (const mode of ["light", "dark"]) {
      for (const channel of ["r", "g", "b"]) {
        const macro = `YOGURT_${name}_${mode.toUpperCase()}_${channel.toUpperCase()}`;
        assert(header.includes(`#define ${macro} ${colors[mode][channel].toFixed(6)}`), macro);
      }
    }
  }
  assert(read(join(root, "design/styles/tailwind-theme.css")).includes("@theme inline"));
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

test("general emoji catalog stays fresh from originals.svg with zero committed derived SVGs or PNGs", async (t) => {
  const verified = await exportGeneralEmoji({ root: kit, check: true });
  assert.equal(verified.total, 3831);
  assert.equal(verified.peachCount, 104);

  const outDir = scratch(t);
  await exportGeneralEmoji({ root: kit, outDir, writeCatalog: true, writeSvgs: true });
  const yellow = read(join(outDir, "svg", "1f60a.svg"));
  const peach = read(join(outDir, "variants", "peach", "svg", "1f60a.svg"));
  const peachHands = read(join(outDir, "variants", "peach", "svg", "1f917.svg"));
  const rocket = read(join(outDir, "svg", "1f680.svg"));
  const ampersandFlag = read(join(outDir, "svg", "1f1e6-1f1ec.svg"));
  const peachHex = json("design/tokens/brand.json").color.orange["200"];

  assert.match(yellow, /width="64" height="64"/);
  assert.match(yellow, /<title>smiling face with smiling eyes<\/title>/);
  assert.match(yellow, /data-fill="yellow\.250" fill="#FFDC63"/);
  assert.match(peach, new RegExp(`data-fill="orange\\.200" fill="${peachHex}"`));
  assert.ok(
    !peachHands.includes("#FFD0AB") && peachHands.includes(`fill="${peachHex}"`),
    "Peach hand-emoji must sync orange.200 hand fills with the peach face finish",
  );
  assert.match(rocket, /<title>rocket<\/title>/);
  assert.match(ampersandFlag, /&amp;/, "XML entities in emoji titles must be escaped");
  assert.equal(
    read(join(outDir, "catalog.json")),
    read(join(kit, "design/assets/emoji/catalog.json")),
  );

  // Stale SVGs in an existing output directory are pruned on re-export.
  const straySvg = join(outDir, "svg", "stale-emoji.svg");
  writeFileSync(straySvg, "<svg/>");
  await exportGeneralEmoji({ root: kit, outDir, writeCatalog: false, writeSvgs: true });
  assert.throws(() => read(straySvg), /ENOENT/);

  // Fail-closed negative checks in an isolated scratch repository copy.
  const sandbox = scratch(t);
  for (const rel of [
    "design/tokens/brand.json",
    "design/assets/emoji/catalog.json",
    "design/assets/emoji/source/originals.svg",
    "design/assets/emoji/source/sequences.tsv",
  ]) {
    mkdirSync(dirname(join(sandbox, rel)), { recursive: true });
    copyFileSync(join(kit, rel), join(sandbox, rel));
  }

  // Rejects nested outDir inside source directory BEFORE writing catalog.json.
  const nestedOut = join(sandbox, "design/assets/emoji/nested");
  await assert.rejects(
    () =>
      exportGeneralEmoji({
        root: sandbox,
        outDir: nestedOut,
        writeCatalog: true,
        writeSvgs: true,
      }),
    /Refusing to write derived SVGs inside source directory/,
  );
  assert.throws(() => read(join(nestedOut, "catalog.json")), /ENOENT/);

  // Rejects stale catalog.json without overwriting it.
  const sandboxCatalog = join(sandbox, "design/assets/emoji/catalog.json");
  writeFileSync(sandboxCatalog, '{"stale":true}\n');
  await assert.rejects(
    () => exportGeneralEmoji({ root: sandbox, check: true }),
    /Stale output: .*catalog\.json/,
  );
  assert.equal(read(sandboxCatalog), '{"stale":true}\n');

  // Rejects missing catalog.json with an actionable error.
  rmSync(sandboxCatalog);
  await assert.rejects(
    () => exportGeneralEmoji({ root: sandbox, check: true }),
    /Missing output: .*catalog\.json/,
  );
  await exportGeneralEmoji({ root: sandbox, writeCatalog: true, writeSvgs: false });
  await exportGeneralEmoji({ root: sandbox, check: true });

  // Rejects stray committed derived artifacts.
  mkdirSync(join(sandbox, "design/assets/emoji/png"), { recursive: true });
  await assert.rejects(
    () => exportGeneralEmoji({ root: sandbox, check: true }),
    /Derived emoji artifact .*png.* must not be committed/,
  );
  rmSync(join(sandbox, "design/assets/emoji/png"), { recursive: true, force: true });

  // Rejects unbound fill/stroke in originals.svg.
  const originalsPath = join(sandbox, "design/assets/emoji/source/originals.svg");
  writeFileSync(
    originalsPath,
    read(originalsPath).replace('data-fill="yellow.250" fill="#FFDC63"', 'fill="#FFDC63"'),
  );
  await assert.rejects(
    () => exportGeneralEmoji({ root: sandbox, check: true }),
    /Unbound fill in original symbol/,
  );
});
