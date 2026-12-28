"use client";
import { type ReactNode, useMemo, useState } from "react";
import { Button } from "../controls/actions.js";
import { Badge } from "../controls/feedback.js";
import { SegmentedControl } from "../controls/navigation.js";
import { PressTarget } from "../controls/press-target.js";
import { cx, Icon } from "../foundation/foundation.js";
import { type DiffRiskTier, normalizeRiskTier, RISK_TIER_META } from "../foundation/risk-tier.js";
import { HonestRealityTray } from "./atelier-instruments.js";
import { EmptyResult } from "./collections.js";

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
  truncated?: boolean;
  added: number;
  removed: number;
  lines: ParsedDiffLine[];
}

function unescapeGitQuoted(body: string): string {
  let out = "";
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i];
    if (ch === "\\" && i + 1 < body.length) {
      const next = body[i + 1];
      if (next === '"' || next === "\\") {
        out += next;
        i += 1;
        continue;
      }
      out += `\\${next}`;
      i += 1;
      continue;
    }
    out += ch ?? "";
  }
  return out;
}

function unquoteGitPath(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    return unescapeGitQuoted(trimmed.slice(1, -1));
  }
  return trimmed;
}

function stripDiffPrefix(raw: string, prefix: "a/" | "b/"): string {
  // Strip optional tab-separated timestamp from standalone unified diff headers
  const withoutTs = raw.split("\t")[0] ?? raw;
  const unquoted = unquoteGitPath(withoutTs);
  return unquoted.startsWith(prefix) ? unquoted.slice(2) : unquoted;
}

interface DiffParseState {
  files: ParsedDiffFile[];
  current: ParsedDiffFile | null;
  omittedFiles: number;
  sawGitHeader: boolean;
  sawPlusHeader: boolean;
  oldLine: number;
  newLine: number;
  oldRemaining: number;
  newRemaining: number;
}

const IGNORED_DIFF_METADATA_PREFIXES = [
  "index ",
  "old mode ",
  "new mode ",
  "similarity index ",
  "dissimilarity index ",
  "copy from ",
  "copy to ",
];

function createFallbackDiffFile(state: DiffParseState): ParsedDiffFile | null {
  if (state.files.length >= MAX_DIFF_FILES) {
    state.current = null;
    state.oldRemaining = 0;
    state.newRemaining = 0;
    return null;
  }
  const next: ParsedDiffFile = {
    id: `file-${state.files.length}`,
    oldPath: "diff",
    newPath: "diff",
    displayPath: "Changes",
    status: "modified",
    added: 0,
    removed: 0,
    lines: [],
  };
  state.current = next;
  state.sawGitHeader = false;
  state.sawPlusHeader = false;
  state.files.push(next);
  return next;
}

function ensureDiffFile(state: DiffParseState): ParsedDiffFile | null {
  return state.current ?? createFallbackDiffFile(state);
}

const MAX_DIFF_LINES = 25_000;
const MAX_DIFF_FILES = 250;

function readGitHeaderToken(
  text: string,
  start: number,
): { readonly value: string; readonly next: number } | null {
  if (text[start] !== '"') return null;
  let i = start + 1;
  let rawBody = "";
  while (i < text.length) {
    const ch = text[i];
    if (ch === "\\" && i + 1 < text.length) {
      rawBody += `\\${text[i + 1] ?? ""}`;
      i += 2;
      continue;
    }
    if (ch === '"') return { value: unescapeGitQuoted(rawBody), next: i + 1 };
    rawBody += ch ?? "";
    i += 1;
  }
  return null;
}

function stripLeadingPrefix(path: string, prefix: "a/" | "b/"): string {
  return path.startsWith(prefix) ? path.slice(2) : path;
}

function parseGitDiffHeaderPaths(line: string): readonly [string, string] {
  const rest = line.slice("diff --git ".length).trim();
  const firstQuoted = readGitHeaderToken(rest, 0);
  if (firstQuoted) {
    const tail = rest.slice(firstQuoted.next).trimStart();
    const secondQuoted = readGitHeaderToken(tail, 0);
    const rawNew = secondQuoted ? secondQuoted.value : tail;
    return [stripLeadingPrefix(firstQuoted.value, "a/"), stripLeadingPrefix(rawNew, "b/")];
  }
  const quotedSecondIdx = rest.indexOf(' "b/');
  if (quotedSecondIdx >= 0) {
    const rawOld = rest.slice(0, quotedSecondIdx);
    const secondQuoted = readGitHeaderToken(rest, quotedSecondIdx + 1);
    const rawNew = secondQuoted ? secondQuoted.value : rest.slice(quotedSecondIdx + 1);
    return [stripLeadingPrefix(rawOld, "a/"), stripLeadingPrefix(rawNew, "b/")];
  }
  // Unquoted paths with spaces: prefer symmetric `a/<p> b/<p>` match before fallback split.
  if (rest.startsWith("a/")) {
    const half = Math.floor((rest.length - 1) / 2);
    if (rest.length % 2 === 1 && rest[half] === " " && rest.slice(half + 1, half + 3) === "b/") {
      const left = rest.slice(2, half);
      const right = rest.slice(half + 3);
      if (left === right) return [left, right];
    }
  }
  const plain = /^a\/(.+?) b\/(.+)$/.exec(rest);
  const oldPath = unquoteGitPath(plain?.[1] ?? "unknown");
  const newPath = unquoteGitPath(plain?.[2] ?? oldPath);
  return [oldPath, newPath];
}

function startGitDiffHeader(state: DiffParseState, line: string) {
  state.oldRemaining = 0;
  state.newRemaining = 0;
  if (state.files.length >= MAX_DIFF_FILES) {
    state.current = null;
    state.omittedFiles += 1;
    return;
  }
  const [oldPath, newPath] = parseGitDiffHeaderPaths(line);
  state.current = {
    id: `file-${state.files.length}-${newPath}`,
    oldPath,
    newPath,
    displayPath: newPath === "/dev/null" ? oldPath : newPath,
    status: oldPath !== newPath ? "renamed" : "modified",
    added: 0,
    removed: 0,
    lines: [],
  };
  state.sawGitHeader = true;
  state.sawPlusHeader = false;
  state.files.push(state.current);
}

function applyRenameMetadata(state: DiffParseState, line: string): boolean {
  if (line.startsWith("rename from ")) {
    const target = ensureDiffFile(state);
    if (target) {
      target.oldPath = unquoteGitPath(line.slice("rename from ".length));
      target.status = "renamed";
    }
    return true;
  }
  if (line.startsWith("rename to ")) {
    const target = ensureDiffFile(state);
    if (target) {
      const dest = unquoteGitPath(line.slice("rename to ".length));
      target.newPath = dest;
      target.displayPath = dest;
      target.status = "renamed";
    }
    return true;
  }
  return false;
}

function applyDiffMetadata(state: DiffParseState, line: string): boolean {
  if (line.startsWith("new file mode")) {
    if (state.current) state.current.status = "added";
    return true;
  }
  if (line.startsWith("deleted file mode")) {
    if (state.current) state.current.status = "deleted";
    return true;
  }
  if (applyRenameMetadata(state, line)) return true;
  if (line.startsWith("Binary files ") || line.startsWith("GIT binary patch")) {
    const target = ensureDiffFile(state);
    if (target) target.binary = true;
    return true;
  }
  return IGNORED_DIFF_METADATA_PREFIXES.some((prefix) => line.startsWith(prefix));
}

function applyMinusFileHeader(state: DiffParseState, line: string) {
  const needsFreshFile =
    !state.current ||
    (!state.sawGitHeader && (state.sawPlusHeader || state.current.lines.length > 0));
  if (needsFreshFile && state.files.length >= MAX_DIFF_FILES) {
    state.current = null;
    state.oldRemaining = 0;
    state.newRemaining = 0;
    state.omittedFiles += 1;
    return;
  }
  const target = needsFreshFile ? createFallbackDiffFile(state) : ensureDiffFile(state);
  if (!target) return;
  if (line.includes("/dev/null")) {
    target.status = "added";
    return;
  }
  const clean = stripDiffPrefix(line.slice(4), "a/");
  if (clean) {
    target.oldPath = clean;
    if (target.displayPath === "Changes") target.displayPath = clean;
  }
}

function applyPlusFileHeader(state: DiffParseState, line: string) {
  const target = ensureDiffFile(state);
  if (!target) return;
  state.sawPlusHeader = true;
  if (line.includes("/dev/null")) {
    target.status = "deleted";
    return;
  }
  const clean = stripDiffPrefix(line.slice(4), "b/");
  if (clean) {
    target.newPath = clean;
    target.displayPath = clean;
    target.id = `file-${state.files.indexOf(target)}-${clean}`;
  }
}

function applyHunkHeader(state: DiffParseState, line: string) {
  const target = ensureDiffFile(state);
  if (!target) return;
  const hunkMatch = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(.*)$/.exec(line);
  if (hunkMatch) {
    state.oldLine = Number(hunkMatch[1]);
    state.oldRemaining = hunkMatch[2] !== undefined ? Number(hunkMatch[2]) : 1;
    state.newLine = Number(hunkMatch[3]);
    state.newRemaining = hunkMatch[4] !== undefined ? Number(hunkMatch[4]) : 1;
  }
  target.lines.push({ kind: "hunk", oldNum: null, newNum: null, text: line });
}

function stepOldCursor(state: DiffParseState) {
  if (state.oldLine > 0) state.oldLine += 1;
  if (state.oldRemaining > 0) state.oldRemaining -= 1;
}

function stepNewCursor(state: DiffParseState) {
  if (state.newLine > 0) state.newLine += 1;
  if (state.newRemaining > 0) state.newRemaining -= 1;
}

function applyDiffBodyLine(state: DiffParseState, line: string) {
  const target = ensureDiffFile(state);
  if (!target) return;
  if (line.startsWith("+")) {
    target.added += 1;
    target.lines.push({
      kind: "add",
      oldNum: null,
      newNum: state.newLine || null,
      text: line.slice(1),
    });
    stepNewCursor(state);
    return;
  }
  if (line.startsWith("-")) {
    target.removed += 1;
    target.lines.push({
      kind: "del",
      oldNum: state.oldLine || null,
      newNum: null,
      text: line.slice(1),
    });
    stepOldCursor(state);
    return;
  }
  const text = line.startsWith(" ") ? line.slice(1) : line;
  target.lines.push({
    kind: "ctx",
    oldNum: state.oldLine || null,
    newNum: state.newLine || null,
    text,
  });
  stepOldCursor(state);
  stepNewCursor(state);
}

function processDiffLine(state: DiffParseState, line: string) {
  if (line.startsWith("diff --git ")) {
    startGitDiffHeader(state, line);
    return;
  }
  const inHunk = state.oldRemaining > 0 || state.newRemaining > 0;
  if (!inHunk) {
    if (applyDiffMetadata(state, line)) return;
    if (line.startsWith("--- ")) {
      applyMinusFileHeader(state, line);
      return;
    }
    if (line.startsWith("+++ ")) {
      applyPlusFileHeader(state, line);
      return;
    }
  }
  if (/^@@ -\d+/.test(line)) {
    applyHunkHeader(state, line);
    return;
  }
  if (line.startsWith("\\ No newline at end of file")) return;
  if (!inHunk && (!line.trim() || state.current?.binary)) return;
  applyDiffBodyLine(state, line);
}

interface DetailedDiffParse {
  readonly files: ParsedDiffFile[];
  readonly omittedFiles: number;
  readonly omittedLines: number;
}

function parseUnifiedDiffDetailed(diff: string): DetailedDiffParse {
  if (!diff.trim()) return { files: [], omittedFiles: 0, omittedLines: 0 };
  const normalized = diff.replace(/\r\n/g, "\n");
  const rawLines = normalized.endsWith("\n")
    ? normalized.slice(0, -1).split("\n")
    : normalized.split("\n");
  const state: DiffParseState = {
    files: [],
    current: null,
    omittedFiles: 0,
    sawGitHeader: false,
    sawPlusHeader: false,
    oldLine: 0,
    newLine: 0,
    oldRemaining: 0,
    newRemaining: 0,
  };
  const limit = Math.min(rawLines.length, MAX_DIFF_LINES);
  for (let i = 0; i < limit; i += 1) {
    const line = rawLines[i];
    if (line !== undefined) processDiffLine(state, line);
  }
  const omittedLines = Math.max(0, rawLines.length - MAX_DIFF_LINES);
  if (omittedLines > 0 && state.current) {
    state.current.truncated = true;
  }
  return { files: state.files, omittedFiles: state.omittedFiles, omittedLines };
}

export function parseUnifiedDiff(diff: string): ParsedDiffFile[] {
  return parseUnifiedDiffDetailed(diff).files;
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

type InlineDiffParts = ReturnType<typeof highlightInlineChange>;

function advanceKindRun(lines: ParsedDiffLine[], start: number, kind: DiffLineKind): number {
  let idx = start;
  while (idx < lines.length && lines[idx]?.kind === kind) idx += 1;
  return idx;
}

function buildUnifiedInlineMap(lines: ParsedDiffLine[]) {
  const map = new Map<number, InlineDiffParts>();
  let i = 0;
  while (i < lines.length) {
    if (lines[i]?.kind !== "del") {
      i += 1;
      continue;
    }
    const delStart = i;
    const addStart = advanceKindRun(lines, i, "del");
    i = advanceKindRun(lines, addStart, "add");
    const pairCount = Math.min(addStart - delStart, i - addStart);
    for (let k = 0; k < pairCount; k += 1) {
      const delLine = lines[delStart + k];
      const addLine = lines[addStart + k];
      if (!delLine || !addLine) continue;
      const diffParts = highlightInlineChange(delLine.text, addLine.text);
      map.set(delStart + k, diffParts);
      map.set(addStart + k, diffParts);
    }
  }
  return map;
}

interface SplitDiffRow {
  id: string;
  left: ParsedDiffLine | null;
  right: ParsedDiffLine | null;
}

function collectKindRun(
  lines: ParsedDiffLine[],
  start: number,
  kind: DiffLineKind,
): { items: ParsedDiffLine[]; nextIndex: number } {
  const items: ParsedDiffLine[] = [];
  let idx = start;
  while (idx < lines.length) {
    const entry = lines[idx];
    if (!entry || entry.kind !== kind) break;
    items.push(entry);
    idx += 1;
  }
  return { items, nextIndex: idx };
}

function pairLinesForSplit(lines: ParsedDiffLine[]): SplitDiffRow[] {
  const rows: SplitDiffRow[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line) break;
    if (line.kind === "hunk" || line.kind === "ctx") {
      rows.push({ id: `split-${rows.length}`, left: line, right: line });
      i += 1;
    } else if (line.kind === "del") {
      const delRun = collectKindRun(lines, i, "del");
      const addRun = collectKindRun(lines, delRun.nextIndex, "add");
      i = addRun.nextIndex;
      const maxLen = Math.max(delRun.items.length, addRun.items.length);
      for (let k = 0; k < maxLen; k += 1) {
        rows.push({
          id: `split-${rows.length}`,
          left: delRun.items[k] ?? null,
          right: addRun.items[k] ?? null,
        });
      }
    } else {
      rows.push({ id: `split-${rows.length}`, left: null, right: line });
      i += 1;
    }
  }
  return rows;
}

type DiffViewMode = "unified" | "split";

function parseDiffMode(value: string): DiffViewMode | undefined {
  return value === "unified" || value === "split" ? value : undefined;
}

function InlineDiffSpan({
  prefix,
  mid,
  suffix,
  markClass,
}: {
  prefix: string;
  mid: string;
  suffix: string;
  markClass: string;
}) {
  return (
    <>
      {prefix}
      <mark className={markClass}>{mid}</mark>
      {suffix}
    </>
  );
}

function DiffSplitRowView({ pair }: { pair: SplitDiffRow }) {
  if (pair.left?.kind === "hunk") {
    return (
      <div className="yg-diff-split-row">
        <div className="yg-diff-split-hunk" data-kind="hunk">
          <span className="yg-diff-num" aria-hidden="true">
            …
          </span>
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
    <div className="yg-diff-split-row">
      <div className="yg-diff-split-cell" data-kind={pair.left?.kind ?? "empty"}>
        <span className="yg-diff-num">{pair.left?.oldNum ?? ""}</span>
        <span className="yg-diff-sig" aria-hidden="true">
          {pair.left?.kind === "del" ? "−" : " "}
        </span>
        <span className="yg-diff-code">
          {inline ? (
            <InlineDiffSpan
              prefix={inline.aPrefix}
              mid={inline.aMid}
              suffix={inline.aSuffix}
              markClass="yg-diff-mark-del"
            />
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
            <InlineDiffSpan
              prefix={inline.bPrefix}
              mid={inline.bMid}
              suffix={inline.bSuffix}
              markClass="yg-diff-mark-add"
            />
          ) : (
            (pair.right?.text ?? "")
          )}
        </span>
      </div>
    </div>
  );
}

function DiffUnifiedLineView({
  line,
  inline,
}: {
  line: ParsedDiffLine;
  inline: InlineDiffParts | null;
}) {
  const sig = line.kind === "add" ? "+" : line.kind === "del" ? "−" : " ";
  let codeContent: ReactNode = line.text || " ";
  if (inline && line.kind === "del") {
    codeContent = (
      <InlineDiffSpan
        prefix={inline.aPrefix}
        mid={inline.aMid}
        suffix={inline.aSuffix}
        markClass="yg-diff-mark-del"
      />
    );
  } else if (inline && line.kind === "add") {
    codeContent = (
      <InlineDiffSpan
        prefix={inline.bPrefix}
        mid={inline.bMid}
        suffix={inline.bSuffix}
        markClass="yg-diff-mark-add"
      />
    );
  }
  return (
    <div className="yg-diff-line" data-kind={line.kind}>
      <span className="yg-diff-num">{line.kind === "hunk" ? "" : (line.oldNum ?? "")}</span>
      <span className="yg-diff-num">{line.kind === "hunk" ? "…" : (line.newNum ?? "")}</span>
      <span className="yg-diff-sig" aria-hidden="true">
        {sig}
      </span>
      <span className="yg-diff-code">{codeContent}</span>
    </div>
  );
}

export type DiffHunkDecision = "accepted" | "rejected";
export type { DiffRiskTier };

interface DiffHunkControls {
  hunkDecisions?: Readonly<Record<string, DiffHunkDecision>>;
  onHunkDecision?: (hunkId: string, decision: DiffHunkDecision) => void;
  onHunkComment?: (hunkId: string) => void;
}

function DiffHunkHeaderBar({
  hunkId,
  text,
  decision,
  onDecision,
  onComment,
}: {
  hunkId: string;
  text: string;
  decision?: DiffHunkDecision;
  onDecision?: (hunkId: string, next: DiffHunkDecision) => void;
  onComment?: (hunkId: string) => void;
}) {
  return (
    <div className="yg-diff-hunk-bar" data-decision={decision}>
      <span className="yg-diff-hunk-header">{text}</span>
      <div className="yg-diff-hunk-actions">
        {!onDecision && decision && (
          <Badge tone={decision === "accepted" ? "success" : "danger"}>
            {decision === "accepted" ? "Accepted" : "Rejected"}
          </Badge>
        )}
        {onDecision && (
          <>
            <Button
              size="compact"
              emphasis={decision === "accepted" ? "filled" : "quiet"}
              aria-pressed={decision === "accepted"}
              onClick={() => onDecision(hunkId, "accepted")}
            >
              Accept
            </Button>
            <Button
              size="compact"
              emphasis={decision === "rejected" ? "filled" : "quiet"}
              tone={decision === "rejected" ? "danger" : "neutral"}
              aria-pressed={decision === "rejected"}
              onClick={() => onDecision(hunkId, "rejected")}
            >
              Reject
            </Button>
          </>
        )}
        {onComment && (
          <Button size="compact" emphasis="quiet" onClick={() => onComment(hunkId)}>
            Comment
          </Button>
        )}
      </div>
    </div>
  );
}

function DiffFileBody({
  file,
  mode,
  controls,
}: {
  file: ParsedDiffFile;
  mode: DiffViewMode;
  controls: DiffHunkControls;
}) {
  if (file.binary) {
    return <div className="yg-diff-empty-notice">Binary file changed.</div>;
  }
  if (file.lines.length === 0) {
    return (
      <div className="yg-diff-empty-notice">
        {file.status === "renamed"
          ? `Renamed from ${file.oldPath} to ${file.newPath} without content changes.`
          : "No textual line changes."}
      </div>
    );
  }
  const hasDecisions = Boolean(
    controls.hunkDecisions && Object.keys(controls.hunkDecisions).length > 0,
  );
  const showHunkBar = Boolean(controls.onHunkDecision || controls.onHunkComment || hasDecisions);
  if (mode === "split") {
    const splitRows = pairLinesForSplit(file.lines);
    let hunkOrdinal = 0;
    return (
      <div className="yg-diff-split-table">
        {splitRows.map((pair) => {
          if (showHunkBar && pair.left?.kind === "hunk") {
            const hunkId = `${file.id}:hunk-${hunkOrdinal++}`;
            return (
              <DiffHunkHeaderBar
                key={pair.id}
                hunkId={hunkId}
                text={pair.left.text}
                decision={controls.hunkDecisions?.[hunkId]}
                onDecision={controls.onHunkDecision}
                onComment={controls.onHunkComment}
              />
            );
          }
          return <DiffSplitRowView key={pair.id} pair={pair} />;
        })}
      </div>
    );
  }
  const unifiedInline = buildUnifiedInlineMap(file.lines);
  let hunkOrdinal = 0;
  const entries = file.lines.map((line, index) => ({
    id: `u-${index}-${line.kind}-${line.oldNum ?? "n"}-${line.newNum ?? "n"}`,
    index,
    line,
    hunkId: line.kind === "hunk" ? `${file.id}:hunk-${hunkOrdinal++}` : null,
  }));
  return (
    <div className="yg-diff-unified-table">
      {entries.map((entry) =>
        showHunkBar && entry.hunkId ? (
          <DiffHunkHeaderBar
            key={entry.id}
            hunkId={entry.hunkId}
            text={entry.line.text}
            decision={controls.hunkDecisions?.[entry.hunkId]}
            onDecision={controls.onHunkDecision}
            onComment={controls.onHunkComment}
          />
        ) : (
          <DiffUnifiedLineView
            key={entry.id}
            line={entry.line}
            inline={unifiedInline.get(entry.index) ?? null}
          />
        ),
      )}
    </div>
  );
}

function DiffFileSection({
  file,
  mode,
  isCollapsed,
  onToggle,
  controls,
}: {
  file: ParsedDiffFile;
  mode: DiffViewMode;
  isCollapsed: boolean;
  onToggle: () => void;
  controls: DiffHunkControls;
}) {
  return (
    <section className="yg-diff-file">
      <header className="yg-diff-file-head">
        <PressTarget
          type="button"
          className="yg-diff-file-toggle"
          aria-expanded={!isCollapsed}
          onClick={onToggle}
        >
          <Icon name={isCollapsed ? "next" : "down"} size={14} />
          <Icon name="file-code" size={14} />
          <span className="yg-diff-file-path">{file.displayPath}</span>
        </PressTarget>
        <span className="yg-diff-stats">
          {file.truncated && <Badge tone="warning">Partial</Badge>}
          {file.added > 0 && (
            <span className="yg-diff-stat-add">
              +{file.added}
              {file.truncated ? "+" : ""}
            </span>
          )}
          {file.removed > 0 && (
            <span className="yg-diff-stat-del">
              −{file.removed}
              {file.truncated ? "+" : ""}
            </span>
          )}
        </span>
      </header>
      {!isCollapsed && (
        <div className="yg-diff-body">
          <DiffFileBody file={file} mode={mode} controls={controls} />
        </div>
      )}
    </section>
  );
}

function resolveDiffRiskBadge(tier: DiffRiskTier) {
  const meta = RISK_TIER_META[normalizeRiskTier(tier)];
  return { label: meta.shortLabel, tone: meta.tone };
}

function formatDiffFileCount(count: number, omittedFiles: number, omittedLines: number): string {
  if (omittedFiles > 0) return `${count}+ files (partial preview)`;
  const unit = count === 1 ? "file" : "files";
  return omittedLines > 0 ? `${count} ${unit} (partial preview)` : `${count} ${unit}`;
}

function formatDiffTruncationReason(omittedFiles: number, omittedLines: number): string {
  const parts: string[] = [];
  if (omittedFiles > 0) {
    parts.push(
      `showing first ${MAX_DIFF_FILES} files (${omittedFiles} ${omittedFiles === 1 ? "file" : "files"} omitted)`,
    );
  }
  if (omittedLines > 0) {
    parts.push(
      `showing first ${MAX_DIFF_LINES.toLocaleString("en-US")} input lines (${omittedLines.toLocaleString("en-US")} omitted)`,
    );
  }
  return `Partial preview: ${parts.join("; ")}. Inspect the full patch before committing.`;
}

export function DiffViewer({
  diff,
  mode: controlledMode,
  onModeChange,
  defaultMode = "unified",
  hideToolbar = false,
  emptyTitle = "No changes",
  riskTier,
  provenance,
  hunkDecisions,
  onHunkDecision,
  onHunkComment,
  className,
}: {
  diff: string;
  mode?: DiffViewMode;
  onModeChange?: (mode: DiffViewMode) => void;
  defaultMode?: DiffViewMode;
  hideToolbar?: boolean;
  emptyTitle?: string;
  riskTier?: DiffRiskTier;
  provenance?: { source: string; asOf?: string; revision?: string };
  hunkDecisions?: Readonly<Record<string, DiffHunkDecision>>;
  onHunkDecision?: (hunkId: string, decision: DiffHunkDecision) => void;
  onHunkComment?: (hunkId: string) => void;
  className?: string;
}) {
  const [internalMode, setInternalMode] = useState<DiffViewMode>(defaultMode);
  const mode = controlledMode ?? internalMode;
  const setMode = (next: DiffViewMode) => {
    if (controlledMode === undefined) setInternalMode(next);
    onModeChange?.(next);
  };
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const parsed = useMemo(() => parseUnifiedDiffDetailed(diff), [diff]);
  const { files, omittedFiles, omittedLines } = parsed;
  const truncated = omittedFiles > 0 || omittedLines > 0;
  const diffRiskBadge = riskTier ? resolveDiffRiskBadge(riskTier) : null;
  const controls: DiffHunkControls = { hunkDecisions, onHunkDecision, onHunkComment };

  if (files.length === 0) {
    return <EmptyResult empty={emptyTitle} description="No file differences were found." />;
  }

  return (
    <div className={cx("yg-diff-viewer", className)} data-truncated={truncated || undefined}>
      {!hideToolbar && (
        <div className="yg-diff-toolbar">
          <div className="yg-diff-toolbar-meta">
            <span className="yg-meta">
              {formatDiffFileCount(files.length, omittedFiles, omittedLines)}
            </span>
            {diffRiskBadge && <Badge tone={diffRiskBadge.tone}>{diffRiskBadge.label}</Badge>}
            {provenance && (
              <span className="yg-meta">
                {provenance.source}
                {provenance.revision ? ` · ${provenance.revision}` : ""}
                {provenance.asOf ? ` · ${provenance.asOf}` : ""}
              </span>
            )}
          </div>
          <SegmentedControl
            label="Diff layout"
            size="compact"
            value={mode}
            onValueChange={(next) => {
              const parsedMode = parseDiffMode(next);
              if (parsedMode) setMode(parsedMode);
            }}
            options={[
              { id: "unified", label: "Unified" },
              { id: "split", label: "Split" },
            ]}
          />
        </div>
      )}

      {truncated && (
        <HonestRealityTray
          title="Diff truncated — partial preview"
          reason={formatDiffTruncationReason(omittedFiles, omittedLines)}
          tone="stale"
        />
      )}

      {files.map((file) => (
        <DiffFileSection
          key={file.id}
          file={file}
          mode={mode}
          isCollapsed={Boolean(collapsed[file.id])}
          onToggle={() => setCollapsed((prev) => ({ ...prev, [file.id]: !prev[file.id] }))}
          controls={controls}
        />
      ))}
    </div>
  );
}
