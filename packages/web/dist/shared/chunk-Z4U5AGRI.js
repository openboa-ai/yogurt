"use client";
import {
  CodeBlock
} from "./chunk-HSFGM36R.js";
import {
  HonestRealityTray
} from "./chunk-T3ZBHB7K.js";
import {
  Icon,
  cx
} from "./chunk-6POVAPVT.js";

// packages/web/src/patterns/markdown-view.tsx
import { useMemo } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var MAX_MARKDOWN_CHARS = 25e4;
var MAX_MARKDOWN_LINES = 5e3;
function safeCharSliceEnd(content, limit) {
  let end = Math.min(content.length, limit);
  if (end <= 0 || end >= content.length) return end;
  const prev = content.charCodeAt(end - 1);
  const next = content.charCodeAt(end);
  if (prev >= 55296 && prev <= 56319 && next >= 56320 && next <= 57343) {
    end -= 1;
  } else if (prev === 13 && next === 10) {
    end -= 1;
  }
  return end;
}
function boundMarkdownContent(content) {
  const totalChars = content.length;
  const cutEnd = totalChars > MAX_MARKDOWN_CHARS ? safeCharSliceEnd(content, MAX_MARKDOWN_CHARS) : totalChars;
  const omittedChars = totalChars - cutEnd;
  const boundedText = omittedChars > 0 ? content.slice(0, cutEnd) : content;
  const allLines = boundedText.replace(/\r\n/g, "\n").split("\n");
  const omittedLines = allLines.length > MAX_MARKDOWN_LINES ? allLines.length - MAX_MARKDOWN_LINES : 0;
  const lines = omittedLines > 0 ? allLines.slice(0, MAX_MARKDOWN_LINES) : allLines;
  const shownChars = omittedLines > 0 ? lines.join("\n").length : cutEnd;
  return { lines, totalChars, shownChars, omittedChars, omittedLines };
}
function formatMarkdownTruncationReason(totalChars, shownChars, omittedLines, omittedChars) {
  if (omittedLines > 0 && omittedChars > 0) {
    return `Partial preview: showing first ${MAX_MARKDOWN_LINES.toLocaleString("en-US")} lines (${shownChars.toLocaleString("en-US")} of ${totalChars.toLocaleString("en-US")} characters). Open the source file to inspect the full document.`;
  }
  if (omittedLines > 0) {
    return `Partial preview: showing first ${MAX_MARKDOWN_LINES.toLocaleString("en-US")} lines (${omittedLines.toLocaleString("en-US")} omitted). Open the source file to inspect the full document.`;
  }
  return `Partial preview: showing first ${shownChars.toLocaleString("en-US")} of ${totalChars.toLocaleString("en-US")} characters (${omittedChars.toLocaleString("en-US")} omitted). Open the source file to inspect the full document.`;
}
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
  const { lines } = boundMarkdownContent(content);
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
function parseTableBlock(lines, startIndex, tableNumber) {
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
    block: /* @__PURE__ */ jsx(
      "section",
      {
        className: "yg-table-scroll",
        tabIndex: 0,
        "aria-label": `Scrollable table ${tableNumber}`,
        children: /* @__PURE__ */ jsxs("table", { className: "yg-table", children: [
          /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { children: headers.map((header) => /* @__PURE__ */ jsx("th", { scope: "col", children: renderInlineMarkdown(header.text, header.id) }, header.id)) }) }),
          /* @__PURE__ */ jsx("tbody", { children: rows.map((row) => /* @__PURE__ */ jsx("tr", { children: row.cells.map((cell) => /* @__PURE__ */ jsx("td", { children: renderInlineMarkdown(cell.text, cell.id) }, cell.id)) }, row.id)) })
        ] })
      },
      `tbl-${i}`
    ),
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
function parseNextMarkdownBlock(lines, startIndex, tableCounter) {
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
  if (isTableStart(lines, startIndex)) {
    tableCounter.current += 1;
    return parseTableBlock(lines, startIndex, tableCounter.current);
  }
  if (/^>(?:\s|$)/.test(trimmed)) return parseBlockquoteBlock(lines, startIndex);
  if (/^\d+\.\s+/.test(trimmed)) return parseOrderedListBlock(lines, startIndex);
  if (/^[-*+]\s+/.test(trimmed)) return parseUnorderedListBlock(lines, startIndex);
  return parseParagraphBlock(lines, startIndex);
}
function parseMarkdownDocument(content) {
  const { lines, totalChars, shownChars, omittedLines, omittedChars } = boundMarkdownContent(content);
  const blocks = [];
  const tableCounter = { current: 0 };
  let i = 0;
  while (i < lines.length) {
    if (!(lines[i] ?? "").trim()) {
      i += 1;
      continue;
    }
    const parsed = parseNextMarkdownBlock(lines, i, tableCounter);
    blocks.push(parsed.block);
    i = parsed.nextIndex;
  }
  return { blocks, totalChars, shownChars, omittedLines, omittedChars };
}
function MarkdownView({
  content,
  compact = false,
  className
}) {
  const { blocks, totalChars, shownChars, omittedLines, omittedChars } = useMemo(
    () => parseMarkdownDocument(content),
    [content]
  );
  const truncated = omittedLines > 0 || omittedChars > 0;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cx("yg-markdown", className),
      "data-compact": compact ? "true" : void 0,
      "data-truncated": truncated ? "true" : void 0,
      children: [
        truncated && /* @__PURE__ */ jsx(
          HonestRealityTray,
          {
            title: "Document truncated \u2014 partial preview",
            reason: formatMarkdownTruncationReason(
              totalChars,
              shownChars,
              omittedLines,
              omittedChars
            ),
            tone: "stale"
          }
        ),
        blocks
      ]
    }
  );
}

export {
  extractMarkdownToc,
  MarkdownView
};
