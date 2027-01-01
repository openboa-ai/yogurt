import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";

const [kitArg, version] = process.argv.slice(2);
if (!kitArg || !version)
  throw Error("Usage: node checks/installed-guidance.mjs <installed-sdk> <version>");
const kit = resolve(kitArg);
const lookup = "scripts/describe-pattern.mjs";
const read = (path) => readFileSync(path, "utf8");
const dist = join(kit, "packages/web/dist");
for (const file of readdirSync(dist, { recursive: true })) {
  if (!file.endsWith(".js")) continue;
  const code = read(join(dist, file));
  assert.match(code, /^"use client";(?!\s*"use client";)/, file);
}
const patternIds = [
  "pattern.find-records",
  "pattern.inspect-record",
  "pattern.review-decision",
  "pattern.track-request",
];
const manifest = JSON.parse(read(join(kit, "package.json")));
assert.equal(manifest.version, version);

// Resolve from the catalog so a missing packed file cannot skip its own check.
const recipes = JSON.parse(read(join(kit, "catalog/blocks.json")));
assert.ok(recipes.length > 0);
const recipeExports = manifest.exports["./recipes/*"];
assert.equal(recipeExports.import, "./packages/web/dist/recipes/*/web.js");
assert.equal(recipeExports.types, "./packages/web/dist/recipes/*/web.d.ts");
for (const { id } of recipes) {
  for (const target of [recipeExports.import, recipeExports.types]) {
    const file = target.replace("*", id);
    assert.ok(read(join(kit, file)).trim(), file);
  }
}

function call(root, entry, ...args) {
  const result = spawnSync(process.execPath, [join(root, entry), ...args], { encoding: "utf8" });
  if (result.error) throw result.error;
  return result;
}

function assertLink(doc, href) {
  if (/^(?:[a-z]+:|\/\/)/i.test(href)) return;
  const [file, anchor] = href.split("#");
  const path = file ? resolve(dirname(doc), decodeURIComponent(file)) : doc;
  const local = relative(kit, path);
  assert(!isAbsolute(local) && !local.startsWith(`..${sep}`) && local !== "..", href);
  let dir = kit;
  for (const segment of local.split(sep)) {
    assert(readdirSync(dir).includes(segment), `${relative(kit, doc)} → ${href}`);
    dir = join(dir, segment);
  }
  if (!anchor) return;
  const content = read(path);
  const anchors = path.endsWith(".md")
    ? [...content.matchAll(/^#{1,6} (.+)$/gm)].map(([, heading]) =>
        heading
          .toLowerCase()
          .replace(/[^\w -]/g, "")
          .trim()
          .replace(/ /g, "-"),
      )
    : [...content.matchAll(/\bid=(?:"([^"]+)"|'([^']+)')/g)].map(([, a, b]) => a ?? b);
  assert(anchors.includes(decodeURIComponent(anchor)), `${relative(kit, doc)} → ${href}`);
}

const requiredGuides = [
  "README.md",
  "packages/web/README.md",
  "DESIGN.md",
  "PHILOSOPHY.md",
  "docs/design-system-rules.md",
  "docs/screen-composition.md",
  "docs/workspace-patterns.md",
  "docs/motion.md",
  "docs/using-yogurt.md",
  "docs/native-stack.md",
  "docs/component-composition.md",
  "docs/sidebar.md",
];
const publishedDocs = readdirSync(join(kit, "docs"), { recursive: true })
  .filter((file) => file.endsWith(".md"))
  .map((file) => join("docs", file));
for (const file of new Set([...requiredGuides, ...publishedDocs])) {
  const doc = join(kit, file);
  for (const [, href] of read(doc).matchAll(/\]\(([^)\s]+)\)/g)) assertLink(doc, href);
}

const listed = call(kit, lookup, "--list");
assert.equal(listed.status, 0, listed.stderr);
for (const id of patternIds) {
  assert(listed.stdout.includes(id), id);
  for (const target of ["web"]) {
    const result = call(kit, lookup, id, target);
    assert.equal(result.status, 0, result.stderr);
    const pattern = JSON.parse(result.stdout);
    assert.equal(pattern.id, id);
    assert(pattern.support[target].level);
    assert(pattern.components.length > 0);
    for (const item of pattern.components) {
      const entry = item.availability[target];
      assert.equal(entry.status, "installed", item.id);
      assertLink(join(kit, "DESIGN.md"), entry.path);
    }
  }
}

assert.equal(call(kit, lookup, "pattern.unknown").status, 2);
assert.equal(call(kit, lookup, patternIds[0], "unknown").status, 2);
const broken = mkdtempSync(join(tmpdir(), "yogurt-broken-kit-"));
try {
  cpSync(kit, broken, { recursive: true });
  const file = join(broken, "catalog/patterns.json");
  const original = read(file);
  renameSync(file, join(broken, "disabled.json"));
  const absent = call(broken, lookup, "--list");
  assert.equal(absent.status, 1);
  assert.match(absent.stderr, /missing catalog\/patterns\.json/);
  writeFileSync(file, "invalid JSON");
  const malformed = call(broken, lookup, "--list");
  assert.equal(malformed.status, 1);
  assert.match(malformed.stderr, /Cannot read catalog\/patterns\.json/);
  writeFileSync(file, JSON.stringify({ ...JSON.parse(original), formatVersion: 99 }));
  const incompatible = call(broken, lookup, "--list");
  assert.equal(incompatible.status, 1);
  assert.match(incompatible.stderr, /Unsupported pattern catalog format 99/);
} finally {
  rmSync(broken, { recursive: true });
}
console.log(`Yogurt ${version}: installed guides, React paths, and failed lookup cases passed.`);
