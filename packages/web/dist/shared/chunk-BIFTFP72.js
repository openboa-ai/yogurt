"use client";
import {
  CodeBlock
} from "./chunk-42BY75E4.js";
import {
  Icon,
  cx
} from "./chunk-4SVEAWXY.js";

// packages/web/src/patterns/markdown-view.tsx
import { useMemo } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var HEADING_RE = /^(#{1,6})\s+(.+)$/;
function toHeadingLevel(count) {
  if (count <= 1) return 1;
  if (count === 2) return 2;
  if (count === 3) return 3;
  if (count === 4) return 4;
  if (count === 5) return 5;
  return 6;
}
function renderHeadingBlock(level, key, id, children) {
  const props = { id, className: "yg-heading", "data-level": level };
  switch (level) {
    case 1:
      return /* @__PURE__ */ jsx("h1", { ...props, children }, key);
    case 2:
      return /* @__PURE__ */ jsx("h2", { ...props, children }, key);
    case 3:
      return /* @__PURE__ */ jsx("h3", { ...props, children }, key);
    case 4:
      return /* @__PURE__ */ jsx("h4", { ...props, children }, key);
    case 5:
      return /* @__PURE__ */ jsx("h5", { ...props, children }, key);
    case 6:
      return /* @__PURE__ */ jsx("h6", { ...props, children }, key);
  }
}
function slugifyHeading(text, idx) {
  const base = text.toLowerCase().replace(/[`*_~]/g, "").replace(/[^\p{L}\p{N}\s-]/gu, "").trim().replace(/\s+/g, "-");
  return base ? `${base}-${idx}` : `section-${idx}`;
}
function extractMarkdownToc(content) {
  const headings = [];
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  let inFence = false;
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = (lines[i] ?? "").trim();
    if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = HEADING_RE.exec(trimmed);
    const hashes = match?.[1];
    const rawHeading = match?.[2];
    if (hashes && rawHeading) {
      const level = toHeadingLevel(hashes.length);
      const text = rawHeading.replace(/[`*_~]/g, "").trim();
      headings.push({ id: slugifyHeading(rawHeading, i), level, text });
    }
  }
  return headings;
}
function stripAsciiControlChars(raw) {
  let out = "";
  for (let i = 0; i < raw.length; i += 1) {
    const code = raw.charCodeAt(i);
    if (code > 31 && code !== 127) out += raw[i] ?? "";
  }
  return out;
}
function sanitizeMarkdownHref(raw) {
  const cleaned = stripAsciiControlChars(raw).trim();
  if (!cleaned) return null;
  if (cleaned.startsWith("#")) return cleaned;
  if (cleaned.startsWith("/") && !cleaned.startsWith("//")) return cleaned;
  if (/^https?:\/\/\S+$/i.test(cleaned)) return cleaned;
  if (/^mailto:[^\s@]+@[^\s@]+$/i.test(cleaned)) return cleaned;
  return null;
}
function renderMarkdownLink(label, href, key, depth) {
  const safeHref = sanitizeMarkdownHref(href);
  if (!safeHref) return label;
  const isExternal = /^https?:\/\//i.test(safeHref);
  return /* @__PURE__ */ jsx(
    "a",
    {
      href: safeHref,
      target: isExternal ? "_blank" : void 0,
      rel: isExternal ? "noopener noreferrer" : void 0,
      className: "yg-link",
      children: renderInlineMarkdown(label, key, depth + 1)
    },
    key
  );
}
function renderInlineToken(match, keyPrefix, idx, depth) {
  const token = match[0];
  if (token.startsWith("**") && token.endsWith("**")) {
    const key = `${keyPrefix}-b-${idx}`;
    return /* @__PURE__ */ jsx("strong", { children: renderInlineMarkdown(token.slice(2, -2), key, depth + 1) }, key);
  }
  if (token.startsWith("~~") && token.endsWith("~~")) {
    const key = `${keyPrefix}-d-${idx}`;
    return /* @__PURE__ */ jsx("del", { children: renderInlineMarkdown(token.slice(2, -2), key, depth + 1) }, key);
  }
  if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
    const key = `${keyPrefix}-i-${idx}`;
    return /* @__PURE__ */ jsx("em", { children: renderInlineMarkdown(token.slice(1, -1), key, depth + 1) }, key);
  }
  if (token.startsWith("`") && token.endsWith("`")) {
    return /* @__PURE__ */ jsx("code", { className: "yg-md-inline-code", children: token.slice(1, -1) }, `${keyPrefix}-c-${idx}`);
  }
  if (match[2] && match[3]) {
    return renderMarkdownLink(match[2], match[3], `${keyPrefix}-a-${idx}`, depth);
  }
  return null;
}
function renderInlineMarkdown(line, keyPrefix, depth = 0) {
  if (depth > 4) return [line];
  const nodes = [];
  const regex = /(\*\*[^*]+\*\*|~~[^~]+~~|\*[^*\s][^*]*\*|`[^`]+`|\[([^\]]+)\]\(([^)\s]+)\))/g;
  let lastIndex = 0;
  let idx = 0;
  for (const match of line.matchAll(regex)) {
    const matchIndex = match.index ?? lastIndex;
    if (matchIndex > lastIndex) nodes.push(line.slice(lastIndex, matchIndex));
    const rendered = renderInlineToken(match, keyPrefix, idx, depth);
    if (rendered !== null) nodes.push(rendered);
    lastIndex = matchIndex + match[0].length;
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
function isTableStart(lines, idx) {
  const current = lines[idx];
  const next = lines[idx + 1];
  return Boolean(current?.trim().includes("|") && next !== void 0 && isTableDivider(next));
}
function isMarkdownBlockStart(lines, idx) {
  const raw = lines[idx];
  if (raw === void 0) return true;
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) return true;
  if (/^(?:---+|\*\*\*+|___+)$/.test(trimmed)) return true;
  if (HEADING_RE.test(trimmed)) return true;
  if (/^>(?:\s|$)/.test(trimmed)) return true;
  if (/^[-*+]\s+/.test(trimmed)) return true;
  if (/^\d+\.\s+/.test(trimmed)) return true;
  return isTableStart(lines, idx);
}
function parseFencedCodeBlock(lines, startIndex) {
  const trimmed = (lines[startIndex] ?? "").trim();
  const fence = trimmed.startsWith("~~~") ? "~~~" : "```";
  const lang = trimmed.slice(3).trim() || "text";
  const codeLines = [];
  let i = startIndex + 1;
  while (i < lines.length) {
    const raw = lines[i];
    if (raw === void 0 || raw.trim().startsWith(fence)) break;
    codeLines.push(raw);
    i += 1;
  }
  if (i < lines.length) i += 1;
  return {
    block: /* @__PURE__ */ jsx(CodeBlock, { language: lang, code: codeLines.join("\n") }, `code-${i}`),
    nextIndex: i
  };
}
function parseTableBlock(lines, startIndex) {
  const rawHeaders = splitTableRow(lines[startIndex] ?? "");
  let i = startIndex + 2;
  const rawRows = [];
  while (i < lines.length) {
    const raw = lines[i];
    if (raw === void 0 || !raw.trim().includes("|")) break;
    rawRows.push(splitTableRow(raw));
    i += 1;
  }
  const headers = rawHeaders.map((text, col) => ({ id: `th-${i}-${col}`, text }));
  const rows = rawRows.map((cells, rowIdx) => ({
    id: `tr-${i}-${rowIdx}`,
    cells: headers.map((header, col) => ({
      id: `td-${i}-${rowIdx}-${header.id}`,
      text: cells[col] ?? ""
    }))
  }));
  return {
    block: /* @__PURE__ */ jsx("div", { className: "yg-table-scroll", children: /* @__PURE__ */ jsxs("table", { className: "yg-table", children: [
      /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { children: headers.map((header) => /* @__PURE__ */ jsx("th", { scope: "col", children: renderInlineMarkdown(header.text, header.id) }, header.id)) }) }),
      /* @__PURE__ */ jsx("tbody", { children: rows.map((row) => /* @__PURE__ */ jsx("tr", { children: row.cells.map((cell) => /* @__PURE__ */ jsx("td", { children: renderInlineMarkdown(cell.text, cell.id) }, cell.id)) }, row.id)) })
    ] }) }, `tbl-${i}`),
    nextIndex: i
  };
}
function parseBlockquoteBlock(lines, startIndex) {
  const quoteLines = [];
  let i = startIndex;
  while (i < lines.length) {
    const trimmed = lines[i]?.trim();
    if (trimmed === void 0 || !/^>(?:\s|$)/.test(trimmed)) break;
    quoteLines.push(trimmed.replace(/^>\s?/, ""));
    i += 1;
  }
  return {
    block: /* @__PURE__ */ jsx("blockquote", { className: "yg-md-quote", children: renderInlineMarkdown(quoteLines.filter(Boolean).join(" "), `q-${i}`) }, `q-${i}`),
    nextIndex: i
  };
}
function parseOrderedListBlock(lines, startIndex) {
  const items = [];
  let i = startIndex;
  while (i < lines.length) {
    const trimmed = lines[i]?.trim();
    if (trimmed === void 0 || !/^\d+\.\s+/.test(trimmed)) break;
    items.push({ id: `oli-${startIndex}-${i}`, text: trimmed.replace(/^\d+\.\s+/, "") });
    i += 1;
  }
  return {
    block: /* @__PURE__ */ jsx("ol", { className: "yg-md-olist", children: items.map((item) => /* @__PURE__ */ jsx("li", { children: renderInlineMarkdown(item.text, item.id) }, item.id)) }, `ol-${i}`),
    nextIndex: i
  };
}
function parseUnorderedListBlock(lines, startIndex) {
  const items = [];
  let i = startIndex;
  while (i < lines.length) {
    const trimmed = lines[i]?.trim();
    if (trimmed === void 0 || !/^[-*+]\s+/.test(trimmed)) break;
    const body = trimmed.replace(/^[-*+]\s+/, "");
    const taskMatch = /^\[([ xX])\]\s+(.*)$/.exec(body);
    const mark = taskMatch?.[1];
    const taskText = taskMatch?.[2];
    if (mark !== void 0 && taskText !== void 0) {
      items.push({
        id: `li-${startIndex}-${i}`,
        checked: mark.toLowerCase() === "x",
        text: taskText
      });
    } else {
      items.push({ id: `li-${startIndex}-${i}`, checked: null, text: body });
    }
    i += 1;
  }
  return {
    block: /* @__PURE__ */ jsx("ul", { className: "yg-md-list", children: items.map((item) => /* @__PURE__ */ jsxs("li", { className: item.checked !== null ? "yg-md-task-item" : void 0, children: [
      item.checked !== null && /* @__PURE__ */ jsx(
        "span",
        {
          className: "yg-md-checkbox",
          "data-checked": item.checked ? "true" : "false",
          "aria-hidden": "true",
          children: item.checked && /* @__PURE__ */ jsx(Icon, { name: "check", size: 14 })
        }
      ),
      /* @__PURE__ */ jsx("span", { children: renderInlineMarkdown(item.text, item.id) })
    ] }, item.id)) }, `ul-${i}`),
    nextIndex: i
  };
}
function parseParagraphBlock(lines, startIndex) {
  const paraLines = [];
  let i = startIndex;
  while (i < lines.length && !isMarkdownBlockStart(lines, i)) {
    const raw = lines[i];
    if (raw === void 0) break;
    paraLines.push(raw.trim());
    i += 1;
  }
  if (paraLines.length === 0) {
    paraLines.push((lines[startIndex] ?? "").trim());
    i = startIndex + 1;
  }
  return {
    block: /* @__PURE__ */ jsx("p", { className: "yg-md-para", children: renderInlineMarkdown(paraLines.join(" "), `p-${i}`) }, `p-${i}`),
    nextIndex: i
  };
}
function parseNextMarkdownBlock(lines, startIndex) {
  const trimmed = (lines[startIndex] ?? "").trim();
  if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) {
    return parseFencedCodeBlock(lines, startIndex);
  }
  if (/^(?:---+|\*\*\*+|___+)$/.test(trimmed)) {
    return {
      block: /* @__PURE__ */ jsx("hr", { className: "yg-divider" }, `hr-${startIndex}`),
      nextIndex: startIndex + 1
    };
  }
  const headingMatch = HEADING_RE.exec(trimmed);
  const hashes = headingMatch?.[1];
  const headingText = headingMatch?.[2];
  if (hashes && headingText) {
    const level = toHeadingLevel(hashes.length);
    const id = slugifyHeading(headingText, startIndex);
    const inner = renderInlineMarkdown(headingText, `h-${startIndex}`);
    return {
      block: renderHeadingBlock(level, `h-${startIndex}`, id, inner),
      nextIndex: startIndex + 1
    };
  }
  if (isTableStart(lines, startIndex)) return parseTableBlock(lines, startIndex);
  if (/^>(?:\s|$)/.test(trimmed)) return parseBlockquoteBlock(lines, startIndex);
  if (/^\d+\.\s+/.test(trimmed)) return parseOrderedListBlock(lines, startIndex);
  if (/^[-*+]\s+/.test(trimmed)) return parseUnorderedListBlock(lines, startIndex);
  return parseParagraphBlock(lines, startIndex);
}
function parseMarkdownDocument(content) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    if (!(lines[i] ?? "").trim()) {
      i += 1;
      continue;
    }
    const parsed = parseNextMarkdownBlock(lines, i);
    blocks.push(parsed.block);
    i = parsed.nextIndex;
  }
  return blocks;
}
function MarkdownView({
  content,
  compact = false,
  className
}) {
  const blocks = useMemo(() => parseMarkdownDocument(content), [content]);
  return /* @__PURE__ */ jsx("div", { className: cx("yg-markdown", className), "data-compact": compact ? "true" : void 0, children: blocks });
}

export {
  extractMarkdownToc,
  MarkdownView
};
