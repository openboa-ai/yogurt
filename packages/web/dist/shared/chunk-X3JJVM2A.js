"use client";
import {
  agentPresenceLabels
} from "./chunk-TAYYIDOO.js";
import {
  AgentAvatar
} from "./chunk-F4ZSOAFN.js";
import {
  CausalShutter
} from "./chunk-OTYHR5EF.js";
import {
  Icon,
  SWEEP_DURATION_MS,
  bayerThreshold,
  cssVars,
  motionCell
} from "./chunk-JCDICPP3.js";

// packages/web/src/patterns/agent-orchestration.tsx
import { Button as SDKButton } from "@ui-sdk/react/button";
import { Input as SDKInput } from "@ui-sdk/react/input";
import { Toggle as SDKToggle } from "@ui-sdk/react/toggle";
import { useEffect, useMemo as useMemo2, useRef as useRef2, useState as useState2 } from "react";

// packages/web/src/patterns/pulse-field.tsx
import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function rowCounts(n, capacity, aspect) {
  const small = n <= 6;
  const rows = Math.max(
    Math.ceil(n / capacity) + (n >= 8 * capacity && capacity > 2 ? 1 : 0),
    small ? Math.ceil(n / 3) : Math.round(Math.sqrt(n * aspect * 1.28))
  );
  const weights = Array.from(
    { length: rows },
    (_, i) => small ? 1 : Math.sqrt(1 - (0.92 * ((2 * i + 1) / rows - 1)) ** 2)
  );
  const total = weights.reduce((sum2, weight) => sum2 + weight, 0);
  let placed = 0;
  let sum = 0;
  return weights.map((weight, index) => {
    sum += weight;
    const count = Math.max(
      n - placed - (rows - index - 1) * capacity,
      Math.min(capacity, Math.round(n * sum / total) - placed)
    );
    placed += count;
    return count;
  });
}
function spacing(width, n, minimum) {
  const safeWidth = Math.max(1, Number.isFinite(width) ? width : 320);
  const safeMin = Math.max(1, Number.isFinite(minimum) ? minimum : 32);
  const scale = Math.sqrt(safeWidth / 560);
  const small = n <= 6;
  const height = scale * (small ? 282 : 352);
  const counts = rowCounts(n, Math.max(1, Math.floor(safeWidth / safeMin)), height / safeWidth);
  const columns = counts.reduce((max, count) => Math.max(max, count), 1);
  const pitch = safeWidth / columns;
  const proposed = 148 * scale / Math.max(1, n) ** 0.31;
  const size = Math.floor(Math.min(pitch, Math.max(32, proposed)));
  const target = Math.max(size, safeMin);
  const label = small ? 20 : 0;
  const step = Math.max(target + label, height / Math.max(1, counts.length));
  return {
    safeWidth,
    pitch,
    size,
    counts,
    step,
    firstY: (step - label) / 2,
    slackX: n === 1 ? 0 : (pitch - target) * (small ? 0.14 : 0.4),
    slackY: n === 1 ? 0 : (step - target - label) * 0.45
  };
}
function field(width, ids, minimum) {
  const { safeWidth, pitch, size, step, firstY, slackX, slackY, counts } = spacing(
    width,
    ids.length,
    minimum
  );
  const height = counts.length * step;
  const points = /* @__PURE__ */ new Map();
  const orbit = counts.length === 1 && ids.length > 1;
  const rise = [0.72, -1, 0.96];
  let index = 0;
  for (const [row, count] of counts.entries()) {
    for (let col = 0; col < count; col++) {
      const id = ids[index++];
      if (id === void 0) continue;
      const offset = Math.sin(index * 5.1) * slackX;
      const drift = (orbit ? rise[col] ?? 0 : Math.cos(index * 2.3)) * slackY;
      points.set(id, {
        x: safeWidth / 2 + (col - (count - 1) / 2) * pitch + offset,
        y: firstY + row * step + drift,
        row
      });
    }
  }
  return { points, width: safeWidth, height, size };
}
function usePulseField(ids) {
  const ref = useRef(null);
  const [width, setWidth] = useState(320);
  const [minimum, setMinimum] = useState(32);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const query = typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia("(pointer: coarse)") : null;
    const measure = () => {
      if (el.clientWidth) setWidth(el.clientWidth);
      setMinimum(query?.matches ? 44 : 32);
    };
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    observer?.observe(el);
    query?.addEventListener("change", measure);
    measure();
    return () => {
      observer?.disconnect();
      query?.removeEventListener("change", measure);
    };
  }, []);
  const idsKey = JSON.stringify(ids);
  return useMemo(() => {
    const parsed = JSON.parse(idsKey);
    const stableIds = Array.isArray(parsed) ? parsed.filter((value) => typeof value === "string") : [];
    return { ref, ...field(width, stableIds, minimum) };
  }, [width, minimum, idsKey]);
}
function visibleArc(a, b, bend, layout) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  const ux = -2 * dy * bend / length, uy = 2 * dx * bend / length;
  const at = (t) => ({
    x: a.x + dx * t + ux * t * (1 - t),
    y: a.y + dy * t + uy * t * (1 - t)
  });
  const radius = layout.size * (layout.points.size <= 6 ? 0.5 : 0.415);
  const inset = (from, direction) => {
    let lo = 0, hi = 0.46;
    for (let i = 0; i < 9; i++) {
      const t = (lo + hi) / 2;
      const p = at(direction === 1 ? t : 1 - t);
      const x = Math.abs(p.x - from.x), y = p.y - from.y;
      const inside = layout.points.size <= 6 ? x < radius && y > -radius && y < radius + 18 : Math.hypot(x, y) < radius;
      if (inside) lo = t;
      else hi = t;
    }
    return hi;
  };
  const left = inset(a, 1), right = 1 - inset(b, -1);
  const start = at(left), end = at(right);
  const span = right - left;
  const cx = start.x + (dx + ux * (1 - 2 * left)) * span / 2;
  const cy = start.y + (dy + uy * (1 - 2 * left)) * span / 2;
  return {
    d: `M${start.x} ${start.y}Q${cx} ${cy} ${end.x} ${end.y}`,
    length: length * span
  };
}
function pathBetween(a, b, layout, lane) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  if (!Number.isFinite(length) || length < 1) return { d: "", length: 0 };
  const nx = -dy / length, ny = dx / length;
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  const candidates = [-0.65, 0.65, -1, 1, 0.3, -0.3, 1.35, -1.35, 1.8, -1.8, 2.2, -2.2];
  const clearance = layout.points.size <= 6 ? layout.size * 0.5 + 30 : layout.size * 0.54;
  const amplitude = Math.min(length * 0.48, layout.size * 1.65) * (lane % 2 ? -1 : 1) / (1 + lane * 0.35);
  let best = 0, lowest = Infinity;
  for (const scale of candidates) {
    const bend = amplitude * scale;
    const cx = mx + nx * bend * 0.5, cy = my + ny * bend * 0.5;
    const margin = Math.min(cx, layout.width - cx, cy, layout.height - cy);
    let cost = Math.max(0, motionCell.control * 3 - margin) ** 2;
    for (const point of layout.points.values()) {
      const x = point.x - a.x, y = point.y - a.y;
      const t = (x * ny - y * nx) / length;
      if (t <= 1e-3 || t >= 0.999) continue;
      const slope = 2 * (1 - 2 * t) * bend / length;
      const distance = Math.abs(x * nx + y * ny - 2 * t * (1 - t) * bend) / Math.hypot(1, slope);
      cost += Math.max(0, clearance - distance) ** 2;
    }
    if (cost < lowest) {
      best = bend;
      lowest = cost;
    }
    if (!lowest) break;
  }
  return visibleArc(a, b, best, layout);
}
var cell = motionCell.control;
var lattice = Array.from({ length: 16 }, (_, i) => {
  const row = Math.floor(i / 4), col = i % 4;
  const side = Math.round(cell * (0.82 - 0.38 * bayerThreshold(row, col)));
  return /* @__PURE__ */ jsx("rect", { x: col * cell, y: row * cell, width: side, height: side }, `${row}-${col}`);
});
function cutouts({ width, height, points, size }, edges) {
  const active = new Set(edges.flatMap((edge) => edge.active ? [edge.from, edge.to] : []));
  const holes = Array.from(points.entries(), ([id, { x, y }]) => {
    const r = size * (active.has(id) ? 0.415 : 0.335);
    return points.size <= 6 ? `M${x - size / 2} ${y - size / 2}h${size}v${size + 18}h${-size}Z` : `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  });
  return `M0 0H${width}V${height}H0Z${holes.join("")}`;
}
function pulseBands(length) {
  const safeLength = Math.max(1, Number.isFinite(length) ? length : 1);
  const unit = Math.min(12, cell * 5.25 * 100 / safeLength);
  const width = Math.min(1, safeLength / (cell * 15));
  return [
    { name: "echo", lag: 1.85, span: 0.5, width: 1.8, ink: 0.65 },
    { name: "tail", lag: 0.3, span: 2.2, width: 1.55, ink: 0.7 },
    { name: "body", lag: 0.15, span: 1.4, width: 3.1, ink: 0.83 },
    { name: "wave", lag: 0, span: 0.66, width: 4.7, ink: 1 }
  ].map((band) => ({
    ...band,
    offset: unit * (band.span / 2 + band.lag),
    dash: unit * band.span,
    weight: cell * band.width * (0.5 + width * 0.5)
  }));
}
function PulseLinks({
  layout,
  edges,
  focusId
}) {
  const id = useId();
  const clipPathD = useMemo(() => cutouts(layout, edges), [layout, edges]);
  const routed = useMemo(() => {
    const lanes = /* @__PURE__ */ new Map();
    return edges.flatMap((edge) => {
      const a = layout.points.get(edge.from), b = layout.points.get(edge.to);
      if (!a || !b || a === b) return [];
      const pair = JSON.stringify([edge.from, edge.to].toSorted());
      const lane = lanes.get(pair) ?? 0;
      lanes.set(pair, lane + 1);
      const arc = pathBetween(a, b, layout, lane);
      if (!arc.d || arc.length < 1) return [];
      const phase = -((a.row * 7 + b.row * 3 + lane * 5 + Math.round(a.x / cell)) % 16) / 16;
      return [{ edge, d: arc.d, phase, bands: edge.active ? pulseBands(arc.length) : [] }];
    });
  }, [layout, edges]);
  return /* @__PURE__ */ jsxs("svg", { "aria-hidden": "true", className: "yg-pulse-links", width: "100%", height: "100%", fill: "none", children: [
    /* @__PURE__ */ jsxs("defs", { children: [
      /* @__PURE__ */ jsx(
        "pattern",
        {
          id,
          width: cell * 4,
          height: cell * 4,
          patternUnits: "userSpaceOnUse",
          fill: "currentColor",
          children: lattice
        }
      ),
      /* @__PURE__ */ jsx("clipPath", { id: `${id}-clip`, children: /* @__PURE__ */ jsx("path", { d: clipPathD, clipRule: "evenodd" }) })
    ] }),
    /* @__PURE__ */ jsx("g", { clipPath: `url(#${id}-clip)`, stroke: `url(#${id})`, children: routed.map(({ edge, d, phase, bands }) => {
      const near = focusId === edge.from || focusId === edge.to;
      if (!edge.active && !near) return null;
      return /* @__PURE__ */ jsxs(
        "g",
        {
          "data-muted": focusId !== null && !near,
          style: cssVars({ "--yg-pulse-phase": `${phase}` }),
          children: [
            /* @__PURE__ */ jsx("path", { d, strokeWidth: cell, opacity: edge.active ? 0.54 : 0.28 }),
            bands.map(({ name, offset, dash, weight, ink }) => /* @__PURE__ */ jsx(
              "path",
              {
                className: `yg-pulse-${name}`,
                "data-edge": name === "wave" ? edge.id : void 0,
                d,
                strokeWidth: weight,
                strokeLinecap: "round",
                opacity: ink,
                pathLength: 100,
                strokeDasharray: `${dash} ${100 - dash}`,
                strokeDashoffset: offset - 50,
                style: cssVars({ "--yg-wave-from": offset, "--yg-wave-to": offset - 100 })
              },
              name
            ))
          ]
        },
        edge.id
      );
    }) })
  ] });
}

// packages/web/src/patterns/agent-orchestration.tsx
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function AgentNodeMark({
  agent = "arch-sage",
  color,
  state = "ready",
  size = 40,
  animated = true,
  isBoard = false,
  label = ""
}) {
  if (isBoard) {
    const boardSvg = /* @__PURE__ */ jsxs2("svg", { viewBox: "0 0 36 36", width: size, height: size, "aria-hidden": "true", children: [
      /* @__PURE__ */ jsx2(
        "rect",
        {
          x: "4",
          y: "4",
          width: "28",
          height: "28",
          rx: "8",
          fill: "none",
          stroke: "currentColor",
          strokeWidth: "1.3",
          strokeDasharray: "3 2.5"
        }
      ),
      /* @__PURE__ */ jsx2("circle", { cx: "18", cy: "18", r: "4", fill: "currentColor" })
    ] });
    if (label) {
      return /* @__PURE__ */ jsx2("span", { className: "yg-board-marker", role: "img", "aria-label": label, children: boardSvg });
    }
    return /* @__PURE__ */ jsx2("span", { className: "yg-board-marker", "aria-hidden": "true", children: boardSvg });
  }
  return /* @__PURE__ */ jsx2(
    AgentAvatar,
    {
      agent,
      color,
      state,
      size,
      animated,
      label
    }
  );
}
function AgentRelay({
  steps,
  size = "md",
  label = "Agent handoff chain",
  onSelectStep,
  className = ""
}) {
  if (steps.length === 0) return null;
  const glyphSize = size === "sm" ? 28 : 34;
  return /* @__PURE__ */ jsx2("section", { className: `yg-agent-relay ${className}`.trim(), "data-size": size, "aria-label": label, children: steps.map((step, idx) => {
    const clickable = Boolean(onSelectStep && !step.isBoard);
    return /* @__PURE__ */ jsxs2("div", { className: "yg-relay-segment", children: [
      idx > 0 && /* @__PURE__ */ jsxs2(
        "div",
        {
          className: "yg-relay-link",
          "data-active": step.edgeActive ? "true" : "false",
          "aria-hidden": "true",
          children: [
            step.edgeLabel && /* @__PURE__ */ jsx2("span", { className: "yg-relay-edge-cap", children: step.edgeLabel }),
            /* @__PURE__ */ jsxs2(
              "svg",
              {
                className: "yg-relay-svg",
                viewBox: "0 0 104 18",
                preserveAspectRatio: "none",
                "aria-hidden": "true",
                children: [
                  /* @__PURE__ */ jsx2(
                    "path",
                    {
                      d: "M 2 9 C 30 9, 68 9, 96 9",
                      className: "yg-relay-filament",
                      "data-active": step.edgeActive ? "true" : "false"
                    }
                  ),
                  /* @__PURE__ */ jsx2("path", { d: "M 91 5.5 L 98 9 L 91 12.5", className: "yg-relay-arrow" }),
                  step.edgeActive && /* @__PURE__ */ jsx2("circle", { r: "2.2", cy: "9", cx: "12", className: "yg-relay-bead" })
                ]
              }
            )
          ]
        }
      ),
      clickable ? /* @__PURE__ */ jsxs2(
        "button",
        {
          type: "button",
          className: "yg-relay-node yg-relay-node-btn",
          onClick: (e) => {
            e.stopPropagation();
            onSelectStep?.(step);
          },
          children: [
            /* @__PURE__ */ jsx2(
              AgentNodeMark,
              {
                agent: step.agent,
                color: step.color,
                state: step.state,
                size: glyphSize
              }
            ),
            /* @__PURE__ */ jsxs2("span", { className: "yg-relay-node-meta", children: [
              /* @__PURE__ */ jsx2("span", { className: "yg-relay-node-name", children: step.name }),
              step.caption && /* @__PURE__ */ jsx2("span", { className: "yg-relay-node-cap", children: step.caption })
            ] })
          ]
        }
      ) : /* @__PURE__ */ jsxs2("div", { className: "yg-relay-node", "data-board": step.isBoard ? "true" : "false", children: [
        /* @__PURE__ */ jsx2(
          AgentNodeMark,
          {
            agent: step.agent,
            color: step.color,
            state: step.state,
            isBoard: step.isBoard,
            size: glyphSize
          }
        ),
        /* @__PURE__ */ jsxs2("span", { className: "yg-relay-node-meta", children: [
          /* @__PURE__ */ jsx2("span", { className: "yg-relay-node-name", children: step.name }),
          step.caption && /* @__PURE__ */ jsx2("span", { className: "yg-relay-node-cap", children: step.caption })
        ] })
      ] })
    ] }, step.id);
  }) });
}
var MESH_EDGE_KIND_RANK = {
  blocker: 5,
  escalation: 4,
  peer_review: 3,
  delegation: 2,
  authority: 1
};
function formatMeshNodeAriaLabel(node) {
  const parts = [node.name];
  if (node.role) parts.push(node.role);
  if (node.statusLabel) parts.push(node.statusLabel);
  return parts.join(", ");
}
function resolveMeshGlyphSize(node, isCompact) {
  if (node.isBoard) return isCompact ? 28 : 32;
  if (node.tier === "executive") return isCompact ? 50 : 56;
  return isCompact ? 42 : 48;
}
function formatMeshWhisper(node) {
  if (node.isBoard || !node.focusTitle || node.focusTitle.trim().length === 0) return null;
  return node.focusTitle.length > 26 ? `${node.focusTitle.slice(0, 25)}\u2026` : node.focusTitle;
}
var COMPACT_MESH_METRICS = {
  width: 620,
  height: 344,
  boardX: 68,
  boardR: 28,
  execXWithBoard: 236,
  execXSolo: 136,
  execSpacing: 120,
  execR: 38,
  specR: 34,
  specSoloX: 474,
  specPairTopY: 96,
  specPairBottomY: 248,
  triadSideX: 446,
  triadMidX: 548,
  triadTopY: 76,
  triadBottomY: 268,
  arcRx: 168,
  arcRy: 116,
  arcCx: 390
};
var SPACIOUS_MESH_METRICS = {
  width: 940,
  height: 436,
  boardX: 98,
  boardR: 32,
  execXWithBoard: 338,
  execXSolo: 200,
  execSpacing: 144,
  execR: 44,
  specR: 38,
  specSoloX: 696,
  specPairTopY: 124,
  specPairBottomY: 316,
  triadSideX: 648,
  triadMidX: 806,
  triadTopY: 96,
  triadBottomY: 342,
  arcRx: 264,
  arcRy: 154,
  arcCx: 566
};
function computeTriadPosition(idx, metrics, midY) {
  if (idx === 0) return { x: metrics.triadSideX, y: metrics.triadTopY };
  if (idx === 1) return { x: metrics.triadMidX, y: midY };
  return { x: metrics.triadSideX, y: metrics.triadBottomY };
}
function computeSpecialistPosition(idx, specCount, metrics, midY) {
  if (specCount === 1) return { x: metrics.specSoloX, y: midY };
  if (specCount === 2) {
    return {
      x: metrics.specSoloX,
      y: idx === 0 ? metrics.specPairTopY : metrics.specPairBottomY
    };
  }
  if (specCount === 3) return computeTriadPosition(idx, metrics, midY);
  const t = idx / Math.max(1, specCount - 1);
  const angle = -0.92 + t * 1.84;
  return {
    x: metrics.arcCx + Math.cos(angle) * metrics.arcRx,
    y: midY + Math.sin(angle) * metrics.arcRy
  };
}
function dedupeMeshEdges(edges, pos) {
  const mergedByPair = /* @__PURE__ */ new Map();
  for (const e of edges) {
    if (e.from === e.to || !pos.has(e.from) || !pos.has(e.to)) continue;
    const key = e.from < e.to ? `${e.from}|${e.to}` : `${e.to}|${e.from}`;
    const prev = mergedByPair.get(key);
    if (!prev) {
      mergedByPair.set(key, { ...e });
      continue;
    }
    const rankDelta = MESH_EDGE_KIND_RANK[e.kind] - MESH_EDGE_KIND_RANK[prev.kind];
    const pickNew = rankDelta > 0 || rankDelta === 0 && Boolean(e.active) && !prev.active;
    mergedByPair.set(key, {
      ...pickNew ? e : prev,
      active: Boolean(prev.active || e.active)
    });
  }
  return [...mergedByPair.values()];
}
function buildSkipTierEdgePath(a, b, aTier, isCompact, midY, height) {
  const spec = aTier === "specialist" ? a : b;
  const board = aTier === "board" ? a : b;
  const goTop = spec.y <= midY;
  const archY = goTop ? isCompact ? 20 : 28 : height - (isCompact ? 20 : 28);
  const sx = board.x + 12;
  const sy = board.y + (goTop ? -board.r - 4 : board.r + 4);
  const tx = spec.x - 16;
  const ty = spec.y + (goTop ? -spec.r - 4 : spec.r + 4);
  return `M ${sx} ${sy} C ${sx + 90} ${archY}, ${tx - 90} ${archY}, ${tx} ${ty}`;
}
function buildDirectEdgePath(a, b, isCompact) {
  const ay = a.y - 10;
  const by = b.y - 10;
  const dx = b.x - a.x;
  const dy = by - ay;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const sx = a.x + ux * (a.r + 6);
  const sy = ay + uy * (a.r + 6);
  const tx = b.x - ux * (b.r + 6);
  const ty = by - uy * (b.r + 6);
  const spanX = Math.abs(tx - sx);
  if (spanX > 48) {
    const pull = spanX * 0.44;
    const dir = tx >= sx ? 1 : -1;
    return `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + dir * pull).toFixed(1)} ${sy.toFixed(1)}, ${(tx - dir * pull).toFixed(1)} ${ty.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
  }
  const bow = isCompact ? 34 : 44;
  return `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + bow).toFixed(1)} ${(sy + (ty - sy) * 0.3).toFixed(1)}, ${(tx + bow).toFixed(1)} ${(ty - (ty - sy) * 0.3).toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
}
function buildMeshEdgePath(a, b, isCompact, midY, height) {
  const aTier = a.node.isBoard ? "board" : a.node.tier;
  const bTier = b.node.isBoard ? "board" : b.node.tier;
  const isSkipTier = aTier === "specialist" && bTier === "board" || aTier === "board" && bTier === "specialist";
  if (isSkipTier) return buildSkipTierEdgePath(a, b, aTier, isCompact, midY, height);
  return buildDirectEdgePath(a, b, isCompact);
}
function computeMeshCanvasLayout(nodes, edges, isCompact) {
  const metrics = isCompact ? COMPACT_MESH_METRICS : SPACIOUS_MESH_METRICS;
  const { width, height } = metrics;
  const midY = Math.round(height / 2) + 4;
  const boardNode = nodes.find((n) => n.tier === "board" || n.isBoard) ?? null;
  const execNodes = nodes.filter((n) => n.tier === "executive" && !n.isBoard);
  const specNodes = nodes.filter((n) => n.tier === "specialist" && !n.isBoard);
  const pos = /* @__PURE__ */ new Map();
  if (boardNode) {
    pos.set(boardNode.id, { node: boardNode, x: metrics.boardX, y: midY, r: metrics.boardR });
  }
  const execX = boardNode ? metrics.execXWithBoard : metrics.execXSolo;
  execNodes.forEach((n, idx) => {
    const y = midY + (idx - (execNodes.length - 1) / 2) * metrics.execSpacing;
    pos.set(n.id, { node: n, x: execX, y, r: metrics.execR });
  });
  specNodes.forEach((n, idx) => {
    const pt = computeSpecialistPosition(idx, specNodes.length, metrics, midY);
    pos.set(n.id, { node: n, x: Math.round(pt.x), y: Math.round(pt.y), r: metrics.specR });
  });
  const resolvedEdges = [];
  for (const e of dedupeMeshEdges(edges, pos)) {
    const a = pos.get(e.from);
    const b = pos.get(e.to);
    if (!a || !b) continue;
    resolvedEdges.push({ ...e, d: buildMeshEdgePath(a, b, isCompact, midY, height) });
  }
  const focalX = execNodes.length > 0 ? execX : Math.round(width / 2);
  return { width, height, midY, focalX, positioned: [...pos.values()], resolvedEdges };
}
function EnsembleNodeButton({
  node,
  isFocused,
  isDimmed,
  onOpenNode,
  onHover
}) {
  return /* @__PURE__ */ jsxs2(
    "button",
    {
      type: "button",
      className: "yg-ensemble-node",
      "data-focused": isFocused ? "true" : "false",
      "data-dimmed": isDimmed ? "true" : "false",
      "aria-label": formatMeshNodeAriaLabel(node),
      onClick: () => onOpenNode?.(node.id),
      onMouseEnter: () => onHover(node.id),
      onMouseLeave: () => onHover(null),
      onFocus: () => onHover(node.id),
      onBlur: () => onHover(null),
      children: [
        /* @__PURE__ */ jsx2(AgentNodeMark, { agent: node.agent, color: node.color, state: node.state, size: 50 }),
        /* @__PURE__ */ jsx2("span", { className: "yg-ensemble-name", children: node.name }),
        node.role && /* @__PURE__ */ jsx2("span", { className: "yg-ensemble-role", children: node.role }),
        node.statusLabel && /* @__PURE__ */ jsxs2("span", { className: "yg-ensemble-status", "data-tone": node.statusTone ?? "neutral", children: [
          /* @__PURE__ */ jsx2(
            "span",
            {
              className: "yg-ensemble-dot",
              "data-tone": node.statusTone ?? "neutral",
              "aria-hidden": "true"
            }
          ),
          /* @__PURE__ */ jsx2("span", { children: node.statusLabel })
        ] })
      ]
    }
  );
}
function AgentMeshEnsemble({
  nodes,
  edges,
  label,
  className,
  focusId,
  connectedSet,
  onOpenNode,
  onHover
}) {
  const people = nodes.filter((n) => !n.isBoard);
  const nCount = Math.max(1, people.length);
  const indexById = new Map(people.map((n, i) => [n.id, i]));
  const activeLinks = edges.filter(
    (e) => e.kind !== "authority" && e.to !== "board" && indexById.has(e.from) && indexById.has(e.to)
  );
  return /* @__PURE__ */ jsxs2("section", { className: `yg-agent-ensemble ${className}`.trim(), "aria-label": label, children: [
    activeLinks.length > 0 && people.length > 1 && /* @__PURE__ */ jsx2(
      "svg",
      {
        className: "yg-ensemble-arcs",
        viewBox: "0 0 1000 56",
        preserveAspectRatio: "none",
        "aria-hidden": "true",
        children: activeLinks.map((e, idx) => {
          const iA = indexById.get(e.from);
          const iB = indexById.get(e.to);
          if (iA === void 0 || iB === void 0) return null;
          const leftIdx = Math.min(iA, iB);
          const rightIdx = Math.max(iA, iB);
          const x1 = (leftIdx + 0.5) / nCount * 1e3;
          const x2 = (rightIdx + 0.5) / nCount * 1e3;
          const midX = (x1 + x2) / 2;
          const span = rightIdx - leftIdx;
          const lift = Math.max(6, 40 - span * 9 - idx % 3 * 5);
          const d = `M ${x1} 52 Q ${midX} ${lift} ${x2} 52`;
          const ignited = focusId !== null ? e.from === focusId || e.to === focusId : Boolean(e.active);
          const dimmed = focusId !== null && !ignited;
          return /* @__PURE__ */ jsx2("g", { children: /* @__PURE__ */ jsx2(
            "path",
            {
              d,
              className: "yg-mesh-edge",
              "data-kind": e.kind,
              "data-active": ignited ? "true" : "false",
              "data-dimmed": dimmed ? "true" : "false"
            }
          ) }, e.id);
        })
      }
    ),
    /* @__PURE__ */ jsx2(
      "div",
      {
        className: "yg-ensemble-row",
        style: cssVars({ "--yg-ensemble-cols": Math.min(people.length, 6) }),
        children: people.map((node) => /* @__PURE__ */ jsx2(
          EnsembleNodeButton,
          {
            node,
            isFocused: focusId === node.id,
            isDimmed: focusId !== null && !connectedSet.has(node.id),
            onOpenNode,
            onHover
          },
          node.id
        ))
      }
    )
  ] });
}
function MeshCanvasNodeButton({
  node,
  x,
  y,
  isCompact,
  isSelected,
  isFocused,
  isDimmed,
  onSelect,
  onOpenNode,
  onHover
}) {
  const glyphSize = resolveMeshGlyphSize(node, isCompact);
  const whisperText = formatMeshWhisper(node);
  return /* @__PURE__ */ jsxs2(
    "button",
    {
      type: "button",
      className: "yg-mesh-node",
      "data-tier": node.tier,
      "data-selected": isSelected ? "true" : "false",
      "data-focused": isFocused ? "true" : "false",
      "data-dimmed": isDimmed ? "true" : "false",
      style: cssVars({ "--yg-node-x": `${x}px`, "--yg-node-y": `${y}px` }),
      "aria-label": formatMeshNodeAriaLabel(node),
      onClick: (e) => {
        e.stopPropagation();
        onSelect(node.isBoard && isSelected ? null : node.id);
      },
      onDoubleClick: (e) => {
        e.stopPropagation();
        if (!node.isBoard) onOpenNode?.(node.id);
      },
      onMouseEnter: () => onHover(node.id),
      onMouseLeave: () => onHover(null),
      children: [
        whisperText && /* @__PURE__ */ jsx2("span", { className: "yg-mesh-whisper", title: node.focusTitle, children: whisperText }),
        /* @__PURE__ */ jsx2("span", { className: "yg-mesh-halo", "data-board": node.isBoard ? "true" : "false", children: /* @__PURE__ */ jsx2(
          AgentNodeMark,
          {
            agent: node.agent,
            color: node.color,
            state: node.state,
            isBoard: node.isBoard,
            size: glyphSize
          }
        ) }),
        /* @__PURE__ */ jsxs2("span", { className: "yg-mesh-node-copy", children: [
          /* @__PURE__ */ jsxs2("span", { className: "yg-mesh-node-name", children: [
            !node.isBoard && /* @__PURE__ */ jsx2(
              "span",
              {
                className: "yg-ensemble-dot",
                "data-tone": node.statusTone ?? "neutral",
                "aria-hidden": "true"
              }
            ),
            /* @__PURE__ */ jsx2("span", { children: node.name })
          ] }),
          node.role && /* @__PURE__ */ jsx2("span", { className: "yg-mesh-node-role", children: node.role }),
          node.modelLabel && !node.isBoard && /* @__PURE__ */ jsx2("span", { className: "yg-mesh-node-model", children: node.modelLabel })
        ] })
      ]
    }
  );
}
function StackedLinks({
  ids,
  edges,
  edgeClass,
  focused,
  highlight
}) {
  if (!edges.length || !ids.length) return null;
  const rows = new Map(ids.map((id, i) => [id, i + 0.5]));
  return /* @__PURE__ */ jsx2(
    "svg",
    {
      className: "yg-stacked-links",
      viewBox: `0 0 24 ${ids.length}`,
      preserveAspectRatio: "none",
      "aria-hidden": "true",
      children: edges.map((edge) => {
        const from = rows.get(edge.from);
        const to = rows.get(edge.to);
        if (from === void 0 || to === void 0) return null;
        const x = Math.max(1, 17 - Math.abs(from - to) * 5);
        const active = highlight(edge);
        return /* @__PURE__ */ jsx2(
          "path",
          {
            className: edgeClass,
            "data-kind": edge.kind,
            "data-highlighted": active,
            "data-active": active,
            "data-dimmed": focused && !active,
            vectorEffect: "non-scaling-stroke",
            d: `M 24 ${from} C ${x} ${from}, ${x} ${to}, 24 ${to}`
          },
          edge.id
        );
      })
    }
  );
}
function AgentMeshCanvas({
  nodes,
  edges,
  density,
  label,
  className,
  selectedId,
  focusId,
  connectedSet,
  onSelect,
  onOpenNode,
  onHover,
  renderPeek
}) {
  const isCompact = density === "compact";
  const canvasRef = useRef2(null);
  const onSelectRef = useRef2(onSelect);
  onSelectRef.current = onSelect;
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const handleClick = (event) => {
      if (event.target instanceof Element && event.target.closest(".yg-mesh-node")) return;
      onSelectRef.current(null);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onSelectRef.current(null);
    };
    canvas.addEventListener("click", handleClick);
    canvas.addEventListener("keydown", handleKeyDown);
    return () => {
      canvas.removeEventListener("click", handleClick);
      canvas.removeEventListener("keydown", handleKeyDown);
    };
  }, []);
  const layout = useMemo2(
    () => computeMeshCanvasLayout(nodes, edges, isCompact),
    [edges, isCompact, nodes]
  );
  const selectedNode = selectedId ? nodes.find((n) => n.id === selectedId) ?? null : null;
  return /* @__PURE__ */ jsxs2(
    "section",
    {
      className: `yg-agent-mesh ${className}`.trim(),
      "data-density": density,
      "aria-label": label,
      children: [
        /* @__PURE__ */ jsx2("div", { ref: canvasRef, className: "yg-mesh-canvas", children: /* @__PURE__ */ jsxs2(
          "div",
          {
            className: "yg-mesh-stage",
            style: cssVars({
              "--yg-stage-width": `${layout.width}px`,
              "--yg-stage-height": `${layout.height}px`
            }),
            children: [
              /* @__PURE__ */ jsxs2(
                "svg",
                {
                  className: "yg-mesh-svg",
                  viewBox: `0 0 ${layout.width} ${layout.height}`,
                  width: layout.width,
                  height: layout.height,
                  "aria-hidden": "true",
                  children: [
                    /* @__PURE__ */ jsx2(
                      "circle",
                      {
                        className: "yg-mesh-field-ring",
                        cx: layout.focalX,
                        cy: layout.midY - 10,
                        r: isCompact ? 96 : 128
                      }
                    ),
                    /* @__PURE__ */ jsx2(
                      "circle",
                      {
                        className: "yg-mesh-field-ring",
                        cx: layout.focalX,
                        cy: layout.midY - 10,
                        r: isCompact ? 204 : 268
                      }
                    ),
                    /* @__PURE__ */ jsx2(
                      "line",
                      {
                        className: "yg-mesh-field-axis",
                        x1: 24,
                        y1: layout.midY - 10,
                        x2: layout.width - 24,
                        y2: layout.midY - 10
                      }
                    ),
                    layout.resolvedEdges.map((e, idx) => {
                      const incident = focusId !== null && (e.from === focusId || e.to === focusId);
                      const ignited = focusId !== null ? incident : Boolean(e.active);
                      const dimmed = focusId !== null && !incident;
                      return /* @__PURE__ */ jsxs2("g", { children: [
                        /* @__PURE__ */ jsx2(
                          "path",
                          {
                            d: e.d,
                            className: "yg-mesh-edge",
                            "data-kind": e.kind,
                            "data-active": ignited ? "true" : "false",
                            "data-dimmed": dimmed ? "true" : "false"
                          }
                        ),
                        ignited && !dimmed && /* @__PURE__ */ jsx2(
                          "path",
                          {
                            d: e.d,
                            className: "yg-mesh-photon",
                            "data-kind": e.kind,
                            style: cssVars({ "--yg-photon-delay": `${-(idx * 0.7).toFixed(1)}s` })
                          }
                        )
                      ] }, e.id);
                    })
                  ]
                }
              ),
              /* @__PURE__ */ jsx2(
                StackedLinks,
                {
                  ids: layout.positioned.map(({ node }) => node.id),
                  edges: layout.resolvedEdges,
                  edgeClass: "yg-mesh-edge",
                  focused: focusId !== null,
                  highlight: (edge) => focusId === null ? Boolean(edge.active) : edge.from === focusId || edge.to === focusId
                }
              ),
              layout.positioned.map(({ node, x, y }) => /* @__PURE__ */ jsx2(
                MeshCanvasNodeButton,
                {
                  node,
                  x,
                  y,
                  isCompact,
                  isSelected: selectedId === node.id,
                  isFocused: focusId === node.id,
                  isDimmed: focusId !== null && !connectedSet.has(node.id),
                  onSelect,
                  onOpenNode,
                  onHover
                },
                node.id
              ))
            ]
          }
        ) }),
        selectedNode && renderPeek && /* @__PURE__ */ jsx2("section", { className: "yg-mesh-peek", "aria-label": `Selected: ${selectedNode.name}`, children: renderPeek(selectedNode) })
      ]
    }
  );
}
function pulseActivity(byId, edges) {
  const related = edges.filter(
    (edge) => edge.from !== edge.to && byId.has(edge.from) && byId.has(edge.to)
  );
  const linksByNode = /* @__PURE__ */ new Map();
  const activeLinks = related.filter((edge) => edge.active);
  for (const edge of activeLinks) {
    for (const id of [edge.from, edge.to]) {
      const links = linksByNode.get(id) ?? [];
      links.push(edge);
      linksByNode.set(id, links);
    }
  }
  const describe = (edge) => `${byId.get(edge.from)?.name} \u2192 ${byId.get(edge.to)?.name} \xB7 ${edge.label ?? edge.kind.replace("_", " ")}`;
  const flow = (edge) => edge.active ? `${describe(edge)} (active)` : describe(edge);
  const summary = (node) => {
    const links = node ? linksByNode.get(node.id) : activeLinks;
    if (links?.length === 1 && links[0]) return describe(links[0]);
    return node ? pulseSummary(node) : "";
  };
  return { related, linksByNode, summary, flow };
}
function adjacentPulse(layout, index, direction) {
  const points = Array.from(layout.points.values());
  const from = points[index];
  if (!from) return index;
  let nearest = index;
  let distance = Infinity;
  for (const [i, point] of points.entries()) {
    if (point.row !== from.row + direction) continue;
    const delta = Math.abs(point.x - from.x);
    if (delta < distance) {
      nearest = i;
      distance = delta;
    }
  }
  return nearest;
}
function movePulseFocus(event, layout, index) {
  const count = layout.points.size;
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const targets = {
    ArrowLeft: index - 1,
    ArrowRight: index + 1,
    ArrowUp: adjacentPulse(layout, index, -1),
    ArrowDown: adjacentPulse(layout, index, 1),
    Home: 0,
    End: count - 1
  };
  const target = targets[event.key];
  if (target === void 0) return;
  event.preventDefault();
  layout.ref.current?.querySelectorAll(".yg-pulse-node")[Math.max(0, Math.min(count - 1, target))]?.focus();
}
function pulseIdentity(node, size, active) {
  if (node.avatar != null) return node.avatar;
  if (node.isBoard) return /* @__PURE__ */ jsx2(AgentNodeMark, { isBoard: true, size });
  return /* @__PURE__ */ jsx2(
    AgentAvatar,
    {
      seed: node.agent ?? node.id,
      agent: node.agent,
      color: node.color,
      state: node.state,
      size,
      label: "",
      animated: active
    }
  );
}
function pulseSummary(node) {
  return [
    node.name,
    node.statusLabel ?? (node.state && agentPresenceLabels[node.state]),
    node.focusTitle
  ].filter(Boolean).join(" \xB7 ");
}
function PulseMesh({
  nodes,
  edges,
  label,
  selectedId,
  onSelect,
  onOpenNode,
  renderPeek,
  className,
  focusId,
  connectedSet,
  onHover
}) {
  const layout = usePulseField(useMemo2(() => nodes.map((node) => node.id), [nodes]));
  const byId = useMemo2(() => new Map(nodes.map((node) => [node.id, node])), [nodes]);
  const [cursor, setCursor] = useState2(null);
  const roving = nodes.length > 6;
  const tabId = cursor && byId.has(cursor) ? cursor : nodes[0]?.id;
  const shortcuts = roving ? "ArrowLeft ArrowRight ArrowUp ArrowDown Home End" : void 0;
  const selected = selectedId == null ? null : byId.get(selectedId);
  const visible = focusId && byId.get(focusId) || selected;
  const { related, linksByNode, summary, flow } = useMemo2(
    () => pulseActivity(byId, edges),
    [byId, edges]
  );
  const caption = selected ? pulseSummary(selected) : summary(visible ?? void 0);
  const connections = selected ? related.filter((edge) => edge.from === selected.id || edge.to === selected.id) : [];
  return /* @__PURE__ */ jsxs2("section", { "aria-label": label, className: `yg-pulse-mesh ${className}`, children: [
    /* @__PURE__ */ jsxs2(
      "div",
      {
        className: "yg-pulse-field",
        ref: layout.ref,
        style: cssVars({
          "--yg-pulse-time": `${SWEEP_DURATION_MS * 3}ms`,
          "--yg-field-h": `${layout.height}px`,
          "--yg-node-d": `${layout.size}px`
        }),
        children: [
          /* @__PURE__ */ jsx2(PulseLinks, { layout, edges: related, focusId }),
          nodes.map((node, index) => {
            const point = layout.points.get(node.id);
            if (!point) return null;
            const state = node.state;
            const status = node.statusLabel ?? (state && agentPresenceLabels[state]);
            const active = state === "working" || state === "thinking";
            const current = node.id === selectedId;
            const links = linksByNode.get(node.id) ?? [];
            return /* @__PURE__ */ jsxs2(
              SDKButton,
              {
                type: "button",
                className: "yg-pulse-node",
                tabIndex: !roving || tabId === node.id ? 0 : -1,
                "aria-keyshortcuts": shortcuts,
                "aria-label": [node.name, node.role, status, node.focusTitle].filter(Boolean).join(", "),
                "aria-description": links.length ? links.map(flow).join(". ") : void 0,
                "aria-pressed": current,
                "data-muted": Boolean(visible) && !connectedSet.has(node.id),
                "data-busy": active || links.length > 0,
                style: cssVars({ "--yg-node-x": `${point.x}px`, "--yg-node-y": `${point.y}px` }),
                onMouseEnter: () => onHover(node.id),
                onMouseLeave: () => onHover(null),
                onFocus: () => {
                  if (roving) setCursor(node.id);
                  onHover(node.id);
                },
                onKeyDown: (event) => {
                  if (roving) movePulseFocus(event, layout, index);
                },
                onBlur: () => onHover(null),
                onClick: () => {
                  onSelect(current ? null : node.id);
                  if (!current) onOpenNode?.(node.id);
                },
                children: [
                  /* @__PURE__ */ jsx2("span", { "aria-hidden": "true", children: pulseIdentity(node, layout.size, active) }),
                  !roving && /* @__PURE__ */ jsx2("span", { "aria-hidden": "true", className: "yg-pulse-name", children: node.name })
                ]
              },
              node.id
            );
          })
        ]
      }
    ),
    /* @__PURE__ */ jsx2("div", { className: "yg-pulse-caption", children: /* @__PURE__ */ jsx2(CausalShutter, { triggerKey: caption, children: caption }) }),
    /* @__PURE__ */ jsxs2("div", { className: "yg-pulse-context", hidden: !selected, children: [
      /* @__PURE__ */ jsx2(CausalShutter, { triggerKey: JSON.stringify(connections.map(flow)), children: connections.map((edge) => /* @__PURE__ */ jsx2("div", { children: flow(edge) }, edge.id)) }),
      selected && renderPeek?.(selected)
    ] })
  ] });
}
function AgentMesh({
  nodes,
  edges,
  variant,
  density = "spacious",
  label = "Agent collaboration network",
  selectedId: controlledSelectedId,
  onSelectNode,
  onOpenNode,
  renderPeek,
  className = ""
}) {
  const [internalSelected, setInternalSelected] = useState2(null);
  const [hoveredId, setHoveredId] = useState2(null);
  const selectedId = controlledSelectedId !== void 0 ? controlledSelectedId : internalSelected;
  const focusId = hoveredId ?? selectedId;
  const setSelected = (next) => {
    if (controlledSelectedId === void 0) setInternalSelected(next);
    onSelectNode?.(next);
  };
  const connectedSet = useMemo2(() => {
    const set = /* @__PURE__ */ new Set();
    if (!focusId) return set;
    set.add(focusId);
    for (const e of edges) {
      if (e.from === focusId) set.add(e.to);
      if (e.to === focusId) set.add(e.from);
    }
    return set;
  }, [edges, focusId]);
  if (variant === "pulse") {
    return /* @__PURE__ */ jsx2(
      PulseMesh,
      {
        variant: "pulse",
        nodes,
        edges,
        label,
        className,
        selectedId,
        focusId,
        connectedSet,
        onSelect: setSelected,
        onOpenNode,
        onHover: setHoveredId,
        renderPeek
      }
    );
  }
  if (variant === "ensemble") {
    return /* @__PURE__ */ jsx2(
      AgentMeshEnsemble,
      {
        nodes,
        edges,
        label,
        className,
        focusId,
        connectedSet,
        onOpenNode,
        onHover: setHoveredId
      }
    );
  }
  return /* @__PURE__ */ jsx2(
    AgentMeshCanvas,
    {
      nodes,
      edges,
      density,
      label,
      className,
      selectedId,
      focusId,
      connectedSet,
      onSelect: setSelected,
      onOpenNode,
      onHover: setHoveredId,
      renderPeek
    }
  );
}
function resolveTrajectoryKeyTarget(key, nodeId, orderedIds) {
  const idx = orderedIds.indexOf(nodeId);
  if (idx < 0 || orderedIds.length === 0) return null;
  if (key === "ArrowDown" || key === "ArrowRight") {
    return orderedIds[(idx + 1) % orderedIds.length] ?? null;
  }
  if (key === "ArrowUp" || key === "ArrowLeft") {
    return orderedIds[(idx - 1 + orderedIds.length) % orderedIds.length] ?? null;
  }
  if (key === "Home") return orderedIds[0] ?? null;
  if (key === "End") return orderedIds[orderedIds.length - 1] ?? null;
  return null;
}
function handleTrajectoryNodeKeyDown(event, nodeId, orderedIds, isSelected, focusNode, onSelectNode, onOpenNode) {
  if (event.target !== event.currentTarget) return;
  const navTarget = resolveTrajectoryKeyTarget(event.key, nodeId, orderedIds);
  if (navTarget) {
    event.preventDefault();
    focusNode(navTarget);
    return;
  }
  if (event.key !== " " && event.key !== "Enter") return;
  event.preventDefault();
  if (onSelectNode) onSelectNode(isSelected ? null : nodeId);
  else onOpenNode?.(nodeId);
}
function TrajectorySpineNode({
  node,
  orderedIds,
  isSelected,
  isTabStop,
  dimmed,
  registerRef,
  focusNode,
  onFocusNode,
  onSelectNode,
  onOpenNode
}) {
  return /* @__PURE__ */ jsxs2(
    "div",
    {
      ref: (el) => registerRef(node.id, el),
      role: "treeitem",
      "aria-selected": isSelected,
      tabIndex: isTabStop ? 0 : -1,
      className: "yg-trajectory-node yg-trajectory-node-spine",
      "data-selected": isSelected ? "true" : "false",
      "data-dimmed": dimmed ? "true" : "false",
      onFocus: () => onFocusNode(node.id),
      onClick: () => {
        onFocusNode(node.id);
        onSelectNode?.(isSelected ? null : node.id);
      },
      onDoubleClick: () => onOpenNode?.(node.id),
      onKeyDown: (e) => handleTrajectoryNodeKeyDown(
        e,
        node.id,
        orderedIds,
        isSelected,
        focusNode,
        onSelectNode,
        onOpenNode
      ),
      children: [
        node.ownerAgent && /* @__PURE__ */ jsx2(
          AgentNodeMark,
          {
            agent: node.ownerAgent,
            color: node.ownerColor,
            state: node.ownerState,
            size: 34
          }
        ),
        /* @__PURE__ */ jsxs2("div", { className: "yg-trajectory-node-body", children: [
          node.eyebrow && /* @__PURE__ */ jsx2("span", { className: "yg-trajectory-eyebrow", children: node.eyebrow }),
          /* @__PURE__ */ jsx2("span", { className: "yg-trajectory-title", children: node.title }),
          /* @__PURE__ */ jsxs2("div", { className: "yg-trajectory-foot", children: [
            /* @__PURE__ */ jsxs2("span", { className: "yg-ensemble-status", "data-tone": node.statusTone, children: [
              /* @__PURE__ */ jsx2("span", { className: "yg-ensemble-dot", "data-tone": node.statusTone, "aria-hidden": "true" }),
              /* @__PURE__ */ jsx2("span", { children: node.statusLabel })
            ] }),
            node.ownerName && /* @__PURE__ */ jsx2("span", { className: "yg-trajectory-owner", children: node.ownerName }),
            (node.unblocksCount ?? 0) > 0 && /* @__PURE__ */ jsxs2("span", { className: "yg-trajectory-unblocks", children: [
              "UNBLOCKS ",
              node.unblocksCount
            ] })
          ] })
        ] }),
        onOpenNode && /* @__PURE__ */ jsx2(
          "button",
          {
            type: "button",
            className: "yg-trajectory-open",
            onClick: (e) => {
              e.stopPropagation();
              onOpenNode(node.id);
            },
            children: "Open \u2192"
          }
        )
      ]
    }
  );
}
function TrajectoryCanvasNode({
  node,
  orderedIds,
  nodeWidth,
  nodeHeight,
  isSelected,
  isTabStop,
  dimmed,
  registerRef,
  focusNode,
  onFocusNode,
  onSelectNode,
  onOpenNode
}) {
  return /* @__PURE__ */ jsxs2(
    "div",
    {
      ref: (el) => registerRef(node.id, el),
      role: "treeitem",
      "aria-selected": isSelected,
      tabIndex: isTabStop ? 0 : -1,
      className: "yg-trajectory-node",
      "data-selected": isSelected ? "true" : "false",
      "data-dimmed": dimmed ? "true" : "false",
      "data-active": node.active ? "true" : "false",
      style: cssVars({
        "--yg-node-x": `${node.x}px`,
        "--yg-node-y": `${node.y}px`,
        "--yg-node-width": `${nodeWidth}px`,
        "--yg-node-min-height": `${nodeHeight}px`
      }),
      onFocus: () => onFocusNode(node.id),
      onClick: () => {
        onFocusNode(node.id);
        onSelectNode?.(isSelected ? null : node.id);
      },
      onDoubleClick: () => onOpenNode?.(node.id),
      onKeyDown: (e) => handleTrajectoryNodeKeyDown(
        e,
        node.id,
        orderedIds,
        isSelected,
        focusNode,
        onSelectNode,
        onOpenNode
      ),
      children: [
        node.ownerAgent && /* @__PURE__ */ jsx2("div", { className: "yg-trajectory-glyph-col", children: /* @__PURE__ */ jsx2(
          AgentNodeMark,
          {
            agent: node.ownerAgent,
            color: node.ownerColor,
            state: node.ownerState,
            size: 36
          }
        ) }),
        /* @__PURE__ */ jsxs2("div", { className: "yg-trajectory-node-body", children: [
          /* @__PURE__ */ jsxs2("div", { className: "yg-trajectory-top-row", children: [
            node.eyebrow && /* @__PURE__ */ jsx2("span", { className: "yg-trajectory-eyebrow", children: node.eyebrow }),
            onOpenNode && /* @__PURE__ */ jsx2(
              "button",
              {
                type: "button",
                className: "yg-trajectory-open",
                onClick: (e) => {
                  e.stopPropagation();
                  onOpenNode(node.id);
                },
                children: "Open \u2192"
              }
            )
          ] }),
          /* @__PURE__ */ jsx2("span", { className: "yg-trajectory-title", children: node.title }),
          /* @__PURE__ */ jsxs2("div", { className: "yg-trajectory-foot", children: [
            /* @__PURE__ */ jsxs2("span", { className: "yg-ensemble-status", "data-tone": node.statusTone, children: [
              /* @__PURE__ */ jsx2("span", { className: "yg-ensemble-dot", "data-tone": node.statusTone, "aria-hidden": "true" }),
              /* @__PURE__ */ jsx2("span", { children: node.statusLabel })
            ] }),
            (node.unblocksCount ?? 0) > 0 && /* @__PURE__ */ jsxs2("span", { className: "yg-trajectory-unblocks", children: [
              "UNBLOCKS ",
              node.unblocksCount
            ] })
          ] })
        ] })
      ]
    }
  );
}
function TrajectoryGraph({
  nodes,
  edges,
  width,
  height,
  nodeWidth = 272,
  nodeHeight = 92,
  selectedId = null,
  lineageSet,
  viewMode = "graph",
  onSelectNode,
  onOpenNode,
  label = "Causal trajectory graph",
  className = ""
}) {
  const [focusedId, setFocusedId] = useState2(selectedId ?? nodes[0]?.id ?? null);
  const nodeRefs = useRef2(/* @__PURE__ */ new Map());
  const orderedNodes = useMemo2(
    () => [...nodes].sort((a, b) => a.col - b.col || a.row - b.row || a.id.localeCompare(b.id)),
    [nodes]
  );
  const orderedIds = useMemo2(() => orderedNodes.map((n) => n.id), [orderedNodes]);
  const activeFocusId = (focusedId && orderedIds.includes(focusedId) ? focusedId : null) ?? (selectedId && orderedIds.includes(selectedId) ? selectedId : null) ?? orderedIds[0] ?? null;
  function registerRef(id, el) {
    if (el) nodeRefs.current.set(id, el);
    else nodeRefs.current.delete(id);
  }
  function focusNode(nextId) {
    setFocusedId(nextId);
    nodeRefs.current.get(nextId)?.focus();
  }
  if (viewMode === "spine") {
    const byCol = /* @__PURE__ */ new Map();
    for (const n of orderedNodes) {
      const list = byCol.get(n.col) ?? [];
      list.push(n);
      byCol.set(n.col, list);
    }
    const cols = [...byCol.keys()].sort((a, b) => a - b);
    return /* @__PURE__ */ jsx2("section", { className: `yg-trajectory-spine ${className}`.trim(), "aria-label": label, children: /* @__PURE__ */ jsx2("div", { role: "tree", "aria-label": label, children: cols.map((colIdx) => {
      const stageLabel = `STAGE ${String(colIdx + 1).padStart(2, "0")}`;
      return /* @__PURE__ */ jsxs2("div", { className: "yg-spine-stage", children: [
        /* @__PURE__ */ jsx2("div", { className: "yg-spine-stage-cap", children: stageLabel }),
        /* @__PURE__ */ jsx2("div", { className: "yg-spine-list", children: (byCol.get(colIdx) ?? []).map((node) => /* @__PURE__ */ jsx2(
          TrajectorySpineNode,
          {
            node,
            orderedIds,
            isSelected: selectedId === node.id,
            isTabStop: activeFocusId === node.id,
            dimmed: Boolean(selectedId && lineageSet && !lineageSet.has(node.id)),
            registerRef,
            focusNode,
            onFocusNode: setFocusedId,
            onSelectNode,
            onOpenNode
          },
          node.id
        )) })
      ] }, colIdx);
    }) }) });
  }
  return /* @__PURE__ */ jsx2("section", { className: `yg-trajectory-shell ${className}`.trim(), "aria-label": label, children: /* @__PURE__ */ jsxs2(
    "div",
    {
      className: "yg-trajectory-stage",
      role: "tree",
      "aria-label": label,
      style: cssVars({
        "--yg-stage-width": `${width}px`,
        "--yg-stage-height": `${height}px`
      }),
      children: [
        /* @__PURE__ */ jsx2("svg", { className: "yg-trajectory-svg", width, height, "aria-hidden": "true", children: edges.map((e) => {
          const midX = (e.ax + e.bx) / 2;
          const d = `M ${e.ax} ${e.ay} C ${midX} ${e.ay}, ${midX} ${e.by}, ${e.bx} ${e.by}`;
          const highlighted = Boolean(
            selectedId && lineageSet?.has(e.from) && lineageSet.has(e.to)
          );
          const dimmed = Boolean(selectedId && !highlighted);
          return /* @__PURE__ */ jsx2(
            "path",
            {
              d,
              className: "yg-trajectory-edge",
              "data-kind": e.kind,
              "data-highlighted": highlighted ? "true" : "false",
              "data-dimmed": dimmed ? "true" : "false"
            },
            e.id
          );
        }) }),
        /* @__PURE__ */ jsx2(
          StackedLinks,
          {
            ids: orderedIds,
            edges,
            edgeClass: "yg-trajectory-edge",
            focused: Boolean(selectedId),
            highlight: (edge) => Boolean(selectedId && lineageSet?.has(edge.from) && lineageSet.has(edge.to))
          }
        ),
        orderedNodes.map((node) => /* @__PURE__ */ jsx2(
          TrajectoryCanvasNode,
          {
            node,
            orderedIds,
            nodeWidth,
            nodeHeight,
            isSelected: selectedId === node.id,
            isTabStop: activeFocusId === node.id,
            dimmed: Boolean(selectedId && lineageSet && !lineageSet.has(node.id)),
            registerRef,
            focusNode,
            onFocusNode: setFocusedId,
            onSelectNode,
            onOpenNode
          },
          node.id
        ))
      ]
    }
  ) });
}
function CommandBar({
  leading,
  value,
  onChange,
  onSubmit,
  placeholder,
  inputLabel,
  disabled = false,
  canSubmit = true,
  submitLabel = "Send",
  modes,
  activeMode,
  onModeChange,
  shortcutLabel,
  onShortcutClick,
  receipt,
  className = ""
}) {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!disabled && canSubmit) onSubmit();
  };
  return /* @__PURE__ */ jsxs2("div", { className: `yg-command-bar-wrap ${className}`.trim(), children: [
    /* @__PURE__ */ jsxs2("form", { className: "yg-command-bar", onSubmit: handleFormSubmit, "aria-label": inputLabel, children: [
      leading && /* @__PURE__ */ jsx2("div", { className: "yg-command-bar-leading", children: leading }),
      /* @__PURE__ */ jsx2(
        SDKInput,
        {
          type: "text",
          className: "yg-command-bar-input",
          value,
          onChange: (e) => onChange(e.target.value),
          placeholder,
          "aria-label": inputLabel,
          disabled
        }
      ),
      modes && modes.length > 0 && onModeChange && /* @__PURE__ */ jsx2("div", { className: "yg-command-bar-modes", role: "toolbar", "aria-label": "Command mode", children: modes.map((m) => /* @__PURE__ */ jsx2(
        SDKToggle,
        {
          pressed: activeMode === m.id,
          onPressedChange: () => onModeChange(m.id),
          className: "yg-command-bar-mode",
          "data-active": activeMode === m.id ? "true" : "false",
          "data-danger": m.danger ? "true" : "false",
          disabled,
          children: m.label
        },
        m.id
      )) }),
      /* @__PURE__ */ jsx2(
        SDKButton,
        {
          type: "submit",
          className: "yg-command-bar-submit",
          disabled: disabled || !canSubmit,
          "aria-label": submitLabel,
          title: submitLabel,
          children: /* @__PURE__ */ jsx2(Icon, { name: "next", size: 14 })
        }
      ),
      shortcutLabel && onShortcutClick && /* @__PURE__ */ jsx2(
        SDKButton,
        {
          type: "button",
          className: "yg-command-bar-shortcut",
          onClick: onShortcutClick,
          "aria-label": `Open command palette (${shortcutLabel})`,
          title: `Command Palette (${shortcutLabel})`,
          children: shortcutLabel
        }
      )
    ] }),
    receipt && /* @__PURE__ */ jsx2("div", { className: "yg-command-bar-receipt", role: "status", children: receipt })
  ] });
}

export {
  AgentRelay,
  AgentMesh,
  TrajectoryGraph,
  CommandBar
};
