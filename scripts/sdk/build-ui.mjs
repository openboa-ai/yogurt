import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { generateTokens } from "../tokens/generate.mjs";

process.chdir(fileURLToPath(new URL("../..", import.meta.url)));
generateTokens();
await import("./words.mjs");
await import("../agents/agent-motion.mjs");
const read = (p) => readFileSync(p, "utf8");
const catalog = JSON.parse(read("catalog/components.json"));
const blocks = JSON.parse(read("catalog/blocks.json"));
const src = "packages/web/src";
const modulePaths = new Map();
for (const owner of ["foundation", "controls", "identity", "patterns"]) {
  for (const file of readdirSync(`${src}/${owner}`).filter((name) => name.endsWith(".tsx"))) {
    const id = basename(file, ".tsx");
    if (modulePaths.has(id)) throw Error(`Duplicate Web module ${id}`);
    modulePaths.set(id, `${owner}/${id}.js`);
  }
}
const modules = [...new Set(catalog.map((e) => e.module))].map((id) => {
  const path = modulePaths.get(id);
  if (!path) throw Error(`Missing Web module ${id}`);
  return path;
});
mkdirSync(`${src}/entries`, { recursive: true });
mkdirSync("registry", { recursive: true });
writeFileSync(
  `${src}/index.ts`,
  modules.map((m) => `export * from "./${m}";`).join("\n") +
    '\nexport { words } from "./foundation/words.js";\n' +
    'export { MINUS_SIGN, normalizeMinusSign, formatNumber, formatCurrencyParts, formatDelta, type FormattedCurrencyParts } from "./foundation/format.js";\n',
);
const art = {};
for (const [key, file] of Object.entries({
  openboa: "logo/openboa-mark-organic.svg",
  openboaGeometric: "logo/openboa-mark-geometric.svg",
  yogurt: "projects/yogurt.svg",
  meatball: "projects/meatball.svg",
  sourdough: "projects/sourdough.svg",
  coffee: "projects/coffee.svg",
}))
  art[key] =
    `data:image/svg+xml;base64,${Buffer.from(read(`design/assets/${file}`)).toString("base64")}`;
writeFileSync(
  `${src}/identity/art-data.ts`,
  "// Generated from the original OpenBoa masters.\nexport const marks: Record<" +
    Object.keys(art).map(JSON.stringify).join(" | ") +
    ", string> = " +
    JSON.stringify(art, null, 2) +
    ";\n",
);
for (const e of catalog) {
  const names = [e.name, ...(e.exports ?? [])].join(", ");
  writeFileSync(
    `${src}/entries/${e.id}.ts`,
    `export { ${names} } from "../${modulePaths.get(e.module)}";\n`,
  );
  const content = `"use client";\n\nexport { ${names} } from "@openboa/yogurt/${e.id}";\n`;
  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: e.id,
    type: "registry:ui",
    title: e.name,
    description: e.description,
    files: [{ path: `ui/${e.id}.tsx`, type: "registry:ui", content }],
  };
  writeFileSync(`registry/${e.id}.json`, `${JSON.stringify(item, null, 2)}\n`);
}
for (const block of blocks) {
  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: block.id,
    type: "registry:block",
    title: block.name,
    description: block.description,
    files: [
      {
        path: `blocks/${block.id}.tsx`,
        target: `@components/blocks/${block.id}.tsx`,
        type: "registry:component",
        content: read(`packages/recipes/${block.id}/web.tsx`),
      },
    ],
  };
  writeFileSync(`registry/${block.id}.json`, `${JSON.stringify(item, null, 2)}\n`);
}
const activeEntryIds = new Set(catalog.map((e) => e.id));
for (const file of readdirSync(`${src}/entries`)) {
  if (file.endsWith(".ts") && !activeEntryIds.has(basename(file, ".ts"))) {
    unlinkSync(`${src}/entries/${file}`);
  }
}
const activeRegistryIds = new Set([
  "registry",
  ...catalog.map((e) => e.id),
  ...blocks.map((b) => b.id),
]);
for (const file of readdirSync("registry")) {
  if (file.endsWith(".json") && !activeRegistryIds.has(basename(file, ".json"))) {
    unlinkSync(`registry/${file}`);
  }
}
writeFileSync(
  "registry/registry.json",
  `${JSON.stringify(
    {
      $schema: "https://ui.shadcn.com/schema/registry.json",
      name: "yogurt",
      homepage: "https://www.openboa.ai/",
      items: [...catalog, ...blocks].map((e) => JSON.parse(read(`registry/${e.id}.json`))),
    },
    null,
    2,
  )}\n`,
);
function compile(project) {
  return execFileSync(
    process.execPath,
    ["node_modules/typescript/bin/tsc", "-p", project, "--listEmittedFiles", "--pretty", "false"],
    { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] },
  );
}
const declarations = compile("tsconfig.json");
const entryPoints = Object.fromEntries([
  ["index", `${src}/index.ts`],
  ["agent", `${src}/agent.ts`],
  ["agent-kit", `${src}/agent-kit.ts`],
  ...catalog.map((e) => [`entries/${e.id}`, `${src}/entries/${e.id}.ts`]),
]);
const built = await build({
  entryPoints,
  outdir: "packages/web/dist",
  bundle: true,
  splitting: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  jsx: "automatic",
  treeShaking: true,
  minifySyntax: true,
  minifyWhitespace: true,
  external: [
    "react",
    "react/*",
    "react-dom",
    "react-dom/*",
    "@ui-sdk/core",
    "@ui-sdk/core/*",
    "@ui-sdk/react",
    "@ui-sdk/react/*",
  ],
  banner: { js: '"use client";' },
  legalComments: "none",
  chunkNames: "shared/[name]-[hash]",
  metafile: true,
  logLevel: "silent",
});
const outputs = new Set(Object.keys(built.metafile.outputs));
for (const file of readdirSync("packages/web/dist/shared")) {
  const path = `packages/web/dist/shared/${file}`;
  if (file.endsWith(".js") && !outputs.has(path)) unlinkSync(path);
}
for (const file of readdirSync("packages/web/dist/entries")) {
  const path = `packages/web/dist/entries/${file}`;
  if (file.endsWith(".js") && !outputs.has(path)) unlinkSync(path);
}
const notices = new Map();
for (const input of Object.keys(built.metafile.inputs)) {
  if (!input.includes("node_modules/")) continue;
  let dir = dirname(resolve(input));
  while (!existsSync(`${dir}/package.json`) && dir !== dirname(dir)) dir = dirname(dir);
  const pkg = JSON.parse(read(`${dir}/package.json`));
  if (!pkg.name) continue;
  for (const license of [
    "LICENSE",
    "LICENSE.md",
    "LICENSE.txt",
    "LICENSE.MIT",
    "License",
    "LICENSE.rst",
  ]) {
    if (existsSync(`${dir}/${license}`)) {
      notices.set(`${pkg.name} ${pkg.version}`, read(`${dir}/${license}`));
      break;
    }
  }
}
notices.set("Task list", read("design/notices/task-list.txt"));
const notice = [...notices]
  .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  .map(([name, body]) => `${name}\n${body}`)
  .join("\n\n");
writeFileSync("packages/web/dist/THIRD-PARTY-NOTICES.txt", `${notice.trimEnd()}\n`);
// Compile recipes against the same declarations available to an installed consumer.
const recipes = compile("tsconfig.recipes.json");
const emittedFiles = new Set(
  `${declarations}\n${recipes}`
    .split(/\r?\n/)
    .filter((line) => line.startsWith("TSFILE: "))
    .map((line) => resolve(line.slice("TSFILE: ".length))),
);
for (const file of readdirSync("packages/web/dist", { recursive: true })) {
  const path = resolve("packages/web/dist", file);
  if (
    (file.endsWith(".d.ts") || (file.startsWith("recipes/") && file.endsWith(".js"))) &&
    !emittedFiles.has(path)
  )
    unlinkSync(path);
}
console.log(`Built ${catalog.length} component entries and local registry items.`);
