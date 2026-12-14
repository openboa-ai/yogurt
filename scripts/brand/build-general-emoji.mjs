import { existsSync, readFileSync, realpathSync } from "node:fs";
import { mkdir, readdir, readFile, rename, rm, unlink, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const KIT_REL = join("design", "assets", "emoji");
const DERIVED_ENTRIES = ["svg", "png", "variants", "catalog-data.js"];
const SYMBOL_RE = /<symbol\b([^>]*)>([\s\S]*?)<\/symbol>/g;
const TAG_RE = /<([a-zA-Z][\w:-]*)(\s[^>]*?)?\/?>/g;
const ATTR_RE = /(?:^|\s)([a-zA-Z_:][\w:.-]*)=(?:"([^"]*)"|'([^']*)')/g;
const SEQUENCE_ID_RE = /^[0-9a-f]+(?:-[0-9a-f]+)*$/;
const WRITE_BATCH_SIZE = 64;

function escapeXmlText(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function escapeXmlAttr(value) {
  return escapeXmlText(value).replaceAll('"', "&quot;");
}

function parseAttributes(raw) {
  const attrs = new Map();
  if (!raw) return attrs;
  for (const match of raw.matchAll(ATTR_RE)) {
    attrs.set(match[1], match[2] ?? match[3] ?? "");
  }
  return attrs;
}

function resolveCanonicalPath(targetPath) {
  const resolved = resolve(targetPath);
  const missingSegments = [];
  let cursor = resolved;
  while (!existsSync(cursor)) {
    const parent = dirname(cursor);
    if (parent === cursor) break;
    missingSegments.unshift(cursor.slice(parent.length).replace(/^[/\\]+/, ""));
    cursor = parent;
  }
  const base = existsSync(cursor) ? realpathSync(cursor) : cursor;
  return missingSegments.length ? join(base, ...missingSegments) : base;
}

function isWithinOrEqual(parentDir, candidatePath) {
  const rel = relative(resolveCanonicalPath(parentDir), resolveCanonicalPath(candidatePath));
  return rel === "" || (!rel.startsWith("..") && !isAbsolute(rel));
}

function parseSequencesTsv(tsvText) {
  const rawLines = tsvText.replace(/\r\n/g, "\n").split("\n");
  const expected = ["id", "group", "subgroup", "name", "repertoire"];
  let headerSeen = false;
  const rows = [];
  const seen = new Set();

  for (let i = 0; i < rawLines.length; i += 1) {
    const line = rawLines[i];
    if (!line.trim()) continue;
    const cols = line.split("\t");
    if (!headerSeen) {
      headerSeen = true;
      if (cols.length !== expected.length || expected.some((col, index) => cols[index] !== col)) {
        throw new Error(`Unexpected sequences.tsv header at line ${i + 1}: ${line}`);
      }
      continue;
    }
    if (cols.length !== expected.length) {
      throw new Error(`Malformed sequences.tsv row at line ${i + 1}`);
    }
    const [id, group, subgroup, name, repertoire] = cols;
    if (!SEQUENCE_ID_RE.test(id)) {
      throw new Error(`Invalid sequence ID "${id}" at line ${i + 1}`);
    }
    if (seen.has(id)) {
      throw new Error(`Duplicate sequence ID "${id}" at line ${i + 1}`);
    }
    seen.add(id);
    rows.push({ id, group, subgroup, name, repertoire });
  }

  if (!headerSeen || rows.length === 0) {
    throw new Error("sequences.tsv must contain a header and at least one entry.");
  }
  return rows;
}

function parseOriginalSymbols(svgText) {
  const symbols = new Map();
  for (const match of svgText.matchAll(SYMBOL_RE)) {
    const attrs = parseAttributes(match[1]);
    const rawId = attrs.get("id") ?? "";
    const viewBox = attrs.get("viewBox") ?? "";
    const divider = rawId.indexOf("-");
    const prefix = divider > 0 ? rawId.slice(0, divider) : "";
    const key = divider > 0 ? rawId.slice(divider + 1) : "";
    if (!key || (prefix !== "e" && prefix !== "u")) {
      throw new Error(`Invalid original symbol ID "${rawId}"`);
    }
    if (!viewBox) {
      throw new Error(`Missing viewBox on original symbol "${rawId}"`);
    }
    if (symbols.has(key)) {
      throw new Error(`Duplicate original symbol for sequence "${key}"`);
    }
    symbols.set(key, { viewBox, body: match[2] });
  }
  return symbols;
}

function replaceFillAttr(fullTag, hex) {
  return fullTag.replace(/(?<=\s)fill=(?:"[^"]*"|'[^']*')/, `fill="${hex}"`);
}

function validateAndDerivePeach(key, body, peachHex) {
  let hasFaceBase = false;
  const peachBody = body.replace(TAG_RE, (fullTag, _tagName, rawAttrs = "") => {
    const attrs = parseAttributes(rawAttrs);
    for (const channel of ["fill", "stroke"]) {
      const value = attrs.get(channel);
      if (value && value !== "none" && !attrs.has(`data-${channel}`)) {
        throw new Error(`Unbound ${channel} in original symbol "${key}"`);
      }
    }
    if (attrs.get("data-face-base") === "true") {
      if (attrs.get("data-fill") !== "yellow.250") {
        throw new Error(`Expected approved yellow.250 face base in "${key}"`);
      }
      if (!attrs.has("fill")) {
        throw new Error(`Missing fill attribute on face base in "${key}"`);
      }
      hasFaceBase = true;
      return replaceFillAttr(
        fullTag.replace(
          /(?<=\s)data-fill=(?:"yellow\.250"|'yellow\.250')/,
          'data-fill="orange.200"',
        ),
        peachHex,
      );
    }
    if (attrs.get("data-fill") === "orange.200" && attrs.has("fill")) {
      return replaceFillAttr(fullTag, peachHex);
    }
    return fullTag;
  });
  return { hasPeach: hasFaceBase, peachBody };
}

function renderEmojiSvg(viewBox, name, body) {
  const parts = viewBox.trim().split(/\s+/);
  const width = parts[2] ?? "64";
  const height = parts[3] ?? "64";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${escapeXmlAttr(viewBox)}" ` +
    `width="${escapeXmlAttr(width)}" height="${escapeXmlAttr(height)}" ` +
    `role="img" aria-label="${escapeXmlAttr(name)}">` +
    `<title>${escapeXmlText(name)}</title>${body}</svg>\n`
  );
}

export function parseEmojiSource(root = DEFAULT_ROOT) {
  const brandPath = join(root, "design", "tokens", "brand.json");
  const brand = JSON.parse(readFileSync(brandPath, "utf8"));
  const peachHex = brand?.color?.orange?.["200"];
  if (typeof peachHex !== "string" || !/^#[0-9A-Fa-f]{6}$/.test(peachHex)) {
    throw new Error("design/tokens/brand.json is missing a valid color.orange.200 token.");
  }

  const sourceDir = join(root, KIT_REL, "source");
  const sequences = parseSequencesTsv(readFileSync(join(sourceDir, "sequences.tsv"), "utf8"));
  const symbols = parseOriginalSymbols(readFileSync(join(sourceDir, "originals.svg"), "utf8"));

  if (symbols.size !== sequences.length) {
    throw new Error(
      `Original sheet symbol count (${symbols.size}) does not match sequences.tsv (${sequences.length}).`,
    );
  }

  const drawings = new Map();
  const peachDrawings = new Map();
  const items = [];
  const groups = [];
  const seenGroups = new Set();

  for (const row of sequences) {
    const symbol = symbols.get(row.id);
    if (!symbol) {
      throw new Error(`Missing original symbol for sequence "${row.id}".`);
    }
    const { hasPeach, peachBody } = validateAndDerivePeach(row.id, symbol.body, peachHex);
    drawings.set(row.id, renderEmojiSvg(symbol.viewBox, row.name, symbol.body));
    const entry = { ...row, origin: "OpenBoa" };
    if (hasPeach) {
      peachDrawings.set(row.id, renderEmojiSvg(symbol.viewBox, row.name, peachBody));
      entry.variants = ["peach"];
    }
    if (!seenGroups.has(row.group)) {
      seenGroups.add(row.group);
      groups.push(row.group);
    }
    items.push(entry);
  }

  return {
    drawings,
    peachDrawings,
    catalog: {
      unicode: "17.0",
      preview: "18.0",
      groups,
      items,
    },
  };
}

async function writeIfChanged(filePath, content) {
  try {
    const current = await readFile(filePath, "utf8");
    if (current === content) return;
  } catch {
    // Target does not exist yet.
  }
  const tempPath = `${filePath}.${process.pid}.${Math.random().toString(16).slice(2)}.tmp`;
  try {
    await writeFile(tempPath, content, "utf8");
    await rename(tempPath, filePath);
  } catch (error) {
    await rm(tempPath, { force: true });
    throw error;
  }
}

async function writeSvgDirectory(directory, artworkMap) {
  await mkdir(directory, { recursive: true });
  const entries = [...artworkMap.entries()];
  for (let start = 0; start < entries.length; start += WRITE_BATCH_SIZE) {
    await Promise.all(
      entries
        .slice(start, start + WRITE_BATCH_SIZE)
        .map(([key, svg]) => writeIfChanged(join(directory, `${key}.svg`), svg)),
    );
  }
  for (const name of await readdir(directory)) {
    if (name.endsWith(".svg") && !artworkMap.has(name.slice(0, -4))) {
      await unlink(join(directory, name));
    }
  }
}

export async function exportGeneralEmoji({
  root = DEFAULT_ROOT,
  outDir,
  writeCatalog = false,
  writeSvgs = true,
  check = false,
} = {}) {
  const kitDir = join(root, KIT_REL);

  if (check && (writeCatalog || outDir)) {
    throw new Error("--check cannot be combined with --catalog or --out.");
  }

  if (!check && writeSvgs) {
    if (!outDir) {
      throw new Error("exportGeneralEmoji requires outDir when writeSvgs is true.");
    }
    if (isWithinOrEqual(kitDir, outDir)) {
      throw new Error(
        `Refusing to write derived SVGs inside source directory "${KIT_REL}"; pass a build output directory with --out.`,
      );
    }
  }

  const { drawings, peachDrawings, catalog } = parseEmojiSource(root);
  const catalogRaw = `${JSON.stringify(catalog)}\n`;

  if (check) {
    const catalogPath = join(kitDir, "catalog.json");
    if (!existsSync(catalogPath)) {
      throw new Error(
        `Missing output: ${catalogPath}. Run "node scripts/brand/build-general-emoji.mjs --catalog".`,
      );
    }
    const current = await readFile(catalogPath, "utf8");
    if (current !== catalogRaw) {
      throw new Error(
        `Stale output: ${catalogPath}. Run "node scripts/brand/build-general-emoji.mjs --catalog".`,
      );
    }
    for (const entry of DERIVED_ENTRIES) {
      const stalePath = join(kitDir, entry);
      if (existsSync(stalePath)) {
        throw new Error(
          `Derived emoji artifact "${KIT_REL}/${entry}" must not be committed; SVGs are generated at build time and PNGs are exported on demand.`,
        );
      }
    }
    return {
      total: drawings.size,
      peachCount: peachDrawings.size,
      catalogBytes: Buffer.byteLength(catalogRaw, "utf8"),
    };
  }

  if (writeCatalog) {
    const targetCatalogDir = outDir ? resolve(outDir) : kitDir;
    await mkdir(targetCatalogDir, { recursive: true });
    await writeIfChanged(join(targetCatalogDir, "catalog.json"), catalogRaw);
  }

  if (writeSvgs) {
    const resolvedOut = resolve(outDir);
    await writeSvgDirectory(join(resolvedOut, "svg"), drawings);
    await writeSvgDirectory(join(resolvedOut, "variants", "peach", "svg"), peachDrawings);
  }

  return {
    total: drawings.size,
    peachCount: peachDrawings.size,
    catalogBytes: Buffer.byteLength(catalogRaw, "utf8"),
  };
}

function parseCliArgs(argv) {
  let check = false;
  let catalog = false;
  let outDir;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--check") {
      check = true;
    } else if (arg === "--catalog") {
      catalog = true;
    } else if (arg === "--out") {
      const next = argv[i + 1];
      if (!next || next.startsWith("-")) {
        throw new Error("--out requires a directory path.");
      }
      outDir = next;
      i += 1;
    } else {
      throw new Error(`Unknown option "${arg}". Expected --check, --catalog, or --out <dir>.`);
    }
  }
  if (!check && !catalog && !outDir) {
    throw new Error("Specify --check, --catalog, or --out <dir>.");
  }
  if (check && (catalog || outDir)) {
    throw new Error("--check cannot be combined with --catalog or --out.");
  }
  return { check, catalog, outDir };
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : "";
if (invokedPath === fileURLToPath(import.meta.url)) {
  const { check, catalog, outDir } = parseCliArgs(process.argv.slice(2));
  const result = await exportGeneralEmoji({
    check,
    writeCatalog: catalog,
    writeSvgs: Boolean(outDir),
    outDir,
  });
  console.log(
    `${result.total} original SVGs and ${result.peachCount} soft-peach expressions${check ? " verified" : ""}.`,
  );
}
