"use client";
import { type ReactNode, useMemo, useState } from "react";
import { Button } from "../controls/actions.js";
import { Badge } from "../controls/feedback.js";
import { SegmentedControl } from "../controls/navigation.js";
import { cx, Icon } from "../foundation/foundation.js";
import { EmptyResult } from "./collections.js";
import { CodeBlock } from "./editorial.js";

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

interface DiffParseState {
  files: ParsedDiffFile[];
  current: ParsedDiffFile | null;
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

function createFallbackDiffFile(state: DiffParseState): ParsedDiffFile {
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

function ensureDiffFile(state: DiffParseState): ParsedDiffFile {
  return state.current ?? createFallbackDiffFile(state);
}

function startGitDiffHeader(state: DiffParseState, line: string) {
  state.oldRemaining = 0;
  state.newRemaining = 0;
  const quoted = /^diff --git "a\/(.+?)" "b\/(.+)"$/.exec(line);
  const plain = /^diff --git a\/(.+?) b\/(.+)$/.exec(line);
  const oldPath = unquoteGitPath(quoted?.[1] ?? plain?.[1] ?? "unknown");
  const newPath = unquoteGitPath(quoted?.[2] ?? plain?.[2] ?? oldPath);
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

function applyDiffMetadata(state: DiffParseState, line: string): boolean {
  if (line.startsWith("new file mode")) {
    if (state.current) state.current.status = "added";
    return true;
  }
  if (line.startsWith("deleted file mode")) {
    if (state.current) state.current.status = "deleted";
    return true;
  }
  if (line.startsWith("rename from ")) {
    const target = ensureDiffFile(state);
    target.oldPath = unquoteGitPath(line.slice("rename from ".length));
    target.status = "renamed";
    return true;
  }
  if (line.startsWith("rename to ")) {
    const target = ensureDiffFile(state);
    const dest = unquoteGitPath(line.slice("rename to ".length));
    target.newPath = dest;
    target.displayPath = dest;
    target.status = "renamed";
    return true;
  }
  if (line.startsWith("Binary files ") || line.startsWith("GIT binary patch")) {
    ensureDiffFile(state).binary = true;
    return true;
  }
  return IGNORED_DIFF_METADATA_PREFIXES.some((prefix) => line.startsWith(prefix));
}

function applyMinusFileHeader(state: DiffParseState, line: string) {
  const needsFreshFile =
    !state.current ||
    (!state.sawGitHeader && (state.sawPlusHeader || state.current.lines.length > 0));
  const target = needsFreshFile ? createFallbackDiffFile(state) : ensureDiffFile(state);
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

export function parseUnifiedDiff(diff: string): ParsedDiffFile[] {
  if (!diff.trim()) return [];
  const normalized = diff.replace(/\r\n/g, "\n");
  const rawLines = normalized.endsWith("\n")
    ? normalized.slice(0, -1).split("\n")
    : normalized.split("\n");
  const state: DiffParseState = {
    files: [],
    current: null,
    sawGitHeader: false,
    sawPlusHeader: false,
    oldLine: 0,
    newLine: 0,
    oldRemaining: 0,
    newRemaining: 0,
  };
  for (const line of rawLines) processDiffLine(state, line);
  return state.files;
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
export type DiffRiskTier = "low" | "medium" | "high";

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
        <button
          type="button"
          className="yg-diff-file-toggle"
          aria-expanded={!isCollapsed}
          onClick={onToggle}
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
          <DiffFileBody file={file} mode={mode} controls={controls} />
        </div>
      )}
    </section>
  );
}

const DIFF_RISK_BADGE: Record<
  DiffRiskTier,
  { label: string; tone: "neutral" | "warning" | "danger" }
> = {
  low: { label: "Low risk", tone: "neutral" },
  medium: { label: "Medium risk", tone: "warning" },
  high: { label: "High risk", tone: "danger" },
};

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
  const files = useMemo(() => parseUnifiedDiff(diff), [diff]);
  const controls: DiffHunkControls = { hunkDecisions, onHunkDecision, onHunkComment };

  if (files.length === 0) {
    return <EmptyResult empty={emptyTitle} description="No file differences were found." />;
  }

  return (
    <div className={cx("yg-diff-viewer", className)}>
      {!hideToolbar && (
        <div className="yg-diff-toolbar">
          <div className="yg-diff-toolbar-meta">
            <span className="yg-meta">
              {files.length} {files.length === 1 ? "file" : "files"}
            </span>
            {riskTier && (
              <Badge tone={DIFF_RISK_BADGE[riskTier].tone}>{DIFF_RISK_BADGE[riskTier].label}</Badge>
            )}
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
              const parsed = parseDiffMode(next);
              if (parsed) setMode(parsed);
            }}
            options={[
              { id: "unified", label: "Unified" },
              { id: "split", label: "Split" },
            ]}
          />
        </div>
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

export function extractMarkdownToc(content: string): TocHeading[] {
  const headings: TocHeading[] = [];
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

function parseTableBlock(lines: string[], startIndex: number): ParsedMarkdownBlock {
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
      <div key={`tbl-${i}`} className="yg-table-scroll">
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
      </div>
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

function parseNextMarkdownBlock(lines: string[], startIndex: number): ParsedMarkdownBlock {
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
  if (isTableStart(lines, startIndex)) return parseTableBlock(lines, startIndex);
  if (/^>(?:\s|$)/.test(trimmed)) return parseBlockquoteBlock(lines, startIndex);
  if (/^\d+\.\s+/.test(trimmed)) return parseOrderedListBlock(lines, startIndex);
  if (/^[-*+]\s+/.test(trimmed)) return parseUnorderedListBlock(lines, startIndex);
  return parseParagraphBlock(lines, startIndex);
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
    if (!(lines[i] ?? "").trim()) {
      i += 1;
      continue;
    }
    const parsed = parseNextMarkdownBlock(lines, i);
    blocks.push(parsed.block);
    i = parsed.nextIndex;
  }

  return (
    <div className={cx("yg-markdown", className)} data-compact={compact ? "true" : undefined}>
      {blocks}
    </div>
  );
}
