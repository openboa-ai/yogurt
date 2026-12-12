"use client";
import {
  AgentAvatar
} from "./chunk-DI7U5WOX.js";
import {
  Icon,
  cssVars
} from "./chunk-XS6O3APU.js";

// packages/web/src/patterns/agent-orchestration.tsx
import { Button as SDKButton } from "@ui-sdk/react/button";
import { Input as SDKInput } from "@ui-sdk/react/input";
import { Toggle as SDKToggle } from "@ui-sdk/react/toggle";
import { useEffect, useMemo, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function AgentGlyph({
  agent = "arch-sage",
  color,
  state = "ready",
  size = 40,
  animated = true,
  showOrbit,
  statusTone,
  isBoard = false,
  label = "",
  className = ""
}) {
  const orbitActive = !isBoard && (showOrbit ?? state === "working");
  const stageSize = size + (orbitActive ? 12 : 4);
  if (isBoard) {
    const boardClass = `yg-agent-glyph yg-agent-glyph-board ${className}`.trim();
    const boardStyle = { inlineSize: size, blockSize: size };
    const boardSvg = /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 36 36", width: size, height: size, "aria-hidden": "true", children: [
      /* @__PURE__ */ jsx(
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
      /* @__PURE__ */ jsx("circle", { cx: "18", cy: "18", r: "4", fill: "currentColor" })
    ] });
    if (label) {
      return /* @__PURE__ */ jsx("span", { className: boardClass, style: boardStyle, role: "img", "aria-label": label, children: boardSvg });
    }
    return /* @__PURE__ */ jsx("span", { className: boardClass, style: boardStyle, "aria-hidden": "true", children: boardSvg });
  }
  return /* @__PURE__ */ jsxs(
    "span",
    {
      className: `yg-agent-glyph ${className}`.trim(),
      "data-state": state,
      "data-orbit": orbitActive ? "true" : "false",
      style: cssVars({ "--yg-glyph-size": `${stageSize}px` }),
      children: [
        orbitActive && /* @__PURE__ */ jsxs(
          "svg",
          {
            className: "yg-agent-glyph-orbit",
            viewBox: "0 0 64 64",
            width: stageSize,
            height: stageSize,
            "aria-hidden": "true",
            children: [
              /* @__PURE__ */ jsx(
                "circle",
                {
                  cx: "32",
                  cy: "32",
                  r: "29",
                  fill: "none",
                  stroke: "currentColor",
                  strokeWidth: "0.75",
                  strokeOpacity: "0.16"
                }
              ),
              /* @__PURE__ */ jsx(
                "circle",
                {
                  cx: "32",
                  cy: "32",
                  r: "29",
                  fill: "none",
                  stroke: "currentColor",
                  strokeWidth: "1.15",
                  strokeLinecap: "round",
                  strokeDasharray: "36 146"
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsx("span", { className: "yg-agent-glyph-figure", children: /* @__PURE__ */ jsx(
          AgentAvatar,
          {
            agent,
            color,
            state,
            size,
            animated,
            label
          }
        ) }),
        statusTone && (statusTone === "danger" || statusTone === "warning" || statusTone === "brand") && /* @__PURE__ */ jsx("span", { className: "yg-agent-glyph-dot", "data-tone": statusTone, "aria-hidden": "true" })
      ]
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
  return /* @__PURE__ */ jsx("section", { className: `yg-agent-relay ${className}`.trim(), "data-size": size, "aria-label": label, children: steps.map((step, idx) => {
    const clickable = Boolean(onSelectStep && !step.isBoard);
    return /* @__PURE__ */ jsxs("div", { className: "yg-relay-segment", children: [
      idx > 0 && /* @__PURE__ */ jsxs(
        "div",
        {
          className: "yg-relay-link",
          "data-active": step.edgeActive ? "true" : "false",
          "aria-hidden": "true",
          children: [
            step.edgeLabel && /* @__PURE__ */ jsx("span", { className: "yg-relay-edge-cap", children: step.edgeLabel }),
            /* @__PURE__ */ jsxs(
              "svg",
              {
                className: "yg-relay-svg",
                viewBox: "0 0 104 18",
                preserveAspectRatio: "none",
                "aria-hidden": "true",
                children: [
                  /* @__PURE__ */ jsx(
                    "path",
                    {
                      d: "M 2 9 C 30 9, 68 9, 96 9",
                      className: "yg-relay-filament",
                      "data-active": step.edgeActive ? "true" : "false"
                    }
                  ),
                  /* @__PURE__ */ jsx("path", { d: "M 91 5.5 L 98 9 L 91 12.5", className: "yg-relay-arrow" }),
                  step.edgeActive && /* @__PURE__ */ jsx("circle", { r: "2.2", cy: "9", cx: "12", className: "yg-relay-bead" })
                ]
              }
            )
          ]
        }
      ),
      clickable ? /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          className: "yg-relay-node yg-relay-node-btn",
          onClick: (e) => {
            e.stopPropagation();
            onSelectStep?.(step);
          },
          children: [
            /* @__PURE__ */ jsx(
              AgentGlyph,
              {
                agent: step.agent,
                color: step.color,
                state: step.state,
                size: glyphSize,
                showOrbit: step.state === "working"
              }
            ),
            /* @__PURE__ */ jsxs("span", { className: "yg-relay-node-meta", children: [
              /* @__PURE__ */ jsx("span", { className: "yg-relay-node-name", children: step.name }),
              step.caption && /* @__PURE__ */ jsx("span", { className: "yg-relay-node-cap", children: step.caption })
            ] })
          ]
        }
      ) : /* @__PURE__ */ jsxs("div", { className: "yg-relay-node", "data-board": step.isBoard ? "true" : "false", children: [
        /* @__PURE__ */ jsx(
          AgentGlyph,
          {
            agent: step.agent,
            color: step.color,
            state: step.state,
            isBoard: step.isBoard,
            size: glyphSize
          }
        ),
        /* @__PURE__ */ jsxs("span", { className: "yg-relay-node-meta", children: [
          /* @__PURE__ */ jsx("span", { className: "yg-relay-node-name", children: step.name }),
          step.caption && /* @__PURE__ */ jsx("span", { className: "yg-relay-node-cap", children: step.caption })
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
  return /* @__PURE__ */ jsxs(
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
        /* @__PURE__ */ jsx(AgentGlyph, { agent: node.agent, color: node.color, state: node.state, size: 50 }),
        /* @__PURE__ */ jsx("span", { className: "yg-ensemble-name", children: node.name }),
        node.role && /* @__PURE__ */ jsx("span", { className: "yg-ensemble-role", children: node.role }),
        node.statusLabel && /* @__PURE__ */ jsxs("span", { className: "yg-ensemble-status", "data-tone": node.statusTone ?? "neutral", children: [
          /* @__PURE__ */ jsx(
            "span",
            {
              className: "yg-ensemble-dot",
              "data-tone": node.statusTone ?? "neutral",
              "aria-hidden": "true"
            }
          ),
          /* @__PURE__ */ jsx("span", { children: node.statusLabel })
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
  return /* @__PURE__ */ jsxs("section", { className: `yg-agent-ensemble ${className}`.trim(), "aria-label": label, children: [
    activeLinks.length > 0 && people.length > 1 && /* @__PURE__ */ jsx(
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
          return /* @__PURE__ */ jsx("g", { children: /* @__PURE__ */ jsx(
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
    /* @__PURE__ */ jsx(
      "div",
      {
        className: "yg-ensemble-row",
        style: cssVars({ "--yg-ensemble-cols": Math.min(people.length, 6) }),
        children: people.map((node) => /* @__PURE__ */ jsx(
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
  return /* @__PURE__ */ jsxs(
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
        whisperText && /* @__PURE__ */ jsx("span", { className: "yg-mesh-whisper", title: node.focusTitle, children: whisperText }),
        /* @__PURE__ */ jsx("span", { className: "yg-mesh-halo", "data-board": node.isBoard ? "true" : "false", children: /* @__PURE__ */ jsx(
          AgentGlyph,
          {
            agent: node.agent,
            color: node.color,
            state: node.state,
            isBoard: node.isBoard,
            size: glyphSize
          }
        ) }),
        /* @__PURE__ */ jsxs("span", { className: "yg-mesh-node-copy", children: [
          /* @__PURE__ */ jsxs("span", { className: "yg-mesh-node-name", children: [
            !node.isBoard && /* @__PURE__ */ jsx(
              "span",
              {
                className: "yg-ensemble-dot",
                "data-tone": node.statusTone ?? "neutral",
                "aria-hidden": "true"
              }
            ),
            /* @__PURE__ */ jsx("span", { children: node.name })
          ] }),
          node.role && /* @__PURE__ */ jsx("span", { className: "yg-mesh-node-role", children: node.role }),
          node.modelLabel && !node.isBoard && /* @__PURE__ */ jsx("span", { className: "yg-mesh-node-model", children: node.modelLabel })
        ] })
      ]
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
  const canvasRef = useRef(null);
  const onSelectRef = useRef(onSelect);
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
  const layout = useMemo(
    () => computeMeshCanvasLayout(nodes, edges, isCompact),
    [edges, isCompact, nodes]
  );
  const selectedNode = selectedId ? nodes.find((n) => n.id === selectedId) ?? null : null;
  return /* @__PURE__ */ jsxs(
    "section",
    {
      className: `yg-agent-mesh ${className}`.trim(),
      "data-density": density,
      "aria-label": label,
      children: [
        /* @__PURE__ */ jsx("div", { ref: canvasRef, className: "yg-mesh-canvas", children: /* @__PURE__ */ jsxs(
          "div",
          {
            className: "yg-mesh-stage",
            style: cssVars({
              "--yg-stage-width": `${layout.width}px`,
              "--yg-stage-height": `${layout.height}px`
            }),
            children: [
              /* @__PURE__ */ jsxs(
                "svg",
                {
                  className: "yg-mesh-svg",
                  viewBox: `0 0 ${layout.width} ${layout.height}`,
                  width: layout.width,
                  height: layout.height,
                  "aria-hidden": "true",
                  children: [
                    /* @__PURE__ */ jsx(
                      "circle",
                      {
                        className: "yg-mesh-field-ring",
                        cx: layout.focalX,
                        cy: layout.midY - 10,
                        r: isCompact ? 96 : 128
                      }
                    ),
                    /* @__PURE__ */ jsx(
                      "circle",
                      {
                        className: "yg-mesh-field-ring",
                        cx: layout.focalX,
                        cy: layout.midY - 10,
                        r: isCompact ? 204 : 268
                      }
                    ),
                    /* @__PURE__ */ jsx(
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
                      return /* @__PURE__ */ jsxs("g", { children: [
                        /* @__PURE__ */ jsx(
                          "path",
                          {
                            d: e.d,
                            className: "yg-mesh-edge",
                            "data-kind": e.kind,
                            "data-active": ignited ? "true" : "false",
                            "data-dimmed": dimmed ? "true" : "false"
                          }
                        ),
                        ignited && !dimmed && /* @__PURE__ */ jsx(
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
              layout.positioned.map(({ node, x, y }) => /* @__PURE__ */ jsx(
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
        selectedNode && renderPeek && /* @__PURE__ */ jsx("section", { className: "yg-mesh-peek", "aria-label": `Selected: ${selectedNode.name}`, children: renderPeek(selectedNode) })
      ]
    }
  );
}
function AgentMesh({
  nodes,
  edges,
  variant = "canvas",
  density = "spacious",
  label = "Agent collaboration network",
  selectedId: controlledSelectedId,
  onSelectNode,
  onOpenNode,
  renderPeek,
  className = ""
}) {
  const [internalSelected, setInternalSelected] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const selectedId = controlledSelectedId !== void 0 ? controlledSelectedId : internalSelected;
  const focusId = hoveredId ?? selectedId;
  const setSelected = (next) => {
    if (controlledSelectedId === void 0) setInternalSelected(next);
    onSelectNode?.(next);
  };
  const connectedSet = useMemo(() => {
    const set = /* @__PURE__ */ new Set();
    if (!focusId) return set;
    set.add(focusId);
    for (const e of edges) {
      if (e.from === focusId) set.add(e.to);
      if (e.to === focusId) set.add(e.from);
    }
    return set;
  }, [edges, focusId]);
  if (variant === "ensemble") {
    return /* @__PURE__ */ jsx(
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
  return /* @__PURE__ */ jsx(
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
  return /* @__PURE__ */ jsxs(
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
        node.ownerAgent && /* @__PURE__ */ jsx(
          AgentGlyph,
          {
            agent: node.ownerAgent,
            color: node.ownerColor,
            state: node.ownerState,
            size: 34
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: "yg-trajectory-node-body", children: [
          node.eyebrow && /* @__PURE__ */ jsx("span", { className: "yg-trajectory-eyebrow", children: node.eyebrow }),
          /* @__PURE__ */ jsx("span", { className: "yg-trajectory-title", children: node.title }),
          /* @__PURE__ */ jsxs("div", { className: "yg-trajectory-foot", children: [
            /* @__PURE__ */ jsxs("span", { className: "yg-ensemble-status", "data-tone": node.statusTone, children: [
              /* @__PURE__ */ jsx("span", { className: "yg-ensemble-dot", "data-tone": node.statusTone, "aria-hidden": "true" }),
              /* @__PURE__ */ jsx("span", { children: node.statusLabel })
            ] }),
            node.ownerName && /* @__PURE__ */ jsx("span", { className: "yg-trajectory-owner", children: node.ownerName }),
            (node.unblocksCount ?? 0) > 0 && /* @__PURE__ */ jsxs("span", { className: "yg-trajectory-unblocks", children: [
              "UNBLOCKS ",
              node.unblocksCount
            ] })
          ] })
        ] }),
        onOpenNode && /* @__PURE__ */ jsx(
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
  return /* @__PURE__ */ jsxs(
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
        node.ownerAgent && /* @__PURE__ */ jsx("div", { className: "yg-trajectory-glyph-col", children: /* @__PURE__ */ jsx(
          AgentGlyph,
          {
            agent: node.ownerAgent,
            color: node.ownerColor,
            state: node.ownerState,
            size: 36
          }
        ) }),
        /* @__PURE__ */ jsxs("div", { className: "yg-trajectory-node-body", children: [
          /* @__PURE__ */ jsxs("div", { className: "yg-trajectory-top-row", children: [
            node.eyebrow && /* @__PURE__ */ jsx("span", { className: "yg-trajectory-eyebrow", children: node.eyebrow }),
            onOpenNode && /* @__PURE__ */ jsx(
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
          /* @__PURE__ */ jsx("span", { className: "yg-trajectory-title", children: node.title }),
          /* @__PURE__ */ jsxs("div", { className: "yg-trajectory-foot", children: [
            /* @__PURE__ */ jsxs("span", { className: "yg-ensemble-status", "data-tone": node.statusTone, children: [
              /* @__PURE__ */ jsx("span", { className: "yg-ensemble-dot", "data-tone": node.statusTone, "aria-hidden": "true" }),
              /* @__PURE__ */ jsx("span", { children: node.statusLabel })
            ] }),
            (node.unblocksCount ?? 0) > 0 && /* @__PURE__ */ jsxs("span", { className: "yg-trajectory-unblocks", children: [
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
  const [focusedId, setFocusedId] = useState(selectedId ?? nodes[0]?.id ?? null);
  const nodeRefs = useRef(/* @__PURE__ */ new Map());
  const orderedNodes = useMemo(
    () => [...nodes].sort((a, b) => a.col - b.col || a.row - b.row || a.id.localeCompare(b.id)),
    [nodes]
  );
  const orderedIds = useMemo(() => orderedNodes.map((n) => n.id), [orderedNodes]);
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
    return /* @__PURE__ */ jsx("section", { className: `yg-trajectory-spine ${className}`.trim(), "aria-label": label, children: /* @__PURE__ */ jsx("div", { role: "tree", "aria-label": label, children: cols.map((colIdx) => {
      const stageLabel = `STAGE ${String(colIdx + 1).padStart(2, "0")}`;
      return /* @__PURE__ */ jsxs("div", { className: "yg-spine-stage", children: [
        /* @__PURE__ */ jsx("div", { className: "yg-spine-stage-cap", children: stageLabel }),
        /* @__PURE__ */ jsx("div", { className: "yg-spine-list", children: (byCol.get(colIdx) ?? []).map((node) => /* @__PURE__ */ jsx(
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
  return /* @__PURE__ */ jsx("section", { className: `yg-trajectory-shell ${className}`.trim(), "aria-label": label, children: /* @__PURE__ */ jsxs(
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
        /* @__PURE__ */ jsx("svg", { className: "yg-trajectory-svg", width, height, "aria-hidden": "true", children: edges.map((e) => {
          const midX = (e.ax + e.bx) / 2;
          const d = `M ${e.ax} ${e.ay} C ${midX} ${e.ay}, ${midX} ${e.by}, ${e.bx} ${e.by}`;
          const highlighted = Boolean(
            selectedId && lineageSet?.has(e.from) && lineageSet.has(e.to)
          );
          const dimmed = Boolean(selectedId && !highlighted);
          return /* @__PURE__ */ jsx(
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
        nodes.map((node) => /* @__PURE__ */ jsx(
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
  return /* @__PURE__ */ jsxs("div", { className: `yg-command-bar-wrap ${className}`.trim(), children: [
    /* @__PURE__ */ jsxs("form", { className: "yg-command-bar", onSubmit: handleFormSubmit, "aria-label": inputLabel, children: [
      leading && /* @__PURE__ */ jsx("div", { className: "yg-command-bar-leading", children: leading }),
      /* @__PURE__ */ jsx(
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
      modes && modes.length > 0 && onModeChange && /* @__PURE__ */ jsx("div", { className: "yg-command-bar-modes", role: "toolbar", "aria-label": "Command mode", children: modes.map((m) => /* @__PURE__ */ jsx(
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
      /* @__PURE__ */ jsx(
        SDKButton,
        {
          type: "submit",
          className: "yg-command-bar-submit",
          disabled: disabled || !canSubmit,
          "aria-label": submitLabel,
          title: submitLabel,
          children: /* @__PURE__ */ jsx(Icon, { name: "next", size: 14 })
        }
      ),
      shortcutLabel && onShortcutClick && /* @__PURE__ */ jsx(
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
    receipt && /* @__PURE__ */ jsx("div", { className: "yg-command-bar-receipt", role: "status", children: receipt })
  ] });
}

export {
  AgentGlyph,
  AgentRelay,
  AgentMesh,
  TrajectoryGraph,
  CommandBar
};
