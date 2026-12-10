import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STANDARDS_DOC = "docs/engineering/standards.md";

const ROOT_DOCS = [
  "TASTE.md",
  "WHITEPAPER.md",
  "PRINCIPLES.md",
  "README.md",
  "AGENTS.md",
  "DESIGN.md",
  "CONTRIBUTING.md",
];
const REQUIRED_CANONICAL_DOCS = [
  "TASTE.md",
  "WHITEPAPER.md",
  "PRINCIPLES.md",
  "DESIGN.md",
  "AGENTS.md",
  "docs/README.md",
];
const WHITEPAPER_DRAFT_MARKER = "<!-- starter:whitepaper-draft -->";
const FENCE_RE = /```[\s\S]*?```/g;
const HEADING_RE = /^#{1,6}\s+(.+?)\s*$/gm;
const LINK_RE = /(?<!!)\[[^\]]+\]\(([^)]+)\)/g;

const BANNED_DOC_PATTERNS = [
  {
    name: "private-vault-path",
    regex: /openboa-knowledge\/|\.workspace\/OPENBOA-CONTEXT\.md/,
    fix: "Remove private local workspace or vault paths from product repository docs.",
  },
];

function toPosix(filePath) {
  return filePath.replaceAll("\\", "/");
}

function formatDiag(location, problem, fix) {
  return `${location}: [Principle #6] ${problem} -> HOW TO FIX: ${fix} See ${STANDARDS_DOC}.`;
}

function slugifyHeading(text) {
  return text
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/ /g, "-");
}

export function extractAnchors(markdown) {
  const stripped = markdown.replace(FENCE_RE, "");
  const counts = new Map();
  const anchors = new Set();
  for (const match of stripped.matchAll(HEADING_RE)) {
    const base = slugifyHeading(match[1]);
    if (!base) continue;
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    anchors.add(seen === 0 ? base : `${base}-${seen}`);
  }
  return anchors;
}

function collectMarkdownFiles(repoRoot) {
  const files = [];
  for (const rel of ROOT_DOCS) {
    const candidate = path.join(repoRoot, rel);
    if (existsSync(candidate)) files.push(candidate);
  }
  const docsDir = path.join(repoRoot, "docs");
  const visit = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        visit(full);
      } else if (entry.isFile() && entry.name.endsWith(".md")) {
        files.push(full);
      }
    }
  };
  if (existsSync(docsDir)) visit(docsDir);
  return files.sort();
}

export function auditMarkdownFile(repoRoot, fullPath, anchorCache = new Map()) {
  const rel = toPosix(path.relative(repoRoot, fullPath));
  const raw = readFileSync(fullPath, "utf8");
  const problems = [];

  for (const rule of BANNED_DOC_PATTERNS) {
    if (rule.regex.test(raw)) {
      problems.push(formatDiag(rel, `Disallowed doc pattern "${rule.name}" detected.`, rule.fix));
    }
  }

  const getAnchors = (targetPath) => {
    const cached = anchorCache.get(targetPath);
    if (cached) return cached;
    const computed = extractAnchors(readFileSync(targetPath, "utf8"));
    anchorCache.set(targetPath, computed);
    return computed;
  };

  const withoutFences = raw.replace(FENCE_RE, (block) => block.replace(/[^\n]/g, ""));
  const lines = withoutFences.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const lineWithoutInlineCode = lines[i].replace(/`[^`]+`/g, "");
    for (const match of lineWithoutInlineCode.matchAll(LINK_RE)) {
      const target = match[1].trim().split(/\s+/)[0];
      if (
        !target ||
        target.startsWith("http://") ||
        target.startsWith("https://") ||
        target.startsWith("mailto:")
      ) {
        continue;
      }

      const [fileWithQuery, anchorPart] = target.split("#");
      const filePart = (fileWithQuery ?? "").split("?")[0];
      const resolved = filePart
        ? path.resolve(path.dirname(fullPath), decodeURIComponent(filePart))
        : fullPath;

      if (!existsSync(resolved)) {
        problems.push(
          formatDiag(
            `${rel}:${i + 1}`,
            `Broken local Markdown link target "${target}".`,
            "Update the link to an existing file path or remove the dead reference.",
          ),
        );
        continue;
      }

      if (anchorPart && resolved.endsWith(".md")) {
        const anchors = getAnchors(resolved);
        const normalizedAnchor = decodeURIComponent(anchorPart).toLowerCase();
        if (!anchors.has(normalizedAnchor)) {
          problems.push(
            formatDiag(
              `${rel}:${i + 1}`,
              `Missing heading anchor "#${anchorPart}" in ${toPosix(path.relative(repoRoot, resolved))}.`,
              "Update the anchor fragment to match an existing Markdown heading.",
            ),
          );
        }
      }
    }
  }

  return problems;
}

test("maintained Markdown documentation has zero broken links, missing anchors, or disallowed leaks", () => {
  const problems = [];
  for (const rel of REQUIRED_CANONICAL_DOCS) {
    const target = path.join(ROOT, rel);
    if (!existsSync(target)) {
      problems.push(
        formatDiag(
          rel,
          `Missing required canonical governing document "${rel}".`,
          "Restore the canonical governing file from the repository template and commit it.",
        ),
      );
    }
  }
  const whitepaperPath = path.join(ROOT, "WHITEPAPER.md");
  if (
    existsSync(whitepaperPath) &&
    readFileSync(whitepaperPath, "utf8").includes(WHITEPAPER_DRAFT_MARKER)
  ) {
    problems.push(
      formatDiag(
        "WHITEPAPER.md",
        "WHITEPAPER.md still contains the starter draft gate marker.",
        "Author and approve Yogurt's WHITEPAPER.md and remove <!-- starter:whitepaper-draft -->.",
      ),
    );
  }
  const files = collectMarkdownFiles(ROOT);
  const cache = new Map();
  for (const full of files) {
    problems.push(...auditMarkdownFile(ROOT, full, cache));
  }
  assert.deepEqual(problems, [], problems.join("\n"));
});

test("docs hygiene checker catches missing anchors and private paths with HOW TO FIX diagnostics", () => {
  const anchors = extractAnchors("# Hello World\n## Sub Section\n");
  assert.ok(anchors.has("hello-world"));
  assert.ok(anchors.has("sub-section"));
  assert.ok(!anchors.has("missing"));
  const sample = formatDiag("docs/example.md:1", "Broken link.", "Fix the path.");
  assert.match(sample, /HOW TO FIX:/);
  assert.match(sample, /docs\/engineering\/standards\.md/);
});
