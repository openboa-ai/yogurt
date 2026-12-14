"use client";
import { type ReactNode, useMemo } from "react";
import { cx, Icon } from "../foundation/foundation.js";
import { HonestRealityTray } from "./atelier-instruments.js";
import { CodeBlock } from "./editorial.js";

const MAX_MARKDOWN_CHARS = 250_000;
const MAX_MARKDOWN_LINES = 5_000;

interface BoundedMarkdown {
  readonly lines: string[];
  readonly totalChars: number;
  readonly shownChars: number;
  readonly omittedChars: number;
  readonly omittedLines: number;
}

function safeCharSliceEnd(content: string, limit: number): number {
  let end = Math.min(content.length, limit);
  if (end <= 0 || end >= content.length) return end;
  const prev = content.charCodeAt(end - 1);
  const next = content.charCodeAt(end);
  if (prev >= 0xd800 && prev <= 0xdbff && next >= 0xdc00 && next <= 0xdfff) {
    end -= 1;
  } else if (prev === 0x0d && next === 0x0a) {
    end -= 1;
  }
  return end;
}

function boundMarkdownContent(content: string): BoundedMarkdown {
  const totalChars = content.length;
  const cutEnd =
    totalChars > MAX_MARKDOWN_CHARS ? safeCharSliceEnd(content, MAX_MARKDOWN_CHARS) : totalChars;
  const omittedChars = totalChars - cutEnd;
  const boundedText = omittedChars > 0 ? content.slice(0, cutEnd) : content;
  const allLines = boundedText.replace(/\r\n/g, "\n").split("\n");
  const omittedLines =
    allLines.length > MAX_MARKDOWN_LINES ? allLines.length - MAX_MARKDOWN_LINES : 0;
  const lines = omittedLines > 0 ? allLines.slice(0, MAX_MARKDOWN_LINES) : allLines;
  const shownChars = omittedLines > 0 ? lines.join("\n").length : cutEnd;
  return { lines, totalChars, shownChars, omittedChars, omittedLines };
}

function formatMarkdownTruncationReason(
  totalChars: number,
  shownChars: number,
  omittedLines: number,
  omittedChars: number,
): string {
  if (omittedLines > 0 && omittedChars > 0) {
    return `Partial preview: showing first ${MAX_MARKDOWN_LINES.toLocaleString("en-US")} lines (${shownChars.toLocaleString("en-US")} of ${totalChars.toLocaleString("en-US")} characters). Open the source file to inspect the full document.`;
  }
  if (omittedLines > 0) {
    return `Partial preview: showing first ${MAX_MARKDOWN_LINES.toLocaleString("en-US")} lines (${omittedLines.toLocaleString("en-US")} omitted). Open the source file to inspect the full document.`;
  }
  return `Partial preview: showing first ${shownChars.toLocaleString("en-US")} of ${totalChars.toLocaleString("en-US")} characters (${omittedChars.toLocaleString("en-US")} omitted). Open the source file to inspect the full document.`;
}

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface TocHeading {
  id: string;
  level: HeadingLevel;
  text: string;
}

const HEADING_RE = /^(#{1,6})\s+(.+)$/;

function toHeadingLevel(count: number): HeadingLevel {
  if (count <= 1) return 1;
  if (count === 2) return 2;
  if (count === 3) return 3;
  if (count === 4) return 4;
  if (count === 5) return 5;
  return 6;
}

function renderHeadingBlock(
  level: HeadingLevel,
  key: string,
  id: string,
  children: ReactNode,
): ReactNode {
  const props = { id, className: "yg-heading", "data-level": level };
  switch (level) {
    case 1:
      return (
        <h1 key={key} {...props}>
          {children}
        </h1>
      );
    case 2:
      return (
        <h2 key={key} {...props}>
          {children}
        </h2>
      );
    case 3:
      return (
        <h3 key={key} {...props}>
          {children}
        </h3>
      );
    case 4:
      return (
        <h4 key={key} {...props}>
          {children}
        </h4>
      );
    case 5:
      return (
        <h5 key={key} {...props}>
          {children}
        </h5>
      );
    case 6:
      return (
        <h6 key={key} {...props}>
          {children}
        </h6>
      );
  }
}

function slugifyHeading(text: string, idx: number): string {
  const base = text
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");
  return base ? `${base}-${idx}` : `section-${idx}`;
}

/**
 * Extract Markdown headings for navigation. Applies the same 250,000-character /
 * 5,000-line preview ceiling as `MarkdownView`, so headings beyond that prefix are omitted.
 */
export function extractMarkdownToc(content: string): TocHeading[] {
  const headings: TocHeading[] = [];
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

function stripAsciiControlChars(raw: string): string {
  let out = "";
  for (let i = 0; i < raw.length; i += 1) {
    const code = raw.charCodeAt(i);
    if (code > 0x1f && code !== 0x7f) out += raw[i] ?? "";
  }
  return out;
}

function sanitizeMarkdownHref(raw: string): string | null {
  // Strip ASCII control chars & surrounding whitespace before scheme checks
  const cleaned = stripAsciiControlChars(raw).trim();
  if (!cleaned) return null;
  if (cleaned.startsWith("#")) return cleaned;
  if (cleaned.startsWith("/") && !cleaned.startsWith("//")) return cleaned;
  if (/^https?:\/\/\S+$/i.test(cleaned)) return cleaned;
  if (/^mailto:[^\s@]+@[^\s@]+$/i.test(cleaned)) return cleaned;
  return null;
}

function renderMarkdownLink(label: string, href: string, key: string, depth: number): ReactNode {
  const safeHref = sanitizeMarkdownHref(href);
  if (!safeHref) return label;
  const isExternal = /^https?:\/\//i.test(safeHref);
  return (
    <a
      key={key}
      href={safeHref}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className="yg-link"
    >
      {renderInlineMarkdown(label, key, depth + 1)}
    </a>
  );
}

function renderInlineToken(
  match: RegExpMatchArray,
  keyPrefix: string,
  idx: number,
  depth: number,
): ReactNode | null {
  const token = match[0];
  if (token.startsWith("**") && token.endsWith("**")) {
    const key = `${keyPrefix}-b-${idx}`;
    return <strong key={key}>{renderInlineMarkdown(token.slice(2, -2), key, depth + 1)}</strong>;
  }
  if (token.startsWith("~~") && token.endsWith("~~")) {
    const key = `${keyPrefix}-d-${idx}`;
    return <del key={key}>{renderInlineMarkdown(token.slice(2, -2), key, depth + 1)}</del>;
  }
  if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
    const key = `${keyPrefix}-i-${idx}`;
    return <em key={key}>{renderInlineMarkdown(token.slice(1, -1), key, depth + 1)}</em>;
  }
  if (token.startsWith("`") && token.endsWith("`")) {
    return (
      <code key={`${keyPrefix}-c-${idx}`} className="yg-md-inline-code">
        {token.slice(1, -1)}
      </code>
    );
  }
  if (match[2] && match[3]) {
    return renderMarkdownLink(match[2], match[3], `${keyPrefix}-a-${idx}`, depth);
  }
  return null;
}

function renderInlineMarkdown(line: string, keyPrefix: string, depth = 0): ReactNode[] {
  if (depth > 4) return [line];
  const nodes: ReactNode[] = [];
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

function splitTableRow(row: string): string[] {
  return row
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

function isTableDivider(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|")) return false;
  const cells = splitTableRow(trimmed);
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}

function isTableStart(lines: string[], idx: number): boolean {
  const current = lines[idx];
  const next = lines[idx + 1];
  return Boolean(current?.trim().includes("|") && next !== undefined && isTableDivider(next));
}

function isMarkdownBlockStart(lines: string[], idx: number): boolean {
  const raw = lines[idx];
  if (raw === undefined) return true;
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

interface ParsedMarkdownBlock {
  block: ReactNode;
  nextIndex: number;
}

function parseFencedCodeBlock(lines: string[], startIndex: number): ParsedMarkdownBlock {
  const trimmed = (lines[startIndex] ?? "").trim();
  const fence = trimmed.startsWith("~~~") ? "~~~" : "```";
  const lang = trimmed.slice(3).trim() || "text";
  const codeLines: string[] = [];
  let i = startIndex + 1;
  while (i < lines.length) {
    const raw = lines[i];
    if (raw === undefined || raw.trim().startsWith(fence)) break;
    codeLines.push(raw);
    i += 1;
  }
  if (i < lines.length) i += 1;
  return {
    block: <CodeBlock key={`code-${i}`} language={lang} code={codeLines.join("\n")} />,
    nextIndex: i,
  };
}

function parseTableBlock(
  lines: string[],
  startIndex: number,
  tableNumber: number,
): ParsedMarkdownBlock {
  const rawHeaders = splitTableRow(lines[startIndex] ?? "");
  let i = startIndex + 2;
  const rawRows: string[][] = [];
  while (i < lines.length) {
    const raw = lines[i];
    if (raw === undefined || !raw.trim().includes("|")) break;
    rawRows.push(splitTableRow(raw));
    i += 1;
  }
  const headers = rawHeaders.map((text, col) => ({ id: `th-${i}-${col}`, text }));
  const rows = rawRows.map((cells, rowIdx) => ({
    id: `tr-${i}-${rowIdx}`,
    cells: headers.map((header, col) => ({
      id: `td-${i}-${rowIdx}-${header.id}`,
      text: cells[col] ?? "",
    })),
  }));
  return {
    block: (
      <section
        key={`tbl-${i}`}
        className="yg-table-scroll"
        tabIndex={0}
        aria-label={`Scrollable table ${tableNumber}`}
      >
        <table className="yg-table">
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header.id} scope="col">
                  {renderInlineMarkdown(header.text, header.id)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {row.cells.map((cell) => (
                  <td key={cell.id}>{renderInlineMarkdown(cell.text, cell.id)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    ),
    nextIndex: i,
  };
}

function parseBlockquoteBlock(lines: string[], startIndex: number): ParsedMarkdownBlock {
  const quoteLines: string[] = [];
  let i = startIndex;
  while (i < lines.length) {
    const trimmed = lines[i]?.trim();
    if (trimmed === undefined || !/^>(?:\s|$)/.test(trimmed)) break;
    quoteLines.push(trimmed.replace(/^>\s?/, ""));
    i += 1;
  }
  return {
    block: (
      <blockquote key={`q-${i}`} className="yg-md-quote">
        {renderInlineMarkdown(quoteLines.filter(Boolean).join(" "), `q-${i}`)}
      </blockquote>
    ),
    nextIndex: i,
  };
}

function parseOrderedListBlock(lines: string[], startIndex: number): ParsedMarkdownBlock {
  const items: Array<{ id: string; text: string }> = [];
  let i = startIndex;
  while (i < lines.length) {
    const trimmed = lines[i]?.trim();
    if (trimmed === undefined || !/^\d+\.\s+/.test(trimmed)) break;
    items.push({ id: `oli-${startIndex}-${i}`, text: trimmed.replace(/^\d+\.\s+/, "") });
    i += 1;
  }
  return {
    block: (
      <ol key={`ol-${i}`} className="yg-md-olist">
        {items.map((item) => (
          <li key={item.id}>{renderInlineMarkdown(item.text, item.id)}</li>
        ))}
      </ol>
    ),
    nextIndex: i,
  };
}

function parseUnorderedListBlock(lines: string[], startIndex: number): ParsedMarkdownBlock {
  const items: Array<{ id: string; checked: boolean | null; text: string }> = [];
  let i = startIndex;
  while (i < lines.length) {
    const trimmed = lines[i]?.trim();
    if (trimmed === undefined || !/^[-*+]\s+/.test(trimmed)) break;
    const body = trimmed.replace(/^[-*+]\s+/, "");
    const taskMatch = /^\[([ xX])\]\s+(.*)$/.exec(body);
    const mark = taskMatch?.[1];
    const taskText = taskMatch?.[2];
    if (mark !== undefined && taskText !== undefined) {
      items.push({
        id: `li-${startIndex}-${i}`,
        checked: mark.toLowerCase() === "x",
        text: taskText,
      });
    } else {
      items.push({ id: `li-${startIndex}-${i}`, checked: null, text: body });
    }
    i += 1;
  }
  return {
    block: (
      <ul key={`ul-${i}`} className="yg-md-list">
        {items.map((item) => (
          <li key={item.id} className={item.checked !== null ? "yg-md-task-item" : undefined}>
            {item.checked !== null && (
              <span
                className="yg-md-checkbox"
                data-checked={item.checked ? "true" : "false"}
                aria-hidden="true"
              >
                {item.checked && <Icon name="check" size={14} />}
              </span>
            )}
            <span>{renderInlineMarkdown(item.text, item.id)}</span>
          </li>
        ))}
      </ul>
    ),
    nextIndex: i,
  };
}

function parseParagraphBlock(lines: string[], startIndex: number): ParsedMarkdownBlock {
  const paraLines: string[] = [];
  let i = startIndex;
  while (i < lines.length && !isMarkdownBlockStart(lines, i)) {
    const raw = lines[i];
    if (raw === undefined) break;
    paraLines.push(raw.trim());
    i += 1;
  }
  if (paraLines.length === 0) {
    paraLines.push((lines[startIndex] ?? "").trim());
    i = startIndex + 1;
  }
  return {
    block: (
      <p key={`p-${i}`} className="yg-md-para">
        {renderInlineMarkdown(paraLines.join(" "), `p-${i}`)}
      </p>
    ),
    nextIndex: i,
  };
}

function parseNextMarkdownBlock(
  lines: string[],
  startIndex: number,
  tableCounter: { current: number },
): ParsedMarkdownBlock {
  const trimmed = (lines[startIndex] ?? "").trim();
  if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) {
    return parseFencedCodeBlock(lines, startIndex);
  }
  if (/^(?:---+|\*\*\*+|___+)$/.test(trimmed)) {
    return {
      block: <hr key={`hr-${startIndex}`} className="yg-divider" />,
      nextIndex: startIndex + 1,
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
      nextIndex: startIndex + 1,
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

function parseMarkdownDocument(content: string): {
  readonly blocks: ReactNode[];
  readonly totalChars: number;
  readonly shownChars: number;
  readonly omittedLines: number;
  readonly omittedChars: number;
} {
  const { lines, totalChars, shownChars, omittedLines, omittedChars } =
    boundMarkdownContent(content);
  const blocks: ReactNode[] = [];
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

/**
 * Render structured Markdown safely. Inputs exceeding 250,000 characters or 5,000 lines
 * render a bounded prefix with an `HonestRealityTray` partial-preview notice; the host
 * must provide access to the full source document when truncation occurs.
 */
export function MarkdownView({
  content,
  compact = false,
  className,
}: {
  content: string;
  compact?: boolean;
  className?: string;
}) {
  const { blocks, totalChars, shownChars, omittedLines, omittedChars } = useMemo(
    () => parseMarkdownDocument(content),
    [content],
  );
  const truncated = omittedLines > 0 || omittedChars > 0;

  return (
    <div
      className={cx("yg-markdown", className)}
      data-compact={compact ? "true" : undefined}
      data-truncated={truncated ? "true" : undefined}
    >
      {truncated && (
        <HonestRealityTray
          title="Document truncated — partial preview"
          reason={formatMarkdownTruncationReason(
            totalChars,
            shownChars,
            omittedLines,
            omittedChars,
          )}
          tone="stale"
        />
      )}
      {blocks}
    </div>
  );
}
