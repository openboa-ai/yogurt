"use client";
import {
  AgentAvatar
} from "./chunk-A6U6MHTF.js";
import {
  Icon
} from "./chunk-JVQ4C7XV.js";

// packages/web/src/patterns/agent-orchestration.tsx
import { useMemo, useState } from "react";
import { Button as SDKButton } from "@ui-sdk/react/button";
import { Input as SDKInput } from "@ui-sdk/react/input";
import { Toggle as SDKToggle } from "@ui-sdk/react/toggle";
import { jsx, jsxs } from "react/jsx-runtime";
function AgentGlyph({
  agent = "Kai",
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
    return /* @__PURE__ */ jsx(
      "span",
      {
        className: `yg-agent-glyph yg-agent-glyph-board ${className}`.trim(),
        style: { inlineSize: size, blockSize: size },
        role: label ? "img" : void 0,
        "aria-label": label || void 0,
        "aria-hidden": label ? void 0 : true,
        children: /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 36 36", width: size, height: size, "aria-hidden": "true", children: [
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
        ] })
      }
    );
  }
  return /* @__PURE__ */ jsxs(
    "span",
    {
      className: `yg-agent-glyph ${className}`.trim(),
      "data-state": state,
      "data-orbit": orbitActive ? "true" : "false",
      style: { inlineSize: stageSize, blockSize: stageSize },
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
        statusTone && (statusTone === "danger" || statusTone === "warning" || statusTone === "brand") && /* @__PURE__ */ jsx(
          "span",
          {
            className: "yg-agent-glyph-dot",
            "data-tone": statusTone,
            "aria-hidden": "true"
          }
        )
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
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: `yg-agent-relay ${className}`.trim(),
      "data-size": size,
      "aria-label": label,
      children: steps.map((step, idx) => {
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
                /* @__PURE__ */ jsxs("svg", { className: "yg-relay-svg", viewBox: "0 0 104 18", preserveAspectRatio: "none", children: [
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
                ] })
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
      })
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
    const people = nodes.filter((n) => !n.isBoard);
    const nCount = Math.max(1, people.length);
    const indexById = new Map(people.map((n, i) => [n.id, i]));
    const activeLinks = edges.filter(
      (e) => e.kind !== "authority" && e.to !== "board" && indexById.has(e.from) && indexById.has(e.to)
    );
    return /* @__PURE__ */ jsxs(
      "div",
      {
        className: `yg-agent-ensemble ${className}`.trim(),
        "aria-label": label,
        children: [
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
              style: {
                gridTemplateColumns: `repeat(${Math.min(people.length, 6)}, minmax(0, 1fr))`
              },
              children: people.map((node) => {
                const isFocused = focusId === node.id;
                const isDimmed = focusId !== null && !connectedSet.has(node.id);
                return /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    className: "yg-ensemble-node",
                    "data-focused": isFocused ? "true" : "false",
                    "data-dimmed": isDimmed ? "true" : "false",
                    "aria-label": `${node.name}${node.role ? `, ${node.role}` : ""}${node.statusLabel ? `, ${node.statusLabel}` : ""}`,
                    onClick: () => onOpenNode?.(node.id),
                    onMouseEnter: () => setHoveredId(node.id),
                    onMouseLeave: () => setHoveredId(null),
                    onFocus: () => setHoveredId(node.id),
                    onBlur: () => setHoveredId(null),
                    children: [
                      /* @__PURE__ */ jsx(
                        AgentGlyph,
                        {
                          agent: node.agent,
                          color: node.color,
                          state: node.state,
                          size: 50
                        }
                      ),
                      /* @__PURE__ */ jsx("span", { className: "yg-ensemble-name", children: node.name }),
                      node.role && /* @__PURE__ */ jsx("span", { className: "yg-ensemble-role", children: node.role }),
                      node.statusLabel && /* @__PURE__ */ jsxs("span", { className: "yg-ensemble-status", "data-tone": node.statusTone ?? "neutral", children: [
                        /* @__PURE__ */ jsx("span", { className: "yg-ensemble-dot", "data-tone": node.statusTone ?? "neutral", "aria-hidden": "true" }),
                        /* @__PURE__ */ jsx("span", { children: node.statusLabel })
                      ] })
                    ]
                  },
                  node.id
                );
              })
            }
          )
        ]
      }
    );
  }
  const isCompact = density === "compact";
  const layout = useMemo(() => {
    const width = isCompact ? 620 : 940;
    const height = isCompact ? 344 : 436;
    const midY = Math.round(height / 2) + 4;
    const boardNode = nodes.find((n) => n.tier === "board" || n.isBoard) ?? null;
    const execNodes = nodes.filter((n) => n.tier === "executive" && !n.isBoard);
    const specNodes = nodes.filter((n) => n.tier === "specialist" && !n.isBoard);
    const pos = /* @__PURE__ */ new Map();
    if (boardNode) {
      pos.set(boardNode.id, {
        node: boardNode,
        x: isCompact ? 68 : 98,
        y: midY,
        r: isCompact ? 28 : 32
      });
    }
    const execX = boardNode ? isCompact ? 236 : 338 : isCompact ? 136 : 200;
    execNodes.forEach((n, idx) => {
      const y = execNodes.length === 1 ? midY : midY + (idx - (execNodes.length - 1) / 2) * (isCompact ? 120 : 144);
      pos.set(n.id, { node: n, x: execX, y, r: isCompact ? 38 : 44 });
    });
    const specCount = specNodes.length;
    specNodes.forEach((n, idx) => {
      let x;
      let y;
      if (specCount === 1) {
        x = isCompact ? 474 : 696;
        y = midY;
      } else if (specCount === 2) {
        x = isCompact ? 474 : 696;
        y = idx === 0 ? isCompact ? 96 : 124 : isCompact ? 248 : 316;
      } else if (specCount === 3) {
        if (idx === 0) {
          x = isCompact ? 446 : 648;
          y = isCompact ? 76 : 96;
        } else if (idx === 1) {
          x = isCompact ? 548 : 806;
          y = midY;
        } else {
          x = isCompact ? 446 : 648;
          y = isCompact ? 268 : 342;
        }
      } else {
        const t = idx / Math.max(1, specCount - 1);
        const angle = -0.92 + t * 1.84;
        const rx = isCompact ? 168 : 264;
        const ry = isCompact ? 116 : 154;
        const cx = isCompact ? 390 : 566;
        x = cx + Math.cos(angle) * rx;
        y = midY + Math.sin(angle) * ry;
      }
      pos.set(n.id, { node: n, x: Math.round(x), y: Math.round(y), r: isCompact ? 34 : 38 });
    });
    const kindRank = {
      blocker: 5,
      escalation: 4,
      peer_review: 3,
      delegation: 2,
      authority: 1
    };
    const mergedByPair = /* @__PURE__ */ new Map();
    for (const e of edges) {
      if (e.from === e.to) continue;
      if (!pos.has(e.from) || !pos.has(e.to)) continue;
      const key = e.from < e.to ? `${e.from}|${e.to}` : `${e.to}|${e.from}`;
      const prev = mergedByPair.get(key);
      if (!prev) {
        mergedByPair.set(key, { ...e });
      } else {
        const pickNew = kindRank[e.kind] > kindRank[prev.kind] || kindRank[e.kind] === kindRank[prev.kind] && Boolean(e.active) && !prev.active;
        mergedByPair.set(key, {
          ...pickNew ? e : prev,
          active: Boolean(prev.active || e.active)
        });
      }
    }
    const resolvedEdges = [...mergedByPair.values()].map((e) => {
      const a = pos.get(e.from);
      const b = pos.get(e.to);
      const aTier = a.node.isBoard ? "board" : a.node.tier;
      const bTier = b.node.isBoard ? "board" : b.node.tier;
      const isSkipTier = aTier === "specialist" && bTier === "board" || aTier === "board" && bTier === "specialist";
      let d;
      if (isSkipTier) {
        const spec = aTier === "specialist" ? a : b;
        const board = aTier === "board" ? a : b;
        const goTop = spec.y <= midY;
        const archY = goTop ? isCompact ? 20 : 28 : height - (isCompact ? 20 : 28);
        const sx = board.x + (goTop ? 12 : 12);
        const sy = board.y + (goTop ? -board.r - 4 : board.r + 4);
        const tx = spec.x - 16;
        const ty = spec.y + (goTop ? -spec.r - 4 : spec.r + 4);
        d = `M ${sx} ${sy} C ${sx + 90} ${archY}, ${tx - 90} ${archY}, ${tx} ${ty}`;
      } else {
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
          d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + dir * pull).toFixed(1)} ${sy.toFixed(1)}, ${(tx - dir * pull).toFixed(1)} ${ty.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
        } else {
          const bow = isCompact ? 34 : 44;
          d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + bow).toFixed(1)} ${(sy + (ty - sy) * 0.3).toFixed(1)}, ${(tx + bow).toFixed(1)} ${(ty - (ty - sy) * 0.3).toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
        }
      }
      return { ...e, d };
    });
    const focalX = execNodes.length > 0 ? execX : Math.round(width / 2);
    return { width, height, midY, focalX, positioned: [...pos.values()], resolvedEdges };
  }, [edges, isCompact, nodes]);
  const selectedNode = selectedId ? nodes.find((n) => n.id === selectedId) ?? null : null;
  return /* @__PURE__ */ jsxs("div", { className: `yg-agent-mesh ${className}`.trim(), "data-density": density, "aria-label": label, children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        className: "yg-mesh-canvas",
        onClick: () => setSelected(null),
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            className: "yg-mesh-stage",
            style: { inlineSize: layout.width, blockSize: layout.height },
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
                            style: { animationDelay: `${-(idx * 0.7).toFixed(1)}s` }
                          }
                        )
                      ] }, e.id);
                    })
                  ]
                }
              ),
              layout.positioned.map(({ node, x, y }) => {
                const isSelected = selectedId === node.id;
                const isFocused = focusId === node.id;
                const isDimmed = focusId !== null && !connectedSet.has(node.id);
                const glyphSize = node.isBoard ? isCompact ? 28 : 32 : node.tier === "executive" ? isCompact ? 50 : 56 : isCompact ? 42 : 48;
                const whisperText = !node.isBoard && node.focusTitle && node.focusTitle.trim().length > 0 ? node.focusTitle.length > 26 ? `${node.focusTitle.slice(0, 25)}\u2026` : node.focusTitle : null;
                return /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    className: "yg-mesh-node",
                    "data-tier": node.tier,
                    "data-selected": isSelected ? "true" : "false",
                    "data-focused": isFocused ? "true" : "false",
                    "data-dimmed": isDimmed ? "true" : "false",
                    style: { insetInlineStart: x, insetBlockStart: y },
                    "aria-label": `${node.name}${node.role ? `, ${node.role}` : ""}${node.statusLabel ? `, ${node.statusLabel}` : ""}`,
                    onClick: (e) => {
                      e.stopPropagation();
                      if (node.isBoard) {
                        setSelected(isSelected ? null : node.id);
                      } else {
                        setSelected(node.id);
                      }
                    },
                    onDoubleClick: (e) => {
                      e.stopPropagation();
                      if (!node.isBoard) onOpenNode?.(node.id);
                    },
                    onMouseEnter: () => setHoveredId(node.id),
                    onMouseLeave: () => setHoveredId(null),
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
                  },
                  node.id
                );
              })
            ]
          }
        )
      }
    ),
    selectedNode && renderPeek && /* @__PURE__ */ jsx("div", { className: "yg-mesh-peek", role: "region", "aria-label": `Selected: ${selectedNode.name}`, children: renderPeek(selectedNode) })
  ] });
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
  if (viewMode === "spine") {
    const byCol = /* @__PURE__ */ new Map();
    for (const n of nodes) {
      const list = byCol.get(n.col) ?? [];
      list.push(n);
      byCol.set(n.col, list);
    }
    const cols = [...byCol.keys()].sort((a, b) => a - b);
    return /* @__PURE__ */ jsx("div", { className: `yg-trajectory-spine ${className}`.trim(), "aria-label": label, children: cols.map((colIdx) => /* @__PURE__ */ jsxs("div", { className: "yg-spine-stage", children: [
      /* @__PURE__ */ jsxs("div", { className: "yg-spine-stage-cap", children: [
        "STAGE ",
        String(colIdx + 1).padStart(2, "0")
      ] }),
      /* @__PURE__ */ jsx("div", { className: "yg-spine-list", children: (byCol.get(colIdx) ?? []).map((node) => {
        const isSelected = selectedId === node.id;
        const dimmed = Boolean(selectedId && lineageSet && !lineageSet.has(node.id));
        return /* @__PURE__ */ jsxs(
          "div",
          {
            role: "button",
            tabIndex: 0,
            className: "yg-trajectory-node yg-trajectory-node-spine",
            "data-selected": isSelected ? "true" : "false",
            "data-dimmed": dimmed ? "true" : "false",
            onClick: () => onSelectNode?.(isSelected ? null : node.id),
            onDoubleClick: () => onOpenNode?.(node.id),
            onKeyDown: (e) => {
              if (e.target !== e.currentTarget) return;
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                if (onSelectNode) {
                  onSelectNode(isSelected ? null : node.id);
                } else {
                  onOpenNode?.(node.id);
                }
              }
            },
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
          },
          node.id
        );
      }) })
    ] }, colIdx)) });
  }
  return /* @__PURE__ */ jsx("div", { className: `yg-trajectory-shell ${className}`.trim(), "aria-label": label, children: /* @__PURE__ */ jsxs("div", { className: "yg-trajectory-stage", style: { inlineSize: width, blockSize: height }, children: [
    /* @__PURE__ */ jsx("svg", { className: "yg-trajectory-svg", width, height, "aria-hidden": "true", children: edges.map((e) => {
      const midX = (e.ax + e.bx) / 2;
      const d = `M ${e.ax} ${e.ay} C ${midX} ${e.ay}, ${midX} ${e.by}, ${e.bx} ${e.by}`;
      const highlighted = Boolean(
        selectedId && lineageSet && lineageSet.has(e.from) && lineageSet.has(e.to)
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
    nodes.map((node) => {
      const isSelected = selectedId === node.id;
      const dimmed = Boolean(selectedId && lineageSet && !lineageSet.has(node.id));
      return /* @__PURE__ */ jsxs(
        "div",
        {
          role: "button",
          tabIndex: 0,
          className: "yg-trajectory-node",
          "data-selected": isSelected ? "true" : "false",
          "data-dimmed": dimmed ? "true" : "false",
          "data-active": node.active ? "true" : "false",
          style: {
            insetInlineStart: node.x,
            insetBlockStart: node.y,
            inlineSize: nodeWidth,
            minBlockSize: nodeHeight
          },
          onClick: () => onSelectNode?.(isSelected ? null : node.id),
          onDoubleClick: () => onOpenNode?.(node.id),
          onKeyDown: (e) => {
            if (e.target !== e.currentTarget) return;
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              if (onSelectNode) {
                onSelectNode(isSelected ? null : node.id);
              } else {
                onOpenNode?.(node.id);
              }
            }
          },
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
        },
        node.id
      );
    })
  ] }) });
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
      modes && modes.length > 0 && onModeChange && /* @__PURE__ */ jsx("div", { className: "yg-command-bar-modes", role: "group", "aria-label": "Command mode", children: modes.map((m) => /* @__PURE__ */ jsx(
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
