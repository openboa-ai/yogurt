import { lstatSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { extname, isAbsolute, relative, resolve, sep } from "node:path";

function assertWithinRoot(root, candidate, message) {
  const rel = relative(root, candidate);
  if (rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel)) {
    throw Error(message);
  }
}

function scanCommentEnd(source, start, line, addComment) {
  if (source[start + 1] === "/") {
    const end = source.indexOf("\n", start + 2);
    const sliceEnd = end < 0 ? source.length : end;
    addComment(line, source.slice(start + 2, sliceEnd));
    return { index: sliceEnd - 1, line };
  }
  const end = source.indexOf("*/", start + 2);
  if (end < 0) return null;
  const parts = source.slice(start + 2, end).split("\n");
  for (let offset = 0; offset < parts.length; offset++) {
    addComment(line + offset, parts[offset]);
  }
  return { index: end + 1, line: line + parts.length - 1 };
}

function scanRegexEnd(source, start) {
  let inClass = false;
  for (let i = start + 1; i < source.length; i++) {
    const ch = source[i];
    if (ch === "\n" || ch === "\r") return -1;
    if (ch === "\\") {
      i++;
      continue;
    }
    if (ch === "[") inClass = true;
    else if (ch === "]") inClass = false;
    else if (ch === "/" && !inClass) return i;
  }
  return -1;
}

const REGEX_PREV_KEYWORDS = new Set([
  "return",
  "case",
  "throw",
  "typeof",
  "void",
  "delete",
  "in",
  "of",
  "new",
  "else",
  "yield",
  "await",
]);

function canPrecedeRegex(source, slashIndex) {
  let j = slashIndex - 1;
  while (j >= 0 && /\s/.test(source[j])) j--;
  if (j < 0) return true;
  const ch = source[j];
  if ("(=,[{:;!?&|^~+-*%".includes(ch)) return true;
  if (/[A-Za-z0-9_$]/.test(ch)) {
    let start = j;
    while (start > 0 && /[A-Za-z0-9_$]/.test(source[start - 1])) start--;
    return REGEX_PREV_KEYWORDS.has(source.slice(start, j + 1));
  }
  return false;
}

function scanJsSource(source) {
  const commentsByLine = new Map();
  const addComment = (line, text) => {
    const list = commentsByLine.get(line) ?? [];
    list.push(text);
    commentsByLine.set(line, list);
  };
  let code = "";
  let line = 0;
  let state = "code";
  const templateDepths = [];
  let braceDepth = 0;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    const next = source[i + 1];
    if (ch === "\n") {
      if (state === "single" || state === "double") state = "code";
      code += "\n";
      line++;
      continue;
    }
    if (state !== "code") {
      code += ch;
      if (ch === "\\") {
        if (next === "\r" && source[i + 2] === "\n") {
          code += "\r\n";
          line++;
          i += 2;
        } else {
          if (next !== undefined) {
            code += next;
            if (next === "\n") line++;
          }
          i++;
        }
      } else if (
        (state === "single" && ch === "'") ||
        (state === "double" && ch === '"') ||
        (state === "template" && ch === "`")
      ) {
        state = "code";
      } else if (state === "template" && ch === "$" && next === "{") {
        code += next;
        templateDepths.push(braceDepth++);
        state = "code";
        i++;
      }
      continue;
    }
    if (
      (ch === "'" && !(i > 0 && /[A-Za-z0-9_$]/.test(source[i - 1]))) ||
      ch === '"' ||
      ch === "`"
    ) {
      code += ch;
      state = ch === "'" ? "single" : ch === '"' ? "double" : "template";
    } else if (ch === "{") {
      code += ch;
      braceDepth++;
    } else if (ch === "}") {
      code += ch;
      if (templateDepths.length > 0 && braceDepth - 1 === templateDepths.at(-1)) {
        templateDepths.pop();
        braceDepth--;
        state = "template";
      } else if (braceDepth > 0) {
        braceDepth--;
      }
    } else if (ch === "/" && (next === "/" || next === "*")) {
      const moved = scanCommentEnd(source, i, line, addComment);
      if (moved) {
        const newlineCount = moved.line - line;
        code += newlineCount > 0 ? "\n".repeat(newlineCount) : " ";
        i = moved.index;
        line = moved.line;
      } else {
        code += ch;
      }
    } else if (ch === "/" && canPrecedeRegex(source, i)) {
      const regexEnd = scanRegexEnd(source, i);
      if (regexEnd > i) {
        code += source.slice(i, regexEnd + 1);
        i = regexEnd;
      } else {
        code += ch;
      }
    } else {
      code += ch;
    }
  }
  return { commentsByLine, codeLines: code.split(/\r?\n/) };
}

// A consumer opts in by declaring its presentation roots. Its data, images,
// server code and build output are outside the design-source check.
export function checkProject(directory, kit) {
  const root = realpathSync(directory);
  const configFile = resolve(root, "yogurt.config.json");
  lstatSync(configFile);
  const configReal = realpathSync(configFile);
  assertWithinRoot(root, configReal, "yogurt.config.json escapes the project root.");
  const config = JSON.parse(readFileSync(configReal, "utf8"));
  const { version, exports: packageExports } = JSON.parse(
    readFileSync(resolve(kit, "package.json")),
  );
  const palette = JSON.parse(readFileSync(resolve(kit, "design/tokens/brand.json"))).color;
  const catalog = JSON.parse(readFileSync(resolve(kit, "catalog/components.json")));
  const entries = new Set(catalog.map((e) => e.id));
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
    problems.push(`yogurt.config.json · pin · expected ${config.version}, installed ${version}`);
  const surfaces = Object.entries(config.surfaces ?? {});
  if (!surfaces.length) throw Error("Declare at least one surface in yogurt.config.json.");
  const skip = new Set(["node_modules", "dist", "build", ".git", ".next", "out", "assets"]);
  const ALLOWED_RADII = new Set([
    "0",
    "0px",
    "2px",
    "3px",
    "4px",
    "6px",
    "8px",
    "999px",
    "50%",
    "100%",
    "inherit",
  ]);
  for (const [name, surface] of surfaces) {
    if (surface?.target !== "web" || typeof surface.root !== "string")
      throw Error(`Invalid surface ${name}`);
    const start = realpathSync(resolve(root, surface.root));
    const local = relative(root, start);
    if (
      local === ".." ||
      local.startsWith(`..${sep}`) ||
      isAbsolute(local) ||
      !statSync(start).isDirectory()
    )
      throw Error(`Invalid surface root ${name}`);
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
        if (!file.isFile() || ![".css", ".tsx", ".jsx", ".js", ".ts"].includes(ext)) continue;
        const source = readFileSync(path, "utf8");
        files++;
        if (/["']@openboa\/yogurt(?:\/[^"']*)?["']/.test(source)) seen = true;
        const scannedJs = ext === ".tsx" || ext === ".jsx" ? scanJsSource(source) : null;
        const commentsByLine = scannedJs?.commentsByLine ?? null;
        const codeLines = scannedJs?.codeLines ?? null;
        const hasCommentMatch = (lineIndex, pattern) =>
          (commentsByLine?.get(lineIndex) ?? []).some((text) => pattern.test(text));
        const allowRawInFile =
          surface.allowRawHtml === true ||
          (commentsByLine !== null &&
            Array.from(commentsByLine.values()).some((list) =>
              list.some((text) => /^\s*yogurt-allow-raw-file\b/.test(text)),
            ));
        const lines = source.split(/\r?\n/);
        lines.forEach((line, i) => {
          const report = (rule, detail) => problems.push(`${rel}:${i + 1} · ${rule} · ${detail}`);
          if (/(?:from\s*|import\s*)["']@openai\/apps-sdk-ui\/components\//.test(line))
            report("component-source", "Import the Yogurt component for this surface.");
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
            report("token-fallback", "Do not mask Yogurt tokens with hardcoded color fallbacks.");
          if (
            /\bfont-family\s*:/i.test(line) &&
            !/--boa-font-(?:family|mono)|--yg-font-|Rethink Sans|JetBrains Mono/.test(line)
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
            const strippedLine = codeLines?.[i] ?? "";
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
            const allowRawDirective = /^\s*yogurt-allow-raw(?::|\s|$)/;
            const allowRawOnLine =
              allowRawInFile ||
              hasCommentMatch(i, allowRawDirective) ||
              (i > 0 && hasCommentMatch(i - 1, allowRawDirective));
            if (!allowRawOnLine) {
              const rawMatch = strippedLine.match(
                /(?<!\/)<(button|input|select|textarea)(?=[\s>]|$)/,
              );
              if (rawMatch)
                report("raw-control", `Use the Yogurt primitive instead of raw <${rawMatch[1]}>.`);
            }
          }
          for (const m of line.matchAll(/--boa-color-([a-z-]+)-(\d+)\b/g))
            if (!Object.hasOwn(palette, m[1]) || !Object.hasOwn(palette[m[1]], m[2]))
              report("palette-reference", m[0]);
          for (const m of line.matchAll(
            /(?:\bfrom\s*|\bimport\s*(?:\(\s*)?|\brequire\s*\(\s*)["']@openboa\/yogurt\/([\w./-]+)["']/g,
          ))
            if (!entries.has(m[1]) && !wildcardPrefixes.some((prefix) => m[1].startsWith(prefix)))
              report("component-entry", m[1]);
        });
      }
    }
    visit(start);
    if (!seen)
      problems.push(
        `${name} · adapter · No Yogurt ${surface.target} entry found in ${surface.root}`,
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
