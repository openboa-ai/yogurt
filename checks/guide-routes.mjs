import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { canonicalGuideUrl, matchGuidePath } from "../apps/guide/guide-routes.mjs";
import {
  componentAliases,
  componentPreviews,
  motionDestinations,
} from "../apps/guide/src/components/component-previews.ts";
import { clientModules, emojiIndex } from "../apps/guide/tooling/browser-build.mjs";

const ids = (name) =>
  new Set(
    JSON.parse(readFileSync(new URL(`../catalog/${name}.json`, import.meta.url), "utf8")).map(
      (entry) => entry.id,
    ),
  );
const components = ids("components");
const canonical = (path) => canonicalGuideUrl(new URL(path, "https://guide.invalid"));

test("every preview has exactly one public component owner", () => {
  const seen = new Set();
  for (const [owner, previews] of Object.entries(componentPreviews)) {
    assert.ok(components.has(owner), owner);
    for (const preview of previews) {
      assert.ok(!seen.has(preview), preview);
      seen.add(preview);
      assert.equal(motionDestinations.get(preview), owner);
    }
  }
  for (const [alias, owner] of componentAliases) {
    assert.ok(!components.has(alias), alias);
    assert.ok(components.has(owner), owner);
  }
});

test("production rewrites serve the same task pages as the development guide", () => {
  const { rewrites } = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
  const pages = rewrites.filter((rule) => rule.source.startsWith("/examples/"));
  const ids = matchGuidePath("/examples").detail;
  assert.deepEqual(
    pages.map((rule) => rule.source).sort(),
    ids.map((id) => `/examples/${id}`).sort(),
  );
  for (const rule of pages) assert.equal(rule.destination, "/index.html");
});

test("catalog and task routes round-trip without intercepting unsupported paths", () => {
  for (const id of components)
    assert.equal(canonical(`/components.html#${id}`), `/components/${id}`);
  for (const id of ids("blocks")) assert.equal(canonical(`/templates/${id}`), `/patterns/${id}`);
  for (const id of ["sourdough", "records", "request", "decision"]) {
    const path = `/examples/${id}`;
    assert.equal(matchGuidePath(path)?.id, "examples");
    assert.equal(canonical(`${path}?test=1#focus`), `${path}?test=1#focus`);
  }
  for (const path of [
    "/examples/unknown",
    "/patterns/a/b",
    "/components/a/b",
    "/assets/missing.svg",
  ])
    assert.equal(canonical(path), null);
});

test("browser builds remove only client directives from supported client modules", () => {
  const { transform } = clientModules();
  const body = 'export const text = "use client";';
  const code = `"use client";\n${body}`;
  for (const id of ["/packages/web/dist/index.js", "/node_modules/@ui-sdk/react/dist/index.js"]) {
    assert.equal(transform(code, id).code.trim(), body);
    assert.equal(transform(code, id, { ssr: true }), undefined);
    assert.equal(transform(body, id), undefined);
    assert.equal(transform('"use server";', id), undefined);
  }
  assert.equal(transform(code, "/node_modules/other/index.js"), undefined);
});

test("the browser emoji index reproduces every downloadable record in order", async () => {
  const plugin = emojiIndex();
  const importer = fileURLToPath(new URL("../apps/guide/src/guides/emoji.tsx", import.meta.url));
  const source = "../../../../design/assets/emoji/catalog.json";
  const key = plugin.resolveId(source, importer);
  assert.ok(key);
  assert.equal(plugin.resolveId(source, "/other/guide/src/guides/emoji.tsx"), undefined);
  const path = fileURLToPath(new URL("../design/assets/emoji/catalog.json", import.meta.url));
  const catalog = readFileSync(path);
  const module = plugin.load.call({ addWatchFile: (file) => assert.equal(file, path) }, key);
  assert.ok(Buffer.byteLength(module) < catalog.length / 2);
  const index = await import(
    `data:text/javascript;base64,${Buffer.from(module).toString("base64")}`
  );
  assert.deepEqual(index.default, JSON.parse(catalog.toString()));
});
