"use client";
import {
  CodeBlock
} from "./chunk-P2FXJDDA.js";
import {
  EmptyResult
} from "./chunk-LQSVPG2O.js";
import {
  Badge
} from "./chunk-BOEHGWN5.js";
import {
  SegmentedControl
} from "./chunk-JRKIRKOU.js";
import {
  Button
} from "./chunk-EKDQ5OA4.js";
import {
  Icon,
  cx
} from "./chunk-XS6O3APU.js";

// packages/web/src/patterns/workbench.tsx
import { useMemo, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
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
var IGNORED_DIFF_METADATA_PREFIXES = [
  "index ",
  "old mode ",
  "new mode ",
  "similarity index ",
  "dissimilarity index ",
  "copy from ",
  "copy to "
];
function createFallbackDiffFile(state) {
  const next = {
    id: `file-${state.files.length}`,
    oldPath: "diff",
    newPath: "diff",
    displayPath: "Changes",
    status: "modified",
    added: 0,
    removed: 0,
    lines: []
  };
  state.current = next;
  state.sawGitHeader = false;
  state.sawPlusHeader = false;
  state.files.push(next);
  return next;
}
function ensureDiffFile(state) {
  return state.current ?? createFallbackDiffFile(state);
}
function startGitDiffHeader(state, line) {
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
    lines: []
  };
  state.sawGitHeader = true;
  state.sawPlusHeader = false;
  state.files.push(state.current);
}
function applyDiffMetadata(state, line) {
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
function applyMinusFileHeader(state, line) {
  const needsFreshFile = !state.current || !state.sawGitHeader && (state.sawPlusHeader || state.current.lines.length > 0);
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
function applyPlusFileHeader(state, line) {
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
function applyHunkHeader(state, line) {
  const target = ensureDiffFile(state);
  const hunkMatch = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(.*)$/.exec(line);
  if (hunkMatch) {
    state.oldLine = Number(hunkMatch[1]);
    state.oldRemaining = hunkMatch[2] !== void 0 ? Number(hunkMatch[2]) : 1;
    state.newLine = Number(hunkMatch[3]);
    state.newRemaining = hunkMatch[4] !== void 0 ? Number(hunkMatch[4]) : 1;
  }
  target.lines.push({ kind: "hunk", oldNum: null, newNum: null, text: line });
}
function stepOldCursor(state) {
  if (state.oldLine > 0) state.oldLine += 1;
  if (state.oldRemaining > 0) state.oldRemaining -= 1;
}
function stepNewCursor(state) {
  if (state.newLine > 0) state.newLine += 1;
  if (state.newRemaining > 0) state.newRemaining -= 1;
}
function applyDiffBodyLine(state, line) {
  const target = ensureDiffFile(state);
  if (line.startsWith("+")) {
    target.added += 1;
    target.lines.push({
      kind: "add",
      oldNum: null,
      newNum: state.newLine || null,
      text: line.slice(1)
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
      text: line.slice(1)
    });
    stepOldCursor(state);
    return;
  }
  const text = line.startsWith(" ") ? line.slice(1) : line;
  target.lines.push({
    kind: "ctx",
    oldNum: state.oldLine || null,
    newNum: state.newLine || null,
    text
  });
  stepOldCursor(state);
  stepNewCursor(state);
}
function processDiffLine(state, line) {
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
function parseUnifiedDiff(diff) {
  if (!diff.trim()) return [];
  const normalized = diff.replace(/\r\n/g, "\n");
  const rawLines = normalized.endsWith("\n") ? normalized.slice(0, -1).split("\n") : normalized.split("\n");
  const state = {
    files: [],
    current: null,
    sawGitHeader: false,
    sawPlusHeader: false,
    oldLine: 0,
    newLine: 0,
    oldRemaining: 0,
    newRemaining: 0
  };
  for (const line of rawLines) processDiffLine(state, line);
  return state.files;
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
function advanceKindRun(lines, start, kind) {
  let idx = start;
  while (idx < lines.length && lines[idx]?.kind === kind) idx += 1;
  return idx;
}
function buildUnifiedInlineMap(lines) {
  const map = /* @__PURE__ */ new Map();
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
function collectKindRun(lines, start, kind) {
  const items = [];
  let idx = start;
  while (idx < lines.length) {
    const entry = lines[idx];
    if (!entry || entry.kind !== kind) break;
    items.push(entry);
    idx += 1;
  }
  return { items, nextIndex: idx };
}
function pairLinesForSplit(lines) {
  const rows = [];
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
          right: addRun.items[k] ?? null
        });
      }
    } else {
      rows.push({ id: `split-${rows.length}`, left: null, right: line });
      i += 1;
    }
  }
  return rows;
}
function parseDiffMode(value) {
  return value === "unified" || value === "split" ? value : void 0;
}
function InlineDiffSpan({
  prefix,
  mid,
  suffix,
  markClass
}) {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    prefix,
    /* @__PURE__ */ jsx("mark", { className: markClass, children: mid }),
    suffix
  ] });
}
function DiffSplitRowView({ pair }) {
  if (pair.left?.kind === "hunk") {
    return /* @__PURE__ */ jsx("div", { className: "yg-diff-split-row", children: /* @__PURE__ */ jsxs("div", { className: "yg-diff-split-hunk", "data-kind": "hunk", children: [
      /* @__PURE__ */ jsx("span", { className: "yg-diff-num", "aria-hidden": "true", children: "\u2026" }),
      /* @__PURE__ */ jsx("span", { className: "yg-diff-sig", "aria-hidden": "true" }),
      /* @__PURE__ */ jsx("span", { className: "yg-diff-code", children: pair.left.text })
    ] }) });
  }
  const inline = pair.left?.kind === "del" && pair.right?.kind === "add" ? highlightInlineChange(pair.left.text, pair.right.text) : null;
  return /* @__PURE__ */ jsxs("div", { className: "yg-diff-split-row", children: [
    /* @__PURE__ */ jsxs("div", { className: "yg-diff-split-cell", "data-kind": pair.left?.kind ?? "empty", children: [
      /* @__PURE__ */ jsx("span", { className: "yg-diff-num", children: pair.left?.oldNum ?? "" }),
      /* @__PURE__ */ jsx("span", { className: "yg-diff-sig", "aria-hidden": "true", children: pair.left?.kind === "del" ? "\u2212" : " " }),
      /* @__PURE__ */ jsx("span", { className: "yg-diff-code", children: inline ? /* @__PURE__ */ jsx(
        InlineDiffSpan,
        {
          prefix: inline.aPrefix,
          mid: inline.aMid,
          suffix: inline.aSuffix,
          markClass: "yg-diff-mark-del"
        }
      ) : pair.left?.text ?? "" })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "yg-diff-split-cell", "data-kind": pair.right?.kind ?? "empty", children: [
      /* @__PURE__ */ jsx("span", { className: "yg-diff-num", children: pair.right?.newNum ?? "" }),
      /* @__PURE__ */ jsx("span", { className: "yg-diff-sig", "aria-hidden": "true", children: pair.right?.kind === "add" ? "+" : " " }),
      /* @__PURE__ */ jsx("span", { className: "yg-diff-code", children: inline ? /* @__PURE__ */ jsx(
        InlineDiffSpan,
        {
          prefix: inline.bPrefix,
          mid: inline.bMid,
          suffix: inline.bSuffix,
          markClass: "yg-diff-mark-add"
        }
      ) : pair.right?.text ?? "" })
    ] })
  ] });
}
function DiffUnifiedLineView({
  line,
  inline
}) {
  const sig = line.kind === "add" ? "+" : line.kind === "del" ? "\u2212" : " ";
  let codeContent = line.text || " ";
  if (inline && line.kind === "del") {
    codeContent = /* @__PURE__ */ jsx(
      InlineDiffSpan,
      {
        prefix: inline.aPrefix,
        mid: inline.aMid,
        suffix: inline.aSuffix,
        markClass: "yg-diff-mark-del"
      }
    );
  } else if (inline && line.kind === "add") {
    codeContent = /* @__PURE__ */ jsx(
      InlineDiffSpan,
      {
        prefix: inline.bPrefix,
        mid: inline.bMid,
        suffix: inline.bSuffix,
        markClass: "yg-diff-mark-add"
      }
    );
  }
  return /* @__PURE__ */ jsxs("div", { className: "yg-diff-line", "data-kind": line.kind, children: [
    /* @__PURE__ */ jsx("span", { className: "yg-diff-num", children: line.kind === "hunk" ? "" : line.oldNum ?? "" }),
    /* @__PURE__ */ jsx("span", { className: "yg-diff-num", children: line.kind === "hunk" ? "\u2026" : line.newNum ?? "" }),
    /* @__PURE__ */ jsx("span", { className: "yg-diff-sig", "aria-hidden": "true", children: sig }),
    /* @__PURE__ */ jsx("span", { className: "yg-diff-code", children: codeContent })
  ] });
}
function DiffHunkHeaderBar({
  hunkId,
  text,
  decision,
  onDecision,
  onComment
}) {
  return /* @__PURE__ */ jsxs("div", { className: "yg-diff-hunk-bar", "data-decision": decision, children: [
    /* @__PURE__ */ jsx("span", { className: "yg-diff-hunk-header", children: text }),
    /* @__PURE__ */ jsxs("div", { className: "yg-diff-hunk-actions", children: [
      !onDecision && decision && /* @__PURE__ */ jsx(Badge, { tone: decision === "accepted" ? "success" : "danger", children: decision === "accepted" ? "Accepted" : "Rejected" }),
      onDecision && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(
          Button,
          {
            size: "compact",
            emphasis: decision === "accepted" ? "filled" : "quiet",
            "aria-pressed": decision === "accepted",
            onClick: () => onDecision(hunkId, "accepted"),
            children: "Accept"
          }
        ),
        /* @__PURE__ */ jsx(
          Button,
          {
            size: "compact",
            emphasis: decision === "rejected" ? "filled" : "quiet",
            tone: decision === "rejected" ? "danger" : "neutral",
            "aria-pressed": decision === "rejected",
            onClick: () => onDecision(hunkId, "rejected"),
            children: "Reject"
          }
        )
      ] }),
      onComment && /* @__PURE__ */ jsx(Button, { size: "compact", emphasis: "quiet", onClick: () => onComment(hunkId), children: "Comment" })
    ] })
  ] });
}
function DiffFileBody({
  file,
  mode,
  controls
}) {
  if (file.binary) {
    return /* @__PURE__ */ jsx("div", { className: "yg-diff-empty-notice", children: "Binary file changed." });
  }
  if (file.lines.length === 0) {
    return /* @__PURE__ */ jsx("div", { className: "yg-diff-empty-notice", children: file.status === "renamed" ? `Renamed from ${file.oldPath} to ${file.newPath} without content changes.` : "No textual line changes." });
  }
  const hasDecisions = Boolean(
    controls.hunkDecisions && Object.keys(controls.hunkDecisions).length > 0
  );
  const showHunkBar = Boolean(controls.onHunkDecision || controls.onHunkComment || hasDecisions);
  if (mode === "split") {
    const splitRows = pairLinesForSplit(file.lines);
    let hunkOrdinal2 = 0;
    return /* @__PURE__ */ jsx("div", { className: "yg-diff-split-table", children: splitRows.map((pair) => {
      if (showHunkBar && pair.left?.kind === "hunk") {
        const hunkId = `${file.id}:hunk-${hunkOrdinal2++}`;
        return /* @__PURE__ */ jsx(
          DiffHunkHeaderBar,
          {
            hunkId,
            text: pair.left.text,
            decision: controls.hunkDecisions?.[hunkId],
            onDecision: controls.onHunkDecision,
            onComment: controls.onHunkComment
          },
          pair.id
        );
      }
      return /* @__PURE__ */ jsx(DiffSplitRowView, { pair }, pair.id);
    }) });
  }
  const unifiedInline = buildUnifiedInlineMap(file.lines);
  let hunkOrdinal = 0;
  const entries = file.lines.map((line, index) => ({
    id: `u-${index}-${line.kind}-${line.oldNum ?? "n"}-${line.newNum ?? "n"}`,
    index,
    line,
    hunkId: line.kind === "hunk" ? `${file.id}:hunk-${hunkOrdinal++}` : null
  }));
  return /* @__PURE__ */ jsx("div", { className: "yg-diff-unified-table", children: entries.map(
    (entry) => showHunkBar && entry.hunkId ? /* @__PURE__ */ jsx(
      DiffHunkHeaderBar,
      {
        hunkId: entry.hunkId,
        text: entry.line.text,
        decision: controls.hunkDecisions?.[entry.hunkId],
        onDecision: controls.onHunkDecision,
        onComment: controls.onHunkComment
      },
      entry.id
    ) : /* @__PURE__ */ jsx(
      DiffUnifiedLineView,
      {
        line: entry.line,
        inline: unifiedInline.get(entry.index) ?? null
      },
      entry.id
    )
  ) });
}
function DiffFileSection({
  file,
  mode,
  isCollapsed,
  onToggle,
  controls
}) {
  return /* @__PURE__ */ jsxs("section", { className: "yg-diff-file", children: [
    /* @__PURE__ */ jsxs("header", { className: "yg-diff-file-head", children: [
      /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          className: "yg-diff-file-toggle",
          "aria-expanded": !isCollapsed,
          onClick: onToggle,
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
    !isCollapsed && /* @__PURE__ */ jsx("div", { className: "yg-diff-body", children: /* @__PURE__ */ jsx(DiffFileBody, { file, mode, controls }) })
  ] });
}
var DIFF_RISK_BADGE = {
  low: { label: "Low risk", tone: "neutral" },
  medium: { label: "Medium risk", tone: "warning" },
  high: { label: "High risk", tone: "danger" }
};
function DiffViewer({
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
  const controls = { hunkDecisions, onHunkDecision, onHunkComment };
  if (files.length === 0) {
    return /* @__PURE__ */ jsx(EmptyResult, { empty: emptyTitle, description: "No file differences were found." });
  }
  return /* @__PURE__ */ jsxs("div", { className: cx("yg-diff-viewer", className), children: [
    !hideToolbar && /* @__PURE__ */ jsxs("div", { className: "yg-diff-toolbar", children: [
      /* @__PURE__ */ jsxs("div", { className: "yg-diff-toolbar-meta", children: [
        /* @__PURE__ */ jsxs("span", { className: "yg-meta", children: [
          files.length,
          " ",
          files.length === 1 ? "file" : "files"
        ] }),
        riskTier && /* @__PURE__ */ jsx(Badge, { tone: DIFF_RISK_BADGE[riskTier].tone, children: DIFF_RISK_BADGE[riskTier].label }),
        provenance && /* @__PURE__ */ jsxs("span", { className: "yg-meta", children: [
          provenance.source,
          provenance.revision ? ` \xB7 ${provenance.revision}` : "",
          provenance.asOf ? ` \xB7 ${provenance.asOf}` : ""
        ] })
      ] }),
      /* @__PURE__ */ jsx(
        SegmentedControl,
        {
          label: "Diff layout",
          size: "compact",
          value: mode,
          onValueChange: (next) => {
            const parsed = parseDiffMode(next);
            if (parsed) setMode(parsed);
          },
          options: [
            { id: "unified", label: "Unified" },
            { id: "split", label: "Split" }
          ]
        }
      )
    ] }),
    files.map((file) => /* @__PURE__ */ jsx(
      DiffFileSection,
      {
        file,
        mode,
        isCollapsed: Boolean(collapsed[file.id]),
        onToggle: () => setCollapsed((prev) => ({ ...prev, [file.id]: !prev[file.id] })),
        controls
      },
      file.id
    ))
  ] });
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
function MarkdownView({
  content,
  compact = false,
  className
}) {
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
  return /* @__PURE__ */ jsx("div", { className: cx("yg-markdown", className), "data-compact": compact ? "true" : void 0, children: blocks });
}

export {
  parseUnifiedDiff,
  DiffViewer,
  extractMarkdownToc,
  MarkdownView
};
