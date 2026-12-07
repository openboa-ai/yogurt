import { readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { resolve, relative, sep, extname } from "node:path";

// A consumer opts in by declaring its presentation roots. Its data, images,
// server code and build output are outside the design-source check.
export function checkProject(directory, kit) {
  const root = realpathSync(directory),
    config = JSON.parse(
      readFileSync(resolve(root, "yogurt.config.json"), "utf8"),
    );
  const { version, exports: packageExports } = JSON.parse(
    readFileSync(resolve(kit, "package.json")),
  );
  const palette = JSON.parse(
    readFileSync(resolve(kit, "design/tokens/brand.json")),
  ).color;
  const catalog = JSON.parse(
    readFileSync(resolve(kit, "catalog/components.json")),
  );
  const motion = JSON.parse(readFileSync(resolve(kit, "catalog/motion-components.json"))).components;
  const entries = new Set([...catalog, ...motion].map(e => e.id));
  const wildcardPrefixes = [];
  for (const subpath of Object.keys(packageExports)) {
    if (subpath.startsWith("./")) {
      if (subpath.includes("*")) {
        const prefix = subpath.slice(2).split("*")[0];
        if (prefix) wildcardPrefixes.push(prefix);
      } else {
        entries.add(subpath.slice(2));
      }
    }
  }
  const problems = [];
  let files = 0;
  if (config.version && config.version !== version)
    problems.push(
      "yogurt.config.json · pin · expected " +
        config.version +
        ", installed " +
        version,
    );
  const surfaces = Object.entries(config.surfaces ?? {});
  if (!surfaces.length)
    throw Error("Declare at least one surface in yogurt.config.json.");
  const skip = new Set([
    "node_modules",
    "dist",
    "build",
    ".git",
    ".next",
    "out",
    "assets",
  ]);
  const ALLOWED_RADII = new Set([
    "0",
    "0px",
    "4px",
    "6px",
    "8px",
    "12px",
    "16px",
    "20px",
    "999px",
    "50%",
    "100%",
    "inherit",
  ]);
  for (const [name, surface] of surfaces) {
    if (
      !surface ||
      surface.target !== "web" ||
      typeof surface.root !== "string"
    )
      throw Error("Invalid surface " + name);
    const start = realpathSync(resolve(root, surface.root));
    const local = relative(root, start);
    if (
      local === ".." ||
      local.startsWith(".." + sep) ||
      !statSync(start).isDirectory()
    )
      throw Error("Invalid surface root " + name);
    let seen = false;
    function visit(dir) {
      for (const file of readdirSync(dir, { withFileTypes: true })) {
        const path = resolve(dir, file.name),
          rel = relative(root, path);
        if (file.isDirectory()) {
          if (!skip.has(file.name)) visit(path);
          continue;
        }
        const ext = extname(file.name);
        if (
          !file.isFile() ||
          ![".css", ".tsx", ".jsx", ".js", ".ts"].includes(ext)
        )
          continue;
        const source = readFileSync(path, "utf8");
        files++;
        if (/["']@openboa\/yogurt(?:\/[^"']*)?["']/.test(source)) seen = true;
        const allowRawInFile =
          surface.allowRawHtml === true || source.includes("yogurt-allow-raw-file");
        const lines = source.split(/\r?\n/);
        lines.forEach((line, i) => {
          const report = (rule, detail) =>
            problems.push(rel + ":" + (i + 1) + " · " + rule + " · " + detail);
          if (
            /(?:from\s*|import\s*)["']@openai\/apps-sdk-ui\/components\//.test(
              line,
            )
          )
            report(
              "component-source",
              "Import the Yogurt component for this surface.",
            );
          if (
            /(?:\b(?:color|background(?:-color)?|border-color|fill|stroke)\s*[:=]\s*["']?#[\da-f]{3,8}\b)/i.test(
              line,
            )
          )
            report("palette", "Use the shared palette or a surface role.");
          if (
            /var\(\s*--(?:yg|boa)-[a-z0-9-]+\s*,\s*(?:#[\da-f]{3,8}|rgba?\(|hsla?\(|oklch\()/i.test(
              line,
            )
          )
            report(
              "token-fallback",
              "Do not mask Yogurt tokens with hardcoded color fallbacks.",
            );
          if (
            /\bfont-family\s*:/i.test(line) &&
            !/--boa-font-(?:family|mono)|--yg-font-|Rethink Sans|JetBrains Mono/.test(
              line,
            )
          )
            report("typeface", "Use Rethink Sans, JetBrains Mono or Yogurt font tokens.");
          if (ext === ".css") {
            if (/overflow-wrap:\s*anywhere/i.test(line))
              report(
                "cjk-wrap",
                "Use overflow-wrap: break-word with word-break: keep-all instead of anywhere.",
              );
            for (const m of line.matchAll(/font-size:\s*([0-9.]+)px/gi)) {
              const px = Number(m[1]);
              if (!Number.isInteger(px) || px < 11)
                report(
                  "font-floor",
                  `Sub-11px or fractional font-size (${m[0]}) violates Yogurt typography grid.`,
                );
            }
            for (const m of line.matchAll(/border-radius:\s*([^;}]+)(?:;|}|$)/gi)) {
              const val = m[1].trim();
              if (
                !val ||
                val.includes("var(") ||
                val.includes("calc(") ||
                val.includes("min(") ||
                val.includes("max(")
              )
                continue;
              for (const tok of val.split(/\s+/)) {
                if (tok === "/") continue;
                if (!ALLOWED_RADII.has(tok)) {
                  report(
                    "radius-scale",
                    `Off-scale border-radius (${val}); use Yogurt --yg-radius-* tokens.`,
                  );
                  break;
                }
              }
            }
          }
          if (ext === ".tsx" || ext === ".jsx") {
            const strippedLine = line
              .replace(/\/\*[\s\S]*?\*\//g, "")
              .replace(/\/\/.*$/, "");
            for (const m of strippedLine.matchAll(
              /\bfontSize\s*:\s*(?:["']([0-9.]+)px["']|([0-9.]+)(?=[,\s}]))/g,
            )) {
              const px = Number(m[1] ?? m[2]);
              if (!Number.isInteger(px) || px < 11)
                report(
                  "font-floor",
                  `Sub-11px or fractional inline fontSize (${m[0]}) violates Yogurt typography grid.`,
                );
            }
            const allowRawOnLine =
              allowRawInFile ||
              line.includes("yogurt-allow-raw") ||
              (i > 0 && lines[i - 1].includes("yogurt-allow-raw"));
            if (!allowRawOnLine && !/^\s*\*/.test(strippedLine)) {
              const rawMatch = strippedLine.match(
                /(?<!\/)<(button|input|select|textarea)(?=[\s>]|$)/,
              );
              if (rawMatch)
                report(
                  "raw-control",
                  `Use the Yogurt primitive instead of raw <${rawMatch[1]}>.`,
                );
            }
          }
          for (const m of line.matchAll(/--boa-color-([a-z-]+)-(\d+)\b/g))
            if (!palette[m[1]]?.[m[2]]) report("palette-reference", m[0]);
          for (const m of line.matchAll(
            /(?:\bfrom\s*|\bimport\s*(?:\(\s*)?|\brequire\s*\(\s*)["']@openboa\/yogurt\/([\w./-]+)["']/g,
          ))
            if (
              !entries.has(m[1]) &&
              !wildcardPrefixes.some((prefix) => m[1].startsWith(prefix))
            )
              report("component-entry", m[1]);
        });
      }
    }
    visit(start);
    if (!seen)
      problems.push(
        name +
          " · adapter · No Yogurt " +
          surface.target +
          " entry found in " +
          surface.root,
      );
  }
  if (problems.length) throw Error(problems.join("\n"));
  return (
    surfaces.length +
    " declared surfaces, " +
    files +
    " presentation files, Yogurt " +
    version +
    "."
  );
}
