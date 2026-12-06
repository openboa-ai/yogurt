"use client";
import {
  AgentAvatar
} from "./chunk-IKFKYWZT.js";
import {
  Icon
} from "./chunk-XELXU7JZ.js";

// packages/web/src/patterns/agent-orchestration.tsx
import { useMemo, useState } from "react";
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
  const layout = useMemo(() => {
    const width = 980;
    const boardNode = nodes.find((n) => n.tier === "board" || n.isBoard) ?? null;
    const execNodes = nodes.filter((n) => n.tier === "executive" && !n.isBoard);
    const specNodes = nodes.filter((n) => n.tier === "specialist" && !n.isBoard);
    const pos = /* @__PURE__ */ new Map();
    if (boardNode) {
      pos.set(boardNode.id, { node: boardNode, x: width / 2, y: 74 });
    }
    const execY = boardNode ? 252 : 118;
    execNodes.forEach((n, idx) => {
      const x = execNodes.length === 1 ? width / 2 : 220 + idx / Math.max(1, execNodes.length - 1) * (width - 440);
      pos.set(n.id, { node: n, x, y: execY });
    });
    const specBaseY = execNodes.length > 0 ? execY + 196 : 240;
    const spanW = Math.min(width - 200, Math.max(460, specNodes.length * 235));
    const startX = (width - spanW) / 2;
    specNodes.forEach((n, idx) => {
      const t = specNodes.length === 1 ? 0.5 : idx / (specNodes.length - 1);
      const x = startX + t * spanW;
      const arch = specNodes.length >= 3 ? Math.sin(t * Math.PI) * 24 : 0;
      pos.set(n.id, { node: n, x, y: specBaseY + arch });
    });
    const height = specNodes.length > 0 ? specBaseY + 148 : execY + 140;
    const pairGroups = /* @__PURE__ */ new Map();
    for (const e of edges) {
      const key = e.from < e.to ? `${e.from}|${e.to}` : `${e.to}|${e.from}`;
      const list = pairGroups.get(key) ?? [];
      list.push(e.id);
      pairGroups.set(key, list);
    }
    const cubicMid = (x0, y0, x1, y1, x2, y2, x3, y3) => ({
      x: 0.125 * x0 + 0.375 * x1 + 0.375 * x2 + 0.125 * x3,
      y: 0.125 * y0 + 0.375 * y1 + 0.375 * y2 + 0.125 * y3
    });
    const resolvedEdges = edges.map((e) => {
      const a = pos.get(e.from);
      const b = pos.get(e.to);
      if (!a || !b) return null;
      const key = e.from < e.to ? `${e.from}|${e.to}` : `${e.to}|${e.from}`;
      const group = pairGroups.get(key) ?? [e.id];
      const rank = group.indexOf(e.id);
      const spread = (rank - (group.length - 1) / 2) * 58;
      const aTier = a.node.isBoard ? "board" : a.node.tier;
      const bTier = b.node.isBoard ? "board" : b.node.tier;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const sameRow = Math.abs(dy) < 55;
      let d;
      let labelX;
      let labelY;
      const isSkipTier = aTier === "specialist" && bTier === "board" || aTier === "board" && bTier === "specialist";
      if (isSkipTier) {
        const spec = aTier === "specialist" ? a : b;
        const board = aTier === "board" ? a : b;
        const flankDir = spec.x < width / 2 - 20 ? -1 : spec.x > width / 2 + 20 ? 1 : -1;
        const sx = spec.x + flankDir * 34;
        const sy = spec.y - 24;
        const tx = board.x + flankDir * 28;
        const ty = board.y - 16;
        const laneX = Math.abs(spec.x - width / 2) < 40 ? width / 2 + flankDir * (205 + Math.abs(spread)) : spec.x + flankDir * (145 + Math.abs(spread));
        const c1x = laneX;
        const c1y = sy - 54;
        const c2x = laneX;
        const c2y = ty + 48;
        d = `M ${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${tx} ${ty}`;
        const mid = cubicMid(sx, sy, c1x, c1y, c2x, c2y, tx, ty);
        labelX = mid.x;
        labelY = mid.y;
      } else if (sameRow) {
        const dir = dx >= 0 ? 1 : -1;
        const sx = a.x + dir * 24;
        const sy = a.y + 56;
        const tx = b.x - dir * 24;
        const ty = b.y + 56;
        const drop = 44 + Math.abs(spread) * 0.65;
        const c1x = sx + dx * 0.28;
        const c1y = sy + drop;
        const c2x = tx - dx * 0.28;
        const c2y = ty + drop;
        d = `M ${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${tx} ${ty}`;
        const mid = cubicMid(sx, sy, c1x, c1y, c2x, c2y, tx, ty);
        labelX = mid.x;
        labelY = mid.y;
      } else {
        const upper = a.y < b.y ? a : b;
        const lower = a.y < b.y ? b : a;
        const udx = lower.x - upper.x;
        const udy = lower.y - upper.y;
        const isLateral = Math.abs(udx) > 120;
        const sx = isLateral ? upper.x + Math.sign(udx) * 42 : upper.x + spread * 0.22;
        const sy = isLateral ? upper.y - 16 : upper.y + 52;
        const tx = isLateral ? lower.x - Math.sign(udx) * 26 : lower.x + spread * 0.22;
        const ty = lower.y - 60;
        const len = Math.hypot(tx - sx, ty - sy) || 1;
        const nx = -(ty - sy) / len;
        const ny = (tx - sx) / len;
        const curveBias = spread;
        const c1x = sx + (tx - sx) * 0.32 + nx * curveBias;
        const c1y = sy + udy * 0.34 + ny * curveBias;
        const c2x = tx - (tx - sx) * 0.32 + nx * curveBias;
        const c2y = ty - udy * 0.34 + ny * curveBias;
        d = `M ${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${tx} ${ty}`;
        const mid = cubicMid(sx, sy, c1x, c1y, c2x, c2y, tx, ty);
        labelX = mid.x;
        labelY = mid.y;
      }
      const pillW = Math.max(54, (e.label?.length ?? 0) * 6.4 + 14);
      return { ...e, d, labelX, labelY, pillW };
    }).filter((x) => x !== null);
    return { width, height, positioned: [...pos.values()], resolvedEdges };
  }, [edges, nodes]);
  const selectedNode = selectedId ? nodes.find((n) => n.id === selectedId) ?? null : null;
  return /* @__PURE__ */ jsxs("div", { className: `yg-agent-mesh ${className}`.trim(), "aria-label": label, children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        className: "yg-mesh-canvas",
        onClick: () => setSelected(null),
        children: [
          /* @__PURE__ */ jsx("span", { className: "yg-mesh-crosshair", "data-pos": "tl", "aria-hidden": "true" }),
          /* @__PURE__ */ jsx("span", { className: "yg-mesh-crosshair", "data-pos": "tr", "aria-hidden": "true" }),
          /* @__PURE__ */ jsx("span", { className: "yg-mesh-crosshair", "data-pos": "bl", "aria-hidden": "true" }),
          /* @__PURE__ */ jsx("span", { className: "yg-mesh-crosshair", "data-pos": "br", "aria-hidden": "true" }),
          /* @__PURE__ */ jsxs(
            "div",
            {
              className: "yg-mesh-stage",
              style: { inlineSize: layout.width, blockSize: layout.height },
              children: [
                /* @__PURE__ */ jsx(
                  "svg",
                  {
                    className: "yg-mesh-svg",
                    viewBox: `0 0 ${layout.width} ${layout.height}`,
                    width: layout.width,
                    height: layout.height,
                    "aria-hidden": "true",
                    children: layout.resolvedEdges.map((e) => {
                      const incident = focusId !== null && (e.from === focusId || e.to === focusId);
                      const ignited = focusId !== null ? incident : Boolean(e.active);
                      const dimmed = focusId !== null && !incident;
                      const showCaption = Boolean(e.label) && (ignited || e.kind === "peer_review" || e.kind === "blocker" || e.kind === "escalation");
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
                        showCaption && !dimmed && /* @__PURE__ */ jsxs("g", { transform: `translate(${e.labelX}, ${e.labelY})`, children: [
                          /* @__PURE__ */ jsx(
                            "rect",
                            {
                              className: "yg-mesh-edge-pill",
                              x: -e.pillW / 2,
                              y: -10,
                              width: e.pillW,
                              height: 20,
                              rx: 6
                            }
                          ),
                          /* @__PURE__ */ jsx("text", { className: "yg-mesh-edge-label", textAnchor: "middle", dominantBaseline: "central", children: e.label })
                        ] })
                      ] }, e.id);
                    })
                  }
                ),
                layout.positioned.map(({ node, x, y }) => {
                  const isSelected = selectedId === node.id;
                  const isFocused = focusId === node.id;
                  const isDimmed = focusId !== null && !connectedSet.has(node.id);
                  const glyphSize = node.isBoard ? 36 : node.tier === "executive" ? 58 : 52;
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
                        } else if (isSelected && onOpenNode) {
                          onOpenNode(node.id);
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
                        /* @__PURE__ */ jsx(
                          AgentGlyph,
                          {
                            agent: node.agent,
                            color: node.color,
                            state: node.state,
                            isBoard: node.isBoard,
                            size: glyphSize
                          }
                        ),
                        /* @__PURE__ */ jsxs("span", { className: "yg-mesh-node-copy", children: [
                          /* @__PURE__ */ jsx("span", { className: "yg-mesh-node-name", children: node.name }),
                          node.role && /* @__PURE__ */ jsx("span", { className: "yg-mesh-node-role", children: node.role }),
                          node.statusLabel && !node.isBoard && /* @__PURE__ */ jsxs("span", { className: "yg-mesh-node-status", "data-tone": node.statusTone ?? "neutral", children: [
                            /* @__PURE__ */ jsx("span", { className: "yg-ensemble-dot", "data-tone": node.statusTone ?? "neutral", "aria-hidden": "true" }),
                            /* @__PURE__ */ jsx("span", { children: node.statusLabel })
                          ] })
                        ] })
                      ]
                    },
                    node.id
                  );
                })
              ]
            }
          )
        ]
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
            className: "yg-trajectory-node yg-trajectory-node-spine sd-flow-node",
            "data-selected": isSelected ? "true" : "false",
            "data-dimmed": dimmed ? "true" : "false",
            onClick: () => onSelectNode?.(isSelected ? null : node.id),
            onDoubleClick: () => onOpenNode?.(node.id),
            onKeyDown: (e) => {
              if (e.key === "Enter") onOpenNode?.(node.id);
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
          className: "yg-trajectory-edge sd-flow-edge",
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
          className: "yg-trajectory-node sd-flow-node",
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
            if (e.key === "Enter") onOpenNode?.(node.id);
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
        "input",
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
        "button",
        {
          type: "button",
          className: "yg-command-bar-mode",
          "data-active": activeMode === m.id ? "true" : "false",
          "data-danger": m.danger ? "true" : "false",
          onClick: () => onModeChange(m.id),
          children: m.label
        },
        m.id
      )) }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "submit",
          className: "yg-command-bar-submit",
          disabled: disabled || !canSubmit,
          "aria-label": submitLabel,
          title: submitLabel,
          children: /* @__PURE__ */ jsx(Icon, { name: "next" })
        }
      ),
      shortcutLabel && onShortcutClick && /* @__PURE__ */ jsx(
        "button",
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
