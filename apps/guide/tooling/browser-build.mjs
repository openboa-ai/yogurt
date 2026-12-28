import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Only the browser application has no server component boundary. Published SDK
// files and SSR builds must retain their original directives.
export function clientModules() {
  return {
    name: "yogurt-client-modules",
    apply: "build",
    enforce: "pre",
    transform(code, id, options) {
      if (
        options?.ssr ||
        !/\/(?:packages\/web\/dist|node_modules\/@ui-sdk\/react\/dist)\/.*\.js$/.test(id)
      )
        return;
      const directive = /^(?:"use client"|'use client');/;
      if (!directive.test(code)) return;
      return { code: code.replace(directive, ""), map: null };
    },
  };
}

// A complete tone series repeats the same five code and name suffixes.
// Only fold exact runs. New or mixed variants pass through unchanged.
const tones = ["light", "medium-light", "medium", "medium-dark", "dark"];
function foldTones(rows) {
  const result = [];
  for (let i = 0; i < rows.length; i++) {
    const [id, name, index] = rows[i];
    const prefix = name.split("light skin tone")[0];
    if (
      id.includes("1f3fb") &&
      tones.every((tone, offset) => {
        const row = rows[i + offset];
        return (
          row?.[0] === id.replace("1f3fb", (0x1f3fb + offset).toString(16)) &&
          row[1] === `${prefix}${tone} skin tone` &&
          row[2] === index
        );
      })
    ) {
      result.push([id, prefix, index, true]);
      i += tones.length - 1;
    } else result.push(rows[i]);
  }
  return result;
}

// Keep the downloadable catalog intact. The search UI only needs one copy
// of the shared metadata for each group, subgroup and variant combination.
export function emojiIndex() {
  const path = fileURLToPath(new URL("../../../design/assets/emoji/catalog.json", import.meta.url));
  const key = "\0yogurt:emoji-index";
  return {
    name: "yogurt-emoji-index",
    apply: "build",
    enforce: "pre",
    resolveId(source, importer) {
      if (
        importer &&
        source.endsWith("/emoji/catalog.json") &&
        resolve(dirname(importer), source) === path
      )
        return key;
    },
    load(id) {
      if (id !== key) return;
      this.addWatchFile(path);
      const { items, ...header } = JSON.parse(readFileSync(path, "utf8"));
      const attributes = new Map();
      const rows = items.map(({ id, name, ...other }) => {
        const value = JSON.stringify(other);
        if (!attributes.has(value)) attributes.set(value, attributes.size);
        return [id, name, attributes.get(value)];
      });
      return `const attributes=[${[...attributes.keys()].join(",")}];
        const tones=${JSON.stringify(tones)};
        const items=${JSON.stringify(foldTones(rows))}.flatMap(([id,name,index,series])=>
          series ? tones.map((tone, offset) => ({
            id: id.replace("1f3fb", (0x1f3fb + offset).toString(16)),
            name: name + tone + " skin tone",
            ...attributes[index]
          })) : {id,name,...attributes[index]});
        export default {...${JSON.stringify(header)},items};`;
    },
  };
}

// SDK modules have content-hashed filenames. Use their public exports to keep
// the controls needed by lightweight pages separate from workbench examples.
function sdkGroup(name, symbols, includeDependenciesRecursively = false) {
  return {
    debugName: name,
    test: /\/packages\/web\/dist\/shared\//,
    includeDependenciesRecursively,
    name(id, context) {
      return context.getModuleInfo(id)?.exports.some((symbol) => symbols.includes(symbol))
        ? name
        : null;
    },
  };
}

const sdk = /\/(?:packages\/web\/dist|node_modules\/@ui-sdk)\//;

// First match wins. Collect the common runtime first, then group the remaining
// modules by feature and how many independently loaded sections use them.
export const guideChunks = [
  { name: "react", test: /\/node_modules\/(react|react-dom|scheduler)\// },
  { name: "shared", test: sdk, minShareCount: 11 },
  sdkGroup("work", ["TaskList", "Composer", "SidebarLayout", "StreamingReply", "MarkdownView"]),
  sdkGroup("atelier", ["GuardbandTray", "CalibratedVernier", "FreeCultureTray", "HoldButton"]),
  sdkGroup("identity", ["LivingCultureAvatar", "AgentAvatar", "agentPresenceLabels"]),
  sdkGroup("forms", ["Select", "Field", "GridList", "Table"], true),
  { name: "controls", test: sdk, minShareCount: 7, includeDependenciesRecursively: false },
  { name: "workbench", test: sdk, minShareCount: 3, includeDependenciesRecursively: false },
];
