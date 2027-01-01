import assert from "node:assert/strict";
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { exportGeneralEmoji } from "../scripts/brand/build-general-emoji.mjs";
import { dimension } from "../scripts/tokens/dimension.mjs";
import { generateTokens } from "../scripts/tokens/generate.mjs";
import { json, kit, read, scratch } from "./lib/design-fixtures.mjs";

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
  assert.equal(dtcg.color.neutral["0"].$value.hex, "#f6f7f9");
  assert.equal(dtcg.color.neutral["100"].$value.hex, "#e9ecf0");
  assert.equal(dtcg.color.neutral["850"].$value.hex, "#181a1e");
  assert(
    read(join(root, "design/assets/logo/openboa-mark-organic.svg")).includes("#E27D31"),
    "Organic mark SVG must stay SSOT-synced with orange.500",
  );
  assert(!Object.hasOwn(dtcg, "materials"));
  assert.deepEqual(dtcg.semantic.canvas.$extensions["ai.openboa.modes"], {
    light: "{color.canvas.0}",
    dark: "{color.canvas.950}",
  });
  assert.equal(dtcg.color.canvas["0"].$value.hex, "#fcfcfd");
  assert.equal(dtcg.color.canvas["950"].$value.hex, "#121316");
  assert.doesNotMatch(read(join(root, "design/styles/ui-tokens.css")), /data-material/);
  assert.doesNotMatch(read(join(root, "design/styles/tokens.css")), /--boa-color-(paper|mist)-/);
  assert.equal(typeof dtcg.semantic["state-hover"].$value.alpha, "number");
  const native = JSON.parse(read(join(root, "design/tokens/native/macos-surfaces.json")));
  assert.equal(native.schemaVersion, 2);
  assert(!Object.hasOwn(native, "materials"));
  assert.equal(native.roles.canvas.light.hex, "#FCFCFD");
  assert.equal(native.roles.canvas.dark.hex, "#121316");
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
