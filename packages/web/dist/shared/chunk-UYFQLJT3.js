"use client";
import {
  CodeBlock
} from "./chunk-YKA45XFL.js";
import {
  EmptyResult
} from "./chunk-7T3S7U7M.js";
import {
  SegmentedControl
} from "./chunk-74KSP6CF.js";
import {
  Icon,
  cx
} from "./chunk-JVQ4C7XV.js";

// packages/web/src/patterns/workbench.tsx
import { Fragment, useMemo, useState } from "react";
import { Fragment as Fragment2, jsx, jsxs } from "react/jsx-runtime";
function unquoteGitPath(raw) {
  const trimmed = raw.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    return trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  }
  return trimmed;
}
function stripDiffPrefix(raw, prefix) {
  const withoutTs = raw.split("	")[0] ?? raw;
  const unquoted = unquoteGitPath(withoutTs);
  return unquoted.startsWith(prefix) ? unquoted.slice(2) : unquoted;
}
function parseUnifiedDiff(diff) {
  if (!diff.trim()) return [];
  const normalized = diff.replace(/\r\n/g, "\n");
  const rawLines = normalized.endsWith("\n") ? normalized.slice(0, -1).split("\n") : normalized.split("\n");
  const files = [];
  let current = null;
  let sawGitHeader = false;
  let sawPlusHeader = false;
  let oldLine = 0;
  let newLine = 0;
  let oldRemaining = 0;
  let newRemaining = 0;
  const createFallbackFile = () => {
    const next = {
      id: `file-${files.length}`,
      oldPath: "diff",
      newPath: "diff",
      displayPath: "Changes",
      status: "modified",
      added: 0,
      removed: 0,
      lines: []
    };
    current = next;
    sawGitHeader = false;
    sawPlusHeader = false;
    files.push(next);
    return next;
  };
  const ensureFallbackFile = () => current ?? createFallbackFile();
  for (const line of rawLines) {
    if (line.startsWith("diff --git ")) {
      oldRemaining = 0;
      newRemaining = 0;
      const quoted = /^diff --git "a\/(.+?)" "b\/(.+)"$/.exec(line);
      const plain = /^diff --git a\/(.+?) b\/(.+)$/.exec(line);
      const oldPath = unquoteGitPath(quoted?.[1] ?? plain?.[1] ?? "unknown");
      const newPath = unquoteGitPath(quoted?.[2] ?? plain?.[2] ?? oldPath);
      current = {
        id: `file-${files.length}-${newPath}`,
        oldPath,
        newPath,
        displayPath: newPath === "/dev/null" ? oldPath : newPath,
        status: oldPath !== newPath ? "renamed" : "modified",
        added: 0,
        removed: 0,
        lines: []
      };
      sawGitHeader = true;
      sawPlusHeader = false;
      files.push(current);
      continue;
    }
    const inHunk = oldRemaining > 0 || newRemaining > 0;
    if (!inHunk && line.startsWith("new file mode")) {
      if (current) current.status = "added";
      continue;
    }
    if (!inHunk && line.startsWith("deleted file mode")) {
      if (current) current.status = "deleted";
      continue;
    }
    if (!inHunk && line.startsWith("rename from ")) {
      const target2 = ensureFallbackFile();
      target2.oldPath = unquoteGitPath(line.slice("rename from ".length));
      target2.status = "renamed";
      continue;
    }
    if (!inHunk && line.startsWith("rename to ")) {
      const target2 = ensureFallbackFile();
      const dest = unquoteGitPath(line.slice("rename to ".length));
      target2.newPath = dest;
      target2.displayPath = dest;
      target2.status = "renamed";
      continue;
    }
    if (!inHunk && (line.startsWith("Binary files ") || line.startsWith("GIT binary patch"))) {
      const target2 = ensureFallbackFile();
      target2.binary = true;
      continue;
    }
    if (!inHunk && (line.startsWith("index ") || line.startsWith("old mode ") || line.startsWith("new mode ") || line.startsWith("similarity index ") || line.startsWith("dissimilarity index ") || line.startsWith("copy from ") || line.startsWith("copy to "))) {
      continue;
    }
    if (!inHunk && line.startsWith("--- ")) {
      const target2 = !current || !sawGitHeader && (sawPlusHeader || current.lines.length > 0) ? createFallbackFile() : current;
      if (line.includes("/dev/null")) {
        target2.status = "added";
      } else {
        const clean = stripDiffPrefix(line.slice(4), "a/");
        if (clean) {
          target2.oldPath = clean;
          if (target2.displayPath === "Changes") target2.displayPath = clean;
        }
      }
      continue;
    }
    if (!inHunk && line.startsWith("+++ ")) {
      const target2 = ensureFallbackFile();
      sawPlusHeader = true;
      if (line.includes("/dev/null")) {
        target2.status = "deleted";
      } else {
        const clean = stripDiffPrefix(line.slice(4), "b/");
        if (clean) {
          target2.newPath = clean;
          target2.displayPath = clean;
          target2.id = `file-${files.indexOf(target2)}-${clean}`;
        }
      }
      continue;
    }
    if (/^@@ -\d+/.test(line)) {
      const target2 = ensureFallbackFile();
      const hunkMatch = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(.*)$/.exec(line);
      if (hunkMatch) {
        oldLine = Number(hunkMatch[1]);
        oldRemaining = hunkMatch[2] !== void 0 ? Number(hunkMatch[2]) : 1;
        newLine = Number(hunkMatch[3]);
        newRemaining = hunkMatch[4] !== void 0 ? Number(hunkMatch[4]) : 1;
      }
      target2.lines.push({ kind: "hunk", oldNum: null, newNum: null, text: line });
      continue;
    }
    if (line.startsWith("\\ No newline at end of file")) continue;
    if (!inHunk && !line.trim()) continue;
    if (current?.binary && !inHunk) continue;
    const target = ensureFallbackFile();
    if (line.startsWith("+")) {
      target.added += 1;
      target.lines.push({ kind: "add", oldNum: null, newNum: newLine || null, text: line.slice(1) });
      if (newLine > 0) newLine += 1;
      if (newRemaining > 0) newRemaining -= 1;
    } else if (line.startsWith("-")) {
      target.removed += 1;
      target.lines.push({ kind: "del", oldNum: oldLine || null, newNum: null, text: line.slice(1) });
      if (oldLine > 0) oldLine += 1;
      if (oldRemaining > 0) oldRemaining -= 1;
    } else {
      const text = line.startsWith(" ") ? line.slice(1) : line;
      target.lines.push({ kind: "ctx", oldNum: oldLine || null, newNum: newLine || null, text });
      if (oldLine > 0) oldLine += 1;
      if (newLine > 0) newLine += 1;
      if (oldRemaining > 0) oldRemaining -= 1;
      if (newRemaining > 0) newRemaining -= 1;
    }
  }
  return files;
}
function buildUnifiedInlineMap(lines) {
  const map = /* @__PURE__ */ new Map();
  let i = 0;
  while (i < lines.length) {
    if (lines[i].kind === "del") {
      const delStart = i;
      while (i < lines.length && lines[i].kind === "del") i += 1;
      const addStart = i;
      while (i < lines.length && lines[i].kind === "add") i += 1;
      const pairCount = Math.min(addStart - delStart, i - addStart);
      for (let k = 0; k < pairCount; k += 1) {
        const diffParts = highlightInlineChange(lines[delStart + k].text, lines[addStart + k].text);
        map.set(delStart + k, diffParts);
        map.set(addStart + k, diffParts);
      }
    } else {
      i += 1;
    }
  }
  return map;
}
function highlightInlineChange(a, b) {
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start += 1;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA -= 1;
    endB -= 1;
  }
  return {
    aPrefix: a.slice(0, start),
    aMid: a.slice(start, endA),
    aSuffix: a.slice(endA),
    bPrefix: b.slice(0, start),
    bMid: b.slice(start, endB),
    bSuffix: b.slice(endB)
  };
}
function pairLinesForSplit(lines) {
  const rows = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.kind === "hunk" || line.kind === "ctx") {
      rows.push({ left: line, right: line });
      i += 1;
    } else if (line.kind === "del") {
      const dels = [];
      const adds = [];
      while (i < lines.length && lines[i].kind === "del") dels.push(lines[i++]);
      while (i < lines.length && lines[i].kind === "add") adds.push(lines[i++]);
      const maxLen = Math.max(dels.length, adds.length);
      for (let k = 0; k < maxLen; k += 1) {
        rows.push({ left: dels[k] ?? null, right: adds[k] ?? null });
      }
    } else {
      rows.push({ left: null, right: line });
      i += 1;
    }
  }
  return rows;
}
function DiffViewer({
  diff,
  mode: controlledMode,
  onModeChange,
  defaultMode = "unified",
  hideToolbar = false,
  emptyTitle = "No changes",
  className
}) {
  const [internalMode, setInternalMode] = useState(defaultMode);
  const mode = controlledMode ?? internalMode;
  const setMode = (next) => {
    if (controlledMode === void 0) setInternalMode(next);
    onModeChange?.(next);
  };
  const [collapsed, setCollapsed] = useState({});
  const files = useMemo(() => parseUnifiedDiff(diff), [diff]);
  if (files.length === 0) {
    return /* @__PURE__ */ jsx(EmptyResult, { empty: emptyTitle, description: "No file differences were found." });
  }
  return /* @__PURE__ */ jsxs("div", { className: cx("yg-diff-viewer", className), children: [
    !hideToolbar && /* @__PURE__ */ jsxs("div", { className: "yg-diff-toolbar", children: [
      /* @__PURE__ */ jsxs("span", { className: "yg-meta", children: [
        files.length,
        " ",
        files.length === 1 ? "file" : "files"
      ] }),
      /* @__PURE__ */ jsx(
        SegmentedControl,
        {
          label: "Diff layout",
          size: "compact",
          value: mode,
          onValueChange: (next) => setMode(next),
          options: [
            { id: "unified", label: "Unified" },
            { id: "split", label: "Split" }
          ]
        }
      )
    ] }),
    files.map((file) => {
      const isCollapsed = Boolean(collapsed[file.id]);
      const splitRows = mode === "split" ? pairLinesForSplit(file.lines) : [];
      const unifiedInline = mode === "unified" ? buildUnifiedInlineMap(file.lines) : null;
      return /* @__PURE__ */ jsxs("section", { className: "yg-diff-file", children: [
        /* @__PURE__ */ jsxs("header", { className: "yg-diff-file-head", children: [
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              className: "yg-diff-file-toggle",
              "aria-expanded": !isCollapsed,
              onClick: () => setCollapsed((prev) => ({ ...prev, [file.id]: !prev[file.id] })),
              children: [
                /* @__PURE__ */ jsx(Icon, { name: isCollapsed ? "next" : "down", size: 14 }),
                /* @__PURE__ */ jsx(Icon, { name: "file-code", size: 14 }),
                /* @__PURE__ */ jsx("span", { className: "yg-diff-file-path", children: file.displayPath })
              ]
            }
          ),
          /* @__PURE__ */ jsxs("span", { className: "yg-diff-stats", children: [
            file.added > 0 && /* @__PURE__ */ jsxs("span", { className: "yg-diff-stat-add", children: [
              "+",
              file.added
            ] }),
            file.removed > 0 && /* @__PURE__ */ jsxs("span", { className: "yg-diff-stat-del", children: [
              "\u2212",
              file.removed
            ] })
          ] })
        ] }),
        !isCollapsed && /* @__PURE__ */ jsx("div", { className: "yg-diff-body", children: file.binary ? /* @__PURE__ */ jsx("div", { className: "yg-diff-empty-notice", children: "Binary file changed." }) : file.lines.length === 0 ? /* @__PURE__ */ jsx("div", { className: "yg-diff-empty-notice", children: file.status === "renamed" ? `Renamed from ${file.oldPath} to ${file.newPath} without content changes.` : "No textual line changes." }) : mode === "split" ? /* @__PURE__ */ jsx("div", { className: "yg-diff-split-table", children: splitRows.map((pair, idx) => {
          if (pair.left?.kind === "hunk") {
            return /* @__PURE__ */ jsx("div", { className: "yg-diff-split-row", children: /* @__PURE__ */ jsxs("div", { className: "yg-diff-split-hunk", "data-kind": "hunk", children: [
              /* @__PURE__ */ jsx("span", { className: "yg-diff-num", "aria-hidden": "true", children: "\u2026" }),
              /* @__PURE__ */ jsx("span", { className: "yg-diff-sig", "aria-hidden": "true" }),
              /* @__PURE__ */ jsx("span", { className: "yg-diff-code", children: pair.left.text })
            ] }) }, idx);
          }
          const inline = pair.left?.kind === "del" && pair.right?.kind === "add" ? highlightInlineChange(pair.left.text, pair.right.text) : null;
          return /* @__PURE__ */ jsxs("div", { className: "yg-diff-split-row", children: [
            /* @__PURE__ */ jsxs("div", { className: "yg-diff-split-cell", "data-kind": pair.left?.kind ?? "empty", children: [
              /* @__PURE__ */ jsx("span", { className: "yg-diff-num", children: pair.left?.oldNum ?? "" }),
              /* @__PURE__ */ jsx("span", { className: "yg-diff-sig", "aria-hidden": "true", children: pair.left?.kind === "del" ? "\u2212" : " " }),
              /* @__PURE__ */ jsx("span", { className: "yg-diff-code", children: inline ? /* @__PURE__ */ jsxs(Fragment2, { children: [
                inline.aPrefix,
                /* @__PURE__ */ jsx("mark", { className: "yg-diff-mark-del", children: inline.aMid }),
                inline.aSuffix
              ] }) : pair.left?.text ?? "" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "yg-diff-split-cell", "data-kind": pair.right?.kind ?? "empty", children: [
              /* @__PURE__ */ jsx("span", { className: "yg-diff-num", children: pair.right?.newNum ?? "" }),
              /* @__PURE__ */ jsx("span", { className: "yg-diff-sig", "aria-hidden": "true", children: pair.right?.kind === "add" ? "+" : " " }),
              /* @__PURE__ */ jsx("span", { className: "yg-diff-code", children: inline ? /* @__PURE__ */ jsxs(Fragment2, { children: [
                inline.bPrefix,
                /* @__PURE__ */ jsx("mark", { className: "yg-diff-mark-add", children: inline.bMid }),
                inline.bSuffix
              ] }) : pair.right?.text ?? "" })
            ] })
          ] }, idx);
        }) }) : /* @__PURE__ */ jsx("div", { className: "yg-diff-unified-table", children: file.lines.map((line, idx) => {
          const inline = unifiedInline?.get(idx) ?? null;
          return /* @__PURE__ */ jsxs("div", { className: "yg-diff-line", "data-kind": line.kind, children: [
            /* @__PURE__ */ jsx("span", { className: "yg-diff-num", children: line.kind === "hunk" ? "" : line.oldNum ?? "" }),
            /* @__PURE__ */ jsx("span", { className: "yg-diff-num", children: line.kind === "hunk" ? "\u2026" : line.newNum ?? "" }),
            /* @__PURE__ */ jsx("span", { className: "yg-diff-sig", "aria-hidden": "true", children: line.kind === "add" ? "+" : line.kind === "del" ? "\u2212" : " " }),
            /* @__PURE__ */ jsx("span", { className: "yg-diff-code", children: inline && line.kind === "del" ? /* @__PURE__ */ jsxs(Fragment2, { children: [
              inline.aPrefix,
              /* @__PURE__ */ jsx("mark", { className: "yg-diff-mark-del", children: inline.aMid }),
              inline.aSuffix
            ] }) : inline && line.kind === "add" ? /* @__PURE__ */ jsxs(Fragment2, { children: [
              inline.bPrefix,
              /* @__PURE__ */ jsx("mark", { className: "yg-diff-mark-add", children: inline.bMid }),
              inline.bSuffix
            ] }) : line.text || " " })
          ] }, idx);
        }) }) })
      ] }, file.id);
    })
  ] });
}
var HEADING_RE = /^(#{1,6})\s+(.+)$/;
function slugifyHeading(text, idx) {
  const base = text.toLowerCase().replace(/[`*_~]/g, "").replace(/[^\p{L}\p{N}\s-]/gu, "").trim().replace(/\s+/g, "-");
  return base ? `${base}-${idx}` : `section-${idx}`;
}
function extractMarkdownToc(content) {
  const headings = [];
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  let inFence = false;
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i].trim();
    if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = HEADING_RE.exec(trimmed);
    if (match) {
      const level = Math.min(6, Math.max(1, match[1].length));
      const text = match[2].replace(/[`*_~]/g, "").trim();
      headings.push({ id: slugifyHeading(match[2], i), level, text });
    }
  }
  return headings;
}
function sanitizeMarkdownHref(raw) {
  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, "").trim();
  if (!cleaned) return null;
  if (cleaned.startsWith("#")) return cleaned;
  if (cleaned.startsWith("/") && !cleaned.startsWith("//")) return cleaned;
  if (/^https?:\/\/\S+$/i.test(cleaned)) return cleaned;
  if (/^mailto:[^\s@]+@[^\s@]+$/i.test(cleaned)) return cleaned;
  return null;
}
function renderInlineMarkdown(line, keyPrefix, depth = 0) {
  if (depth > 4) return [line];
  const nodes = [];
  const regex = /(\*\*[^*]+\*\*|~~[^~]+~~|\*[^*\s][^*]*\*|`[^`]+`|\[([^\]]+)\]\(([^)\s]+)\))/g;
  let lastIndex = 0;
  let match;
  let idx = 0;
  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) nodes.push(line.slice(lastIndex, match.index));
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        /* @__PURE__ */ jsx("strong", { children: renderInlineMarkdown(token.slice(2, -2), `${keyPrefix}-b-${idx}`, depth + 1) }, `${keyPrefix}-b-${idx}`)
      );
    } else if (token.startsWith("~~") && token.endsWith("~~")) {
      nodes.push(
        /* @__PURE__ */ jsx("del", { children: renderInlineMarkdown(token.slice(2, -2), `${keyPrefix}-d-${idx}`, depth + 1) }, `${keyPrefix}-d-${idx}`)
      );
    } else if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      nodes.push(
        /* @__PURE__ */ jsx("em", { children: renderInlineMarkdown(token.slice(1, -1), `${keyPrefix}-i-${idx}`, depth + 1) }, `${keyPrefix}-i-${idx}`)
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        /* @__PURE__ */ jsx("code", { className: "yg-md-inline-code", children: token.slice(1, -1) }, `${keyPrefix}-c-${idx}`)
      );
    } else if (match[2] && match[3]) {
      const safeHref = sanitizeMarkdownHref(match[3]);
      if (safeHref) {
        const isExternal = /^https?:\/\//i.test(safeHref);
        nodes.push(
          /* @__PURE__ */ jsx(
            "a",
            {
              href: safeHref,
              target: isExternal ? "_blank" : void 0,
              rel: isExternal ? "noopener noreferrer" : void 0,
              className: "yg-link",
              children: renderInlineMarkdown(match[2], `${keyPrefix}-a-${idx}`, depth + 1)
            },
            `${keyPrefix}-a-${idx}`
          )
        );
      } else {
        nodes.push(match[2]);
      }
    }
    lastIndex = regex.lastIndex;
    idx += 1;
  }
  if (lastIndex < line.length) nodes.push(line.slice(lastIndex));
  return nodes;
}
function splitTableRow(row) {
  return row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
}
function isTableDivider(line) {
  const trimmed = line.trim();
  if (!trimmed.includes("|")) return false;
  const cells = splitTableRow(trimmed);
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}
function isMarkdownBlockStart(lines, idx) {
  const trimmed = lines[idx].trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) return true;
  if (/^(?:---+|\*\*\*+|___+)$/.test(trimmed)) return true;
  if (HEADING_RE.test(trimmed)) return true;
  if (/^>(?:\s|$)/.test(trimmed)) return true;
  if (/^[-*+]\s+/.test(trimmed)) return true;
  if (/^\d+\.\s+/.test(trimmed)) return true;
  if (trimmed.includes("|") && idx + 1 < lines.length && isTableDivider(lines[idx + 1])) return true;
  return false;
}
function MarkdownView({
  content,
  compact = false,
  className
}) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) {
      i += 1;
      continue;
    }
    if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) {
      const fence = trimmed.startsWith("~~~") ? "~~~" : "```";
      const lang = trimmed.slice(3).trim() || "text";
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith(fence)) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push(/* @__PURE__ */ jsx(CodeBlock, { language: lang, code: codeLines.join("\n") }, `code-${i}`));
      continue;
    }
    if (/^(?:---+|\*\*\*+|___+)$/.test(trimmed)) {
      blocks.push(/* @__PURE__ */ jsx("hr", { className: "yg-divider" }, `hr-${i}`));
      i += 1;
      continue;
    }
    const headingMatch = HEADING_RE.exec(trimmed);
    if (headingMatch) {
      const level = Math.min(6, Math.max(1, headingMatch[1].length));
      const id = slugifyHeading(headingMatch[2], i);
      const inner = renderInlineMarkdown(headingMatch[2], `h-${i}`);
      const Tag = `h${level}`;
      blocks.push(
        /* @__PURE__ */ jsx(Tag, { id, className: "yg-heading", "data-level": level, children: inner }, `h-${i}`)
      );
      i += 1;
      continue;
    }
    if (trimmed.includes("|") && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
      const headers = splitTableRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().includes("|")) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      blocks.push(
        /* @__PURE__ */ jsx("div", { className: "yg-table-scroll", children: /* @__PURE__ */ jsxs("table", { className: "yg-table", children: [
          /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { children: headers.map((h, hIdx) => /* @__PURE__ */ jsx("th", { scope: "col", children: renderInlineMarkdown(h, `th-${i}-${hIdx}`) }, hIdx)) }) }),
          /* @__PURE__ */ jsx("tbody", { children: rows.map((r, rIdx) => /* @__PURE__ */ jsx("tr", { children: headers.map((_, cIdx) => /* @__PURE__ */ jsx("td", { children: renderInlineMarkdown(r[cIdx] ?? "", `td-${i}-${rIdx}-${cIdx}`) }, cIdx)) }, rIdx)) })
        ] }) }, `tbl-${i}`)
      );
      continue;
    }
    if (/^>(?:\s|$)/.test(trimmed)) {
      const quoteLines = [];
      while (i < lines.length && /^>(?:\s|$)/.test(lines[i].trim())) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push(
        /* @__PURE__ */ jsx("blockquote", { className: "yg-md-quote", children: renderInlineMarkdown(quoteLines.filter(Boolean).join(" "), `q-${i}`) }, `q-${i}`)
      );
      continue;
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        /* @__PURE__ */ jsx("ol", { className: "yg-md-olist", children: items.map((item, idx) => /* @__PURE__ */ jsx("li", { children: renderInlineMarkdown(item, `oli-${i}-${idx}`) }, `oli-${i}-${idx}`)) }, `ol-${i}`)
      );
      continue;
    }
    if (/^[-*+]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        const body = lines[i].trim().replace(/^[-*+]\s+/, "");
        const taskMatch = /^\[([ xX])\]\s+(.*)$/.exec(body);
        if (taskMatch) {
          items.push({ checked: taskMatch[1].toLowerCase() === "x", text: taskMatch[2] });
        } else {
          items.push({ checked: null, text: body });
        }
        i += 1;
      }
      blocks.push(
        /* @__PURE__ */ jsx("ul", { className: "yg-md-list", children: items.map((item, idx) => /* @__PURE__ */ jsxs(
          "li",
          {
            className: item.checked !== null ? "yg-md-task-item" : void 0,
            children: [
              item.checked !== null && /* @__PURE__ */ jsx(
                "span",
                {
                  className: "yg-md-checkbox",
                  "data-checked": item.checked ? "true" : "false",
                  "aria-hidden": "true",
                  children: item.checked && /* @__PURE__ */ jsx(Icon, { name: "check", size: 14 })
                }
              ),
              /* @__PURE__ */ jsx("span", { children: renderInlineMarkdown(item.text, `li-${i}-${idx}`) })
            ]
          },
          `li-${i}-${idx}`
        )) }, `ul-${i}`)
      );
      continue;
    }
    const paraLines = [];
    while (i < lines.length && !isMarkdownBlockStart(lines, i)) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length === 0) {
      paraLines.push(trimmed);
      i += 1;
    }
    blocks.push(
      /* @__PURE__ */ jsx("p", { className: "yg-md-para", children: renderInlineMarkdown(paraLines.join(" "), `p-${i}`).map((node, idx) => /* @__PURE__ */ jsx(Fragment, { children: node }, idx)) }, `p-${i}`)
    );
  }
  return /* @__PURE__ */ jsx("div", { className: cx("yg-markdown", className), "data-compact": compact ? "true" : void 0, children: blocks });
}

export {
  parseUnifiedDiff,
  DiffViewer,
  extractMarkdownToc,
  MarkdownView
};
