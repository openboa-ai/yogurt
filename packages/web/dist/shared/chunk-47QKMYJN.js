"use client";
import {
  RISK_TIER_META,
  normalizeRiskTier
} from "./chunk-BHLHZDT2.js";
import {
  HonestRealityTray
} from "./chunk-MM7NNP2N.js";
import {
  EmptyResult
} from "./chunk-6AXFMK5S.js";
import {
  Badge
} from "./chunk-MZQC5WQX.js";
import {
  SegmentedControl
} from "./chunk-G46RQCPY.js";
import {
  Button
} from "./chunk-OUHUHBEN.js";
import {
  Icon,
  cx
} from "./chunk-FLBH3ER4.js";

// packages/web/src/patterns/workbench.tsx
import { useMemo, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function unescapeGitQuoted(body) {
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
function unquoteGitPath(raw) {
  const trimmed = raw.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    return unescapeGitQuoted(trimmed.slice(1, -1));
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
  if (state.files.length >= MAX_DIFF_FILES) {
    state.current = null;
    state.oldRemaining = 0;
    state.newRemaining = 0;
    return null;
  }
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
var MAX_DIFF_LINES = 25e3;
var MAX_DIFF_FILES = 250;
function readGitHeaderToken(text, start) {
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
function stripLeadingPrefix(path, prefix) {
  return path.startsWith(prefix) ? path.slice(2) : path;
}
function parseGitDiffHeaderPaths(line) {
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
function startGitDiffHeader(state, line) {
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
    lines: []
  };
  state.sawGitHeader = true;
  state.sawPlusHeader = false;
  state.files.push(state.current);
}
function applyRenameMetadata(state, line) {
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
function applyDiffMetadata(state, line) {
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
function applyMinusFileHeader(state, line) {
  const needsFreshFile = !state.current || !state.sawGitHeader && (state.sawPlusHeader || state.current.lines.length > 0);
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
function applyPlusFileHeader(state, line) {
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
function applyHunkHeader(state, line) {
  const target = ensureDiffFile(state);
  if (!target) return;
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
  if (!target) return;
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
function parseUnifiedDiffDetailed(diff) {
  if (!diff.trim()) return { files: [], omittedFiles: 0, omittedLines: 0 };
  const normalized = diff.replace(/\r\n/g, "\n");
  const rawLines = normalized.endsWith("\n") ? normalized.slice(0, -1).split("\n") : normalized.split("\n");
  const state = {
    files: [],
    current: null,
    omittedFiles: 0,
    sawGitHeader: false,
    sawPlusHeader: false,
    oldLine: 0,
    newLine: 0,
    oldRemaining: 0,
    newRemaining: 0
  };
  const limit = Math.min(rawLines.length, MAX_DIFF_LINES);
  for (let i = 0; i < limit; i += 1) {
    const line = rawLines[i];
    if (line !== void 0) processDiffLine(state, line);
  }
  const omittedLines = Math.max(0, rawLines.length - MAX_DIFF_LINES);
  if (omittedLines > 0 && state.current) {
    state.current.truncated = true;
  }
  return { files: state.files, omittedFiles: state.omittedFiles, omittedLines };
}
function parseUnifiedDiff(diff) {
  return parseUnifiedDiffDetailed(diff).files;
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
        file.truncated && /* @__PURE__ */ jsx(Badge, { tone: "warning", children: "Partial" }),
        file.added > 0 && /* @__PURE__ */ jsxs("span", { className: "yg-diff-stat-add", children: [
          "+",
          file.added,
          file.truncated ? "+" : ""
        ] }),
        file.removed > 0 && /* @__PURE__ */ jsxs("span", { className: "yg-diff-stat-del", children: [
          "\u2212",
          file.removed,
          file.truncated ? "+" : ""
        ] })
      ] })
    ] }),
    !isCollapsed && /* @__PURE__ */ jsx("div", { className: "yg-diff-body", children: /* @__PURE__ */ jsx(DiffFileBody, { file, mode, controls }) })
  ] });
}
function resolveDiffRiskBadge(tier) {
  const meta = RISK_TIER_META[normalizeRiskTier(tier)];
  return { label: meta.shortLabel, tone: meta.tone };
}
function formatDiffFileCount(count, omittedFiles, omittedLines) {
  if (omittedFiles > 0) return `${count}+ files (partial preview)`;
  const unit = count === 1 ? "file" : "files";
  return omittedLines > 0 ? `${count} ${unit} (partial preview)` : `${count} ${unit}`;
}
function formatDiffTruncationReason(omittedFiles, omittedLines) {
  const parts = [];
  if (omittedFiles > 0) {
    parts.push(
      `showing first ${MAX_DIFF_FILES} files (${omittedFiles} ${omittedFiles === 1 ? "file" : "files"} omitted)`
    );
  }
  if (omittedLines > 0) {
    parts.push(
      `showing first ${MAX_DIFF_LINES.toLocaleString("en-US")} input lines (${omittedLines.toLocaleString("en-US")} omitted)`
    );
  }
  return `Partial preview: ${parts.join("; ")}. Inspect the full patch before committing.`;
}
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
  const parsed = useMemo(() => parseUnifiedDiffDetailed(diff), [diff]);
  const { files, omittedFiles, omittedLines } = parsed;
  const truncated = omittedFiles > 0 || omittedLines > 0;
  const diffRiskBadge = riskTier ? resolveDiffRiskBadge(riskTier) : null;
  const controls = { hunkDecisions, onHunkDecision, onHunkComment };
  if (files.length === 0) {
    return /* @__PURE__ */ jsx(EmptyResult, { empty: emptyTitle, description: "No file differences were found." });
  }
  return /* @__PURE__ */ jsxs("div", { className: cx("yg-diff-viewer", className), "data-truncated": truncated || void 0, children: [
    !hideToolbar && /* @__PURE__ */ jsxs("div", { className: "yg-diff-toolbar", children: [
      /* @__PURE__ */ jsxs("div", { className: "yg-diff-toolbar-meta", children: [
        /* @__PURE__ */ jsx("span", { className: "yg-meta", children: formatDiffFileCount(files.length, omittedFiles, omittedLines) }),
        diffRiskBadge && /* @__PURE__ */ jsx(Badge, { tone: diffRiskBadge.tone, children: diffRiskBadge.label }),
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
            const parsedMode = parseDiffMode(next);
            if (parsedMode) setMode(parsedMode);
          },
          options: [
            { id: "unified", label: "Unified" },
            { id: "split", label: "Split" }
          ]
        }
      )
    ] }),
    truncated && /* @__PURE__ */ jsx(
      HonestRealityTray,
      {
        title: "Diff truncated \u2014 partial preview",
        reason: formatDiffTruncationReason(omittedFiles, omittedLines),
        tone: "stale"
      }
    ),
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

export {
  parseUnifiedDiff,
  DiffViewer
};
