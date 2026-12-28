import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { generateTokens } from "../tokens/generate.mjs";
import { checkCatalog } from "./check-catalog.mjs";
import { checkMetrics } from "./check-metrics.mjs";
import { checkPalette } from "./check-palette.mjs";
import { checkStyles } from "./check-styles.mjs";
import { checkSurfaces } from "./check-surfaces.mjs";
import { colorMetrics } from "./color-metrics.mjs";

const root = new URL("../..", import.meta.url);
process.chdir(fileURLToPath(root));
for (const required of [
  "packages/web/dist/index.js",
  "packages/web/dist/agent-kit.js",
  "packages/web/dist/THIRD-PARTY-NOTICES.txt",
]) {
  assert.ok(
    existsSync(required),
    `Missing built SDK under packages/web/dist (${required}); run "npm run build" before "npm run check:ui".`,
  );
}
generateTokens({ check: true });
const json = (p) => JSON.parse(readFileSync(p, "utf8"));
const manifest = json("catalog/brand.json"),
  base = json(manifest.sources.primitives),
  ui = json(manifest.sources.roles),
  catalog = json(manifest.sources.components),
  terms = json(manifest.sources.words).terms;
const brandTokens = readFileSync("design/styles/tokens.css", "utf8");
const webTokens = readFileSync("design/styles/ui-tokens.css", "utf8");
for (const path of [
  ...Object.values(manifest.sources),
  ...["symbol", "geometric", "lockup", "wordmark"].map((k) => manifest.signature[k]),
])
  assert(existsSync(path), path);

const colors = colorMetrics(base.color);
checkMetrics({ base, ui, brandTokens, webTokens });
checkPalette(base, ui, colors);
const pairs = checkSurfaces(ui.roles, colors);
checkStyles();
const blocks = await checkCatalog({ catalog, terms, root, json });
console.log(
  catalog.length +
    " React components (" +
    catalog.filter((c) => c.tier === "core").length +
    " core, " +
    catalog.filter((c) => c.tier === "agent-kit").length +
    " agent-kit), " +
    blocks.length +
    " editable blocks, " +
    pairs +
    " appearance contrast checks and " +
    terms.length +
    " vocabulary entries passed.",
);
