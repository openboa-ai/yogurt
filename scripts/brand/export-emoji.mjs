import { readFile, writeFile } from "node:fs/promises";

const directory = new URL("../../design/assets/projects/", import.meta.url);
const source = JSON.parse(await readFile(new URL("emoji.json", directory), "utf8"));
const { color } = JSON.parse(await readFile(new URL(source.palette, directory), "utf8"));

const filter = new Set(process.argv.slice(2));
const targets = filter.size
  ? source.projects.filter((project) => filter.has(project.name))
  : source.projects;
if (filter.size && targets.length !== filter.size) {
  const known = new Set(targets.map((project) => project.name));
  throw new Error(
    `Unknown project mark: ${[...filter].filter((name) => !known.has(name)).join(", ")}`,
  );
}

const [, , vbWidth = "100", vbHeight = "100"] = String(source.viewBox ?? "0 0 100 100").split(
  /\s+/,
);

function resolveTokenColor(token) {
  if (token === "currentColor") return "currentColor";
  const [hue, step] = token.split(".");
  const resolved = color[hue]?.[step];
  if (!resolved) throw new Error(`Unknown palette token ${token}`);
  return resolved;
}

function renderLayer(layer, maskId) {
  const resolved = resolveTokenColor(layer.color);
  const maskAttr = maskId ? ` mask="url(#${maskId})"` : "";
  if (layer.strokeWidth) {
    const cap = layer.strokeLinecap ? ` stroke-linecap="${layer.strokeLinecap}"` : "";
    return (
      `  <path id="${layer.name}" data-token="${layer.color}" ` +
      `fill="none" stroke="${resolved}" stroke-width="${layer.strokeWidth}"${cap}${maskAttr} ` +
      `d="${layer.path}"/>`
    );
  }
  return (
    `  <path id="${layer.name}" data-token="${layer.color}" ` +
    `fill="${resolved}"${maskAttr} d="${layer.path}"/>`
  );
}

for (const project of targets) {
  const maskId = project.cutouts?.length ? `${project.name}-cutouts` : null;
  const defs = [];
  if (project.notch?.cutout) {
    defs.push(
      `    <clipPath id="contour"><path clip-rule="evenodd" d="M0 0H${vbWidth}V${vbHeight}H0Z ${project.notch.cutout}"/></clipPath>`,
    );
  }
  if (maskId) {
    const cutoutPaths = project.cutouts.map((d) => `      <path d="${d}" fill="#000"/>`);
    defs.push(
      `    <mask id="${maskId}">`,
      `      <rect width="${vbWidth}" height="${vbHeight}" fill="#fff"/>`,
      ...cutoutPaths,
      "    </mask>",
    );
  }

  const lines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${source.viewBox}" fill="none" role="img" aria-labelledby="title description">`,
    `  <title id="title">${project.name}</title>`,
    `  <desc id="description">${project.description}</desc>`,
  ];

  if (project.adaptive) {
    const light = resolveTokenColor(project.adaptive.light);
    const dark = resolveTokenColor(project.adaptive.dark);
    lines.push(
      `  <style>:root{color:${light}}@media(prefers-color-scheme:dark){:root{color:${dark}}}</style>`,
    );
  }

  if (defs.length) {
    lines.push("  <defs>", ...defs, "  </defs>");
  }

  const layers = project.layers.map((layer) => renderLayer(layer, maskId));
  const clipAttr = project.notch?.cutout ? ' clip-path="url(#contour)"' : "";
  const offsetAttr = project.opticalOffsetY
    ? ` transform="translate(0 ${project.opticalOffsetY})"`
    : "";

  if (clipAttr || offsetAttr) {
    lines.push(`  <g${clipAttr}${offsetAttr}>`, ...layers, "  </g>");
  } else {
    lines.push(...layers);
  }

  lines.push("</svg>", "");
  await writeFile(new URL(`${project.name}.svg`, directory), lines.join("\n"));
}
