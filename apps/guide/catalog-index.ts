import blocks from "../../catalog/blocks.json";
import catalog from "../../catalog/components.json";
import specimenLayout from "../../catalog/specimens/layout.json";
import { componentPreviews, previewExport } from "./component-previews";

export const entries = [
  ...catalog,
  ...blocks.map((block) => ({ ...block, family: "Blocks", module: "blocks" })),
];
export type CatalogEntry = (typeof entries)[number];
export type GuidanceInfo = (typeof catalog)[number]["guidance"];
export const byId = new Map(catalog.map((entry) => [entry.id, entry]));

function foldName(name: string) {
  return name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
}
function compactName(name: string) {
  return name.replace(/[\s_\p{Dash_Punctuation}]+/gu, "");
}

const searchIndex = entries.map((entry) => {
  const names = [entry.name, entry.id, ...(componentPreviews[entry.id] ?? [])].map(foldName);
  const guide = entry.guidance;
  const intent =
    typeof guide === "string" ? guide : [guide.useWhen, guide.check, ...guide.verify].join(" ");
  return {
    entry,
    aliases: names.map(compactName),
    text: foldName([entry.family, ...names, entry.description, intent].join(" ")),
  };
});

// Explicit names win. A task query may span the use case and its recovery check.
export function findEntries(
  search: string,
  available: readonly CatalogEntry[],
): readonly CatalogEntry[] {
  const term = foldName(search.trim());
  if (!term) return available;
  const compact = compactName(term);
  const words = term.split(/\s+/);
  const allowed = new Set(available);
  const ranked = [];
  for (const { entry, aliases, text } of searchIndex) {
    if (!allowed.has(entry)) continue;
    let rank = 3;
    if (aliases.includes(compact)) rank = 0;
    else if (compact && aliases.some((alias) => alias.startsWith(compact))) rank = 1;
    else if (compact && aliases.some((alias) => alias.includes(compact))) rank = 2;
    else if (!words.every((word) => text.includes(word))) continue;
    ranked.push({ entry, rank });
  }
  return ranked.sort((a, b) => a.rank - b.rank).map(({ entry }) => entry);
}

export function installSnippet(entry: CatalogEntry, preview?: string): string {
  if (!("tier" in entry)) return `yogurt add ${entry.id} --target web`;
  const symbol = (preview && previewExport(entry.id, preview)) || entry.name;
  const style = entry.tier === "agent-kit" ? "styles" : "core";
  return `import "@openboa/yogurt/${style}.css";\nimport { ${symbol} } from "@openboa/yogurt/${entry.id}";`;
}

const intrinsicPreviews = new Set(specimenLayout.intrinsic);
const widePreviews = new Set(specimenLayout.wide);
const wideFamilies = new Set(specimenLayout.wideFamilies);
export function previewLayout(entry: { id: string; family: string }) {
  if (intrinsicPreviews.has(entry.id)) return "intrinsic";
  if (wideFamilies.has(entry.family) || widePreviews.has(entry.id)) return "wide";
  return "field";
}
export const previewName = (id: string) =>
  (id[0]?.toUpperCase() ?? "") + id.slice(1).replaceAll("-", " ");

export const variants = new Set([
  "button",
  "card",
  "icon-button",
  "stack",
  "inline",
  "grid",
  "text-field",
  "textarea",
  "search-field",
  "select",
  "checkbox",
  "slider",
  "switch",
  "list",
  "list-row",
  "action-menu",
  "dialog",
  "empty-result",
  "badge",
  "status",
  "notice",
  "skeleton",
  "agent-avatar",
  "field",
]);
