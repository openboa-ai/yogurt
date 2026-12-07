"use client";
import { Fragment, useMemo, useState, type ReactNode } from "react";
import { cx, Icon } from "../foundation/foundation.js";
import { EmptyResult } from "./collections.js";
import { CodeBlock } from "./editorial.js";
import { SegmentedControl } from "../controls/navigation.js";

export type DiffLineKind = "ctx" | "add" | "del" | "hunk";

export interface ParsedDiffLine {
  kind: DiffLineKind;
  oldNum: number | null;
  newNum: number | null;
  text: string;
}

export interface ParsedDiffFile {
  id: string;
  oldPath: string;
  newPath: string;
  displayPath: string;
  status: "modified" | "added" | "deleted" | "renamed";
  binary?: boolean;
  added: number;
  removed: number;
  lines: ParsedDiffLine[];
}

function unquoteGitPath(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    return trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  }
  return trimmed;
}

function stripDiffPrefix(raw: string, prefix: "a/" | "b/"): string {
  // Strip optional tab-separated timestamp from standalone unified diff headers
  const withoutTs = raw.split("\t")[0] ?? raw;
  const unquoted = unquoteGitPath(withoutTs);
  return unquoted.startsWith(prefix) ? unquoted.slice(2) : unquoted;
}

export function parseUnifiedDiff(diff: string): ParsedDiffFile[] {
  if (!diff.trim()) return [];
  const normalized = diff.replace(/\r\n/g, "\n");
  const rawLines = normalized.endsWith("\n")
    ? normalized.slice(0, -1).split("\n")
    : normalized.split("\n");
  const files: ParsedDiffFile[] = [];
  let current: ParsedDiffFile | null = null;
  let sawGitHeader = false;
  let sawPlusHeader = false;
  let oldLine = 0;
  let newLine = 0;
  let oldRemaining = 0;
  let newRemaining = 0;

  const createFallbackFile = () => {
    const next: ParsedDiffFile = {
      id: `file-${files.length}`,
      oldPath: "diff",
      newPath: "diff",
      displayPath: "Changes",
      status: "modified",
      added: 0,
      removed: 0,
      lines: [],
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
        lines: [],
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
      const target = ensureFallbackFile();
      target.oldPath = unquoteGitPath(line.slice("rename from ".length));
      target.status = "renamed";
      continue;
    }
    if (!inHunk && line.startsWith("rename to ")) {
      const target = ensureFallbackFile();
      const dest = unquoteGitPath(line.slice("rename to ".length));
      target.newPath = dest;
      target.displayPath = dest;
      target.status = "renamed";
      continue;
    }
    if (!inHunk && (line.startsWith("Binary files ") || line.startsWith("GIT binary patch"))) {
      const target = ensureFallbackFile();
      target.binary = true;
      continue;
    }
    if (
      !inHunk &&
      (line.startsWith("index ") ||
        line.startsWith("old mode ") ||
        line.startsWith("new mode ") ||
        line.startsWith("similarity index ") ||
        line.startsWith("dissimilarity index ") ||
        line.startsWith("copy from ") ||
        line.startsWith("copy to "))
    ) {
      continue;
    }
    if (!inHunk && line.startsWith("--- ")) {
      const target =
        !current || (!sawGitHeader && (sawPlusHeader || current.lines.length > 0))
          ? createFallbackFile()
          : current;
      if (line.includes("/dev/null")) {
        target.status = "added";
      } else {
        const clean = stripDiffPrefix(line.slice(4), "a/");
        if (clean) {
          target.oldPath = clean;
          if (target.displayPath === "Changes") target.displayPath = clean;
        }
      }
      continue;
    }
    if (!inHunk && line.startsWith("+++ ")) {
      const target = ensureFallbackFile();
      sawPlusHeader = true;
      if (line.includes("/dev/null")) {
        target.status = "deleted";
      } else {
        const clean = stripDiffPrefix(line.slice(4), "b/");
        if (clean) {
          target.newPath = clean;
          target.displayPath = clean;
          target.id = `file-${files.indexOf(target)}-${clean}`;
        }
      }
      continue;
    }
    if (/^@@ -\d+/.test(line)) {
      const target = ensureFallbackFile();
      const hunkMatch = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(.*)$/.exec(line);
      if (hunkMatch) {
        oldLine = Number(hunkMatch[1]);
        oldRemaining = hunkMatch[2] !== undefined ? Number(hunkMatch[2]) : 1;
        newLine = Number(hunkMatch[3]);
        newRemaining = hunkMatch[4] !== undefined ? Number(hunkMatch[4]) : 1;
      }
      target.lines.push({ kind: "hunk", oldNum: null, newNum: null, text: line });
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

function buildUnifiedInlineMap(lines: ParsedDiffLine[]) {
  const map = new Map<number, ReturnType<typeof highlightInlineChange>>();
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

function highlightInlineChange(a: string, b: string) {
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
    bSuffix: b.slice(endB),
  };
}

function pairLinesForSplit(lines: ParsedDiffLine[]) {
  const rows: Array<{ left: ParsedDiffLine | null; right: ParsedDiffLine | null }> = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.kind === "hunk" || line.kind === "ctx") {
      rows.push({ left: line, right: line });
      i += 1;
    } else if (line.kind === "del") {
      const dels: ParsedDiffLine[] = [];
      const adds: ParsedDiffLine[] = [];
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

export function DiffViewer({
  diff,
  mode: controlledMode,
  onModeChange,
  defaultMode = "unified",
  hideToolbar = false,
  emptyTitle = "No changes",
  className,
}: {
  diff: string;
  mode?: "unified" | "split";
  onModeChange?: (mode: "unified" | "split") => void;
  defaultMode?: "unified" | "split";
  hideToolbar?: boolean;
  emptyTitle?: string;
  className?: string;
}) {
  const [internalMode, setInternalMode] = useState<"unified" | "split">(defaultMode);
  const mode = controlledMode ?? internalMode;
  const setMode = (next: "unified" | "split") => {
    if (controlledMode === undefined) setInternalMode(next);
    onModeChange?.(next);
  };
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const files = useMemo(() => parseUnifiedDiff(diff), [diff]);

  if (files.length === 0) {
    return <EmptyResult empty={emptyTitle} description="No file differences were found." />;
  }

  return (
    <div className={cx("yg-diff-viewer", className)}>
      {!hideToolbar && (
        <div className="yg-diff-toolbar">
          <span className="yg-meta">
            {files.length} {files.length === 1 ? "file" : "files"}
          </span>
          <SegmentedControl
            label="Diff layout"
            size="compact"
            value={mode}
            onValueChange={(next) => setMode(next as "unified" | "split")}
            options={[
              { id: "unified", label: "Unified" },
              { id: "split", label: "Split" },
            ]}
          />
        </div>
      )}

      {files.map((file) => {
        const isCollapsed = Boolean(collapsed[file.id]);
        const splitRows = mode === "split" ? pairLinesForSplit(file.lines) : [];
        const unifiedInline = mode === "unified" ? buildUnifiedInlineMap(file.lines) : null;
        return (
          <section key={file.id} className="yg-diff-file">
            <header className="yg-diff-file-head">
              <button
                type="button"
                className="yg-diff-file-toggle"
                aria-expanded={!isCollapsed}
                onClick={() =>
                  setCollapsed((prev) => ({ ...prev, [file.id]: !prev[file.id] }))
                }
              >
                <Icon name={isCollapsed ? "next" : "down"} size={14} />
                <Icon name="file-code" size={14} />
                <span className="yg-diff-file-path">{file.displayPath}</span>
              </button>
              <span className="yg-diff-stats">
                {file.added > 0 && <span className="yg-diff-stat-add">+{file.added}</span>}
                {file.removed > 0 && <span className="yg-diff-stat-del">−{file.removed}</span>}
              </span>
            </header>

            {!isCollapsed && (
              <div className="yg-diff-body">
                {file.binary ? (
                  <div className="yg-diff-empty-notice">Binary file changed.</div>
                ) : file.lines.length === 0 ? (
                  <div className="yg-diff-empty-notice">
                    {file.status === "renamed"
                      ? `Renamed from ${file.oldPath} to ${file.newPath} without content changes.`
                      : "No textual line changes."}
                  </div>
                ) : mode === "split" ? (
                  <div className="yg-diff-split-table">
                    {splitRows.map((pair, idx) => {
                      if (pair.left?.kind === "hunk") {
                        return (
                          <div key={idx} className="yg-diff-split-row">
                            <div className="yg-diff-split-hunk" data-kind="hunk">
                              <span className="yg-diff-num" aria-hidden="true">…</span>
                              <span className="yg-diff-sig" aria-hidden="true" />
                              <span className="yg-diff-code">{pair.left.text}</span>
                            </div>
                          </div>
                        );
                      }
                      const inline =
                        pair.left?.kind === "del" && pair.right?.kind === "add"
                          ? highlightInlineChange(pair.left.text, pair.right.text)
                          : null;
                      return (
                        <div key={idx} className="yg-diff-split-row">
                          <div className="yg-diff-split-cell" data-kind={pair.left?.kind ?? "empty"}>
                            <span className="yg-diff-num">{pair.left?.oldNum ?? ""}</span>
                            <span className="yg-diff-sig" aria-hidden="true">
                              {pair.left?.kind === "del" ? "−" : " "}
                            </span>
                            <span className="yg-diff-code">
                              {inline ? (
                                <>
                                  {inline.aPrefix}
                                  <mark className="yg-diff-mark-del">{inline.aMid}</mark>
                                  {inline.aSuffix}
                                </>
                              ) : (
                                (pair.left?.text ?? "")
                              )}
                            </span>
                          </div>
                          <div className="yg-diff-split-cell" data-kind={pair.right?.kind ?? "empty"}>
                            <span className="yg-diff-num">{pair.right?.newNum ?? ""}</span>
                            <span className="yg-diff-sig" aria-hidden="true">
                              {pair.right?.kind === "add" ? "+" : " "}
                            </span>
                            <span className="yg-diff-code">
                              {inline ? (
                                <>
                                  {inline.bPrefix}
                                  <mark className="yg-diff-mark-add">{inline.bMid}</mark>
                                  {inline.bSuffix}
                                </>
                              ) : (
                                (pair.right?.text ?? "")
                              )}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="yg-diff-unified-table">
                    {file.lines.map((line, idx) => {
                      const inline = unifiedInline?.get(idx) ?? null;
                      return (
                        <div key={idx} className="yg-diff-line" data-kind={line.kind}>
                          <span className="yg-diff-num">{line.kind === "hunk" ? "" : (line.oldNum ?? "")}</span>
                          <span className="yg-diff-num">{line.kind === "hunk" ? "…" : (line.newNum ?? "")}</span>
                          <span className="yg-diff-sig" aria-hidden="true">
                            {line.kind === "add"
                              ? "+"
                              : line.kind === "del"
                                ? "−"
                                : " "}
                          </span>
                          <span className="yg-diff-code">
                            {inline && line.kind === "del" ? (
                              <>
                                {inline.aPrefix}
                                <mark className="yg-diff-mark-del">{inline.aMid}</mark>
                                {inline.aSuffix}
                              </>
                            ) : inline && line.kind === "add" ? (
                              <>
                                {inline.bPrefix}
                                <mark className="yg-diff-mark-add">{inline.bMid}</mark>
                                {inline.bSuffix}
                              </>
                            ) : (
                              line.text || " "
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

export interface TocHeading {
  id: string;
  level: 1 | 2 | 3 | 4 | 5 | 6;
  text: string;
}

const HEADING_RE = /^(#{1,6})\s+(.+)$/;

function slugifyHeading(text: string, idx: number): string {
  const base = text
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");
  return base ? `${base}-${idx}` : `section-${idx}`;
}

export function extractMarkdownToc(content: string): TocHeading[] {
  const headings: TocHeading[] = [];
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
      const level = Math.min(6, Math.max(1, match[1].length)) as 1 | 2 | 3 | 4 | 5 | 6;
      const text = match[2].replace(/[`*_~]/g, "").trim();
      headings.push({ id: slugifyHeading(match[2], i), level, text });
    }
  }
  return headings;
}

function sanitizeMarkdownHref(raw: string): string | null {
  // Strip ASCII control chars & surrounding whitespace before scheme checks
  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, "").trim();
  if (!cleaned) return null;
  if (cleaned.startsWith("#")) return cleaned;
  if (cleaned.startsWith("/") && !cleaned.startsWith("//")) return cleaned;
  if (/^https?:\/\/\S+$/i.test(cleaned)) return cleaned;
  if (/^mailto:[^\s@]+@[^\s@]+$/i.test(cleaned)) return cleaned;
  return null;
}

function renderInlineMarkdown(line: string, keyPrefix: string, depth = 0): ReactNode[] {
  if (depth > 4) return [line];
  const nodes: ReactNode[] = [];
  const regex =
    /(\*\*[^*]+\*\*|~~[^~]+~~|\*[^*\s][^*]*\*|`[^`]+`|\[([^\]]+)\]\(([^)\s]+)\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;
  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) nodes.push(line.slice(lastIndex, match.index));
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${idx}`}>
          {renderInlineMarkdown(token.slice(2, -2), `${keyPrefix}-b-${idx}`, depth + 1)}
        </strong>,
      );
    } else if (token.startsWith("~~") && token.endsWith("~~")) {
      nodes.push(
        <del key={`${keyPrefix}-d-${idx}`}>
          {renderInlineMarkdown(token.slice(2, -2), `${keyPrefix}-d-${idx}`, depth + 1)}
        </del>,
      );
    } else if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      nodes.push(
        <em key={`${keyPrefix}-i-${idx}`}>
          {renderInlineMarkdown(token.slice(1, -1), `${keyPrefix}-i-${idx}`, depth + 1)}
        </em>,
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code key={`${keyPrefix}-c-${idx}`} className="yg-md-inline-code">
          {token.slice(1, -1)}
        </code>,
      );
    } else if (match[2] && match[3]) {
      const safeHref = sanitizeMarkdownHref(match[3]);
      if (safeHref) {
        const isExternal = /^https?:\/\//i.test(safeHref);
        nodes.push(
          <a
            key={`${keyPrefix}-a-${idx}`}
            href={safeHref}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="yg-link"
          >
            {renderInlineMarkdown(match[2], `${keyPrefix}-a-${idx}`, depth + 1)}
          </a>,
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

function splitTableRow(row: string): string[] {
  return row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
}

function isTableDivider(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|")) return false;
  const cells = splitTableRow(trimmed);
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}

function isMarkdownBlockStart(lines: string[], idx: number): boolean {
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

export function MarkdownView({
  content,
  compact = false,
  className,
}: {
  content: string;
  compact?: boolean;
  className?: string;
}) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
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
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith(fence)) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push(<CodeBlock key={`code-${i}`} language={lang} code={codeLines.join("\n")} />);
      continue;
    }

    if (/^(?:---+|\*\*\*+|___+)$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="yg-divider" />);
      i += 1;
      continue;
    }

    const headingMatch = HEADING_RE.exec(trimmed);
    if (headingMatch) {
      const level = Math.min(6, Math.max(1, headingMatch[1].length)) as 1 | 2 | 3 | 4 | 5 | 6;
      const id = slugifyHeading(headingMatch[2], i);
      const inner = renderInlineMarkdown(headingMatch[2], `h-${i}`);
      const Tag = `h${level}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
      blocks.push(
        <Tag key={`h-${i}`} id={id} className="yg-heading" data-level={level}>
          {inner}
        </Tag>,
      );
      i += 1;
      continue;
    }

    if (trimmed.includes("|") && i + 1 < lines.length && isTableDivider(lines[i + 1])) {
      const headers = splitTableRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes("|")) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      blocks.push(
        <div key={`tbl-${i}`} className="yg-table-scroll">
          <table className="yg-table">
            <thead>
              <tr>
                {headers.map((h, hIdx) => (
                  <th key={hIdx} scope="col">
                    {renderInlineMarkdown(h, `th-${i}-${hIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, rIdx) => (
                <tr key={rIdx}>
                  {headers.map((_, cIdx) => (
                    <td key={cIdx}>
                      {renderInlineMarkdown(r[cIdx] ?? "", `td-${i}-${rIdx}-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    if (/^>(?:\s|$)/.test(trimmed)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^>(?:\s|$)/.test(lines[i].trim())) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push(
        <blockquote key={`q-${i}`} className="yg-md-quote">
          {renderInlineMarkdown(quoteLines.filter(Boolean).join(" "), `q-${i}`)}
        </blockquote>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="yg-md-olist">
          {items.map((item, idx) => (
            <li key={`oli-${i}-${idx}`}>{renderInlineMarkdown(item, `oli-${i}-${idx}`)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    if (/^[-*+]\s+/.test(trimmed)) {
      const items: Array<{ checked: boolean | null; text: string }> = [];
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
        <ul key={`ul-${i}`} className="yg-md-list">
          {items.map((item, idx) => (
            <li
              key={`li-${i}-${idx}`}
              className={item.checked !== null ? "yg-md-task-item" : undefined}
            >
              {item.checked !== null && (
                <span
                  className="yg-md-checkbox"
                  data-checked={item.checked ? "true" : "false"}
                  aria-hidden="true"
                >
                  {item.checked && <Icon name="check" size={14} />}
                </span>
              )}
              <span>{renderInlineMarkdown(item.text, `li-${i}-${idx}`)}</span>
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    const paraLines: string[] = [];
    while (i < lines.length && !isMarkdownBlockStart(lines, i)) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length === 0) {
      paraLines.push(trimmed);
      i += 1;
    }
    blocks.push(
      <p key={`p-${i}`} className="yg-md-para">
        {renderInlineMarkdown(paraLines.join(" "), `p-${i}`).map((node, idx) => (
          <Fragment key={idx}>{node}</Fragment>
        ))}
      </p>,
    );
  }

  return (
    <div className={cx("yg-markdown", className)} data-compact={compact ? "true" : undefined}>
      {blocks}
    </div>
  );
}
