"use client";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Icon } from "../foundation/foundation.js";
import {
  AgentAvatar,
  type AgentColor,
  type AgentVariant,
  type GazeState,
} from "../identity/identity.js";

export type AgentSignalTone = "neutral" | "brand" | "success" | "warning" | "danger";

export interface AgentGlyphProps {
  agent?: "Kai" | "Sol" | AgentVariant;
  color?: AgentColor;
  state?: GazeState;
  size?: number;
  animated?: boolean;
  /** Renders a whisper-thin 1px monochrome orbital arc while working (defaults to state === "working"). */
  showOrbit?: boolean;
  /** Optional surgical status dot on the silhouette corner. */
  statusTone?: AgentSignalTone;
  /** Renders a minimal architectural monochrome beacon representing Board / human oversight. */
  isBoard?: boolean;
  label?: string;
  className?: string;
}

export function AgentGlyph({
  agent = "Kai",
  color,
  state = "ready",
  size = 40,
  animated = true,
  showOrbit,
  statusTone,
  isBoard = false,
  label = "",
  className = "",
}: AgentGlyphProps) {
  const orbitActive = !isBoard && (showOrbit ?? state === "working");
  const stageSize = size + (orbitActive ? 12 : 4);

  if (isBoard) {
    return (
      <span
        className={`yg-agent-glyph yg-agent-glyph-board ${className}`.trim()}
        style={{ inlineSize: size, blockSize: size }}
        role={label ? "img" : undefined}
        aria-label={label || undefined}
        aria-hidden={label ? undefined : true}
      >
        <svg viewBox="0 0 36 36" width={size} height={size} aria-hidden="true">
          <rect
            x="4"
            y="4"
            width="28"
            height="28"
            rx="8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeDasharray="3 2.5"
          />
          <circle cx="18" cy="18" r="4" fill="currentColor" />
        </svg>
      </span>
    );
  }

  return (
    <span
      className={`yg-agent-glyph ${className}`.trim()}
      data-state={state}
      data-orbit={orbitActive ? "true" : "false"}
      style={{ inlineSize: stageSize, blockSize: stageSize }}
    >
      {orbitActive && (
        <svg
          className="yg-agent-glyph-orbit"
          viewBox="0 0 64 64"
          width={stageSize}
          height={stageSize}
          aria-hidden="true"
        >
          <circle
            cx="32"
            cy="32"
            r="29"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.75"
            strokeOpacity="0.16"
          />
          <circle
            cx="32"
            cy="32"
            r="29"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeDasharray="36 146"
          />
        </svg>
      )}
      <span className="yg-agent-glyph-figure">
        <AgentAvatar
          agent={agent}
          color={color}
          state={state}
          size={size}
          animated={animated}
          label={label}
        />
      </span>
      {statusTone && (statusTone === "danger" || statusTone === "warning" || statusTone === "brand") && (
        <span
          className="yg-agent-glyph-dot"
          data-tone={statusTone}
          aria-hidden="true"
        />
      )}
    </span>
  );
}

export interface AgentRelayStep {
  id: string;
  name: string;
  caption?: string;
  agent?: "Kai" | "Sol" | AgentVariant;
  color?: AgentColor;
  state?: GazeState;
  isBoard?: boolean;
  tone?: AgentSignalTone;
  /** Telemetry caption rendered above the incoming filament from the previous step. */
  edgeLabel?: string;
  edgeActive?: boolean;
}

export interface AgentRelayProps {
  steps: readonly AgentRelayStep[];
  size?: "sm" | "md";
  label?: string;
  onSelectStep?: (step: AgentRelayStep) => void;
  className?: string;
}

export function AgentRelay({
  steps,
  size = "md",
  label = "Agent handoff chain",
  onSelectStep,
  className = "",
}: AgentRelayProps) {
  if (steps.length === 0) return null;
  const glyphSize = size === "sm" ? 28 : 34;

  return (
    <div
      className={`yg-agent-relay ${className}`.trim()}
      data-size={size}
      aria-label={label}
    >
      {steps.map((step, idx) => {
        const clickable = Boolean(onSelectStep && !step.isBoard);
        return (
          <div key={step.id} className="yg-relay-segment">
            {idx > 0 && (
              <div
                className="yg-relay-link"
                data-active={step.edgeActive ? "true" : "false"}
                aria-hidden="true"
              >
                {step.edgeLabel && (
                  <span className="yg-relay-edge-cap">{step.edgeLabel}</span>
                )}
                <svg className="yg-relay-svg" viewBox="0 0 104 18" preserveAspectRatio="none">
                  <path
                    d="M 2 9 C 30 9, 68 9, 96 9"
                    className="yg-relay-filament"
                    data-active={step.edgeActive ? "true" : "false"}
                  />
                  <path d="M 91 5.5 L 98 9 L 91 12.5" className="yg-relay-arrow" />
                  {step.edgeActive && (
                    <circle r="2.2" cy="9" cx="12" className="yg-relay-bead" />
                  )}
                </svg>
              </div>
            )}

            {clickable ? (
              <button
                type="button"
                className="yg-relay-node yg-relay-node-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectStep?.(step);
                }}
              >
                <AgentGlyph
                  agent={step.agent}
                  color={step.color}
                  state={step.state}
                  size={glyphSize}
                  showOrbit={step.state === "working"}
                />
                <span className="yg-relay-node-meta">
                  <span className="yg-relay-node-name">{step.name}</span>
                  {step.caption && <span className="yg-relay-node-cap">{step.caption}</span>}
                </span>
              </button>
            ) : (
              <div className="yg-relay-node" data-board={step.isBoard ? "true" : "false"}>
                <AgentGlyph
                  agent={step.agent}
                  color={step.color}
                  state={step.state}
                  isBoard={step.isBoard}
                  size={glyphSize}
                />
                <span className="yg-relay-node-meta">
                  <span className="yg-relay-node-name">{step.name}</span>
                  {step.caption && <span className="yg-relay-node-cap">{step.caption}</span>}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export type AgentMeshEdgeKind =
  | "authority"
  | "peer_review"
  | "delegation"
  | "blocker"
  | "escalation";

export interface AgentMeshNode {
  id: string;
  name: string;
  role?: string;
  agent?: "Kai" | "Sol" | AgentVariant;
  color?: AgentColor;
  state?: GazeState;
  tier: "board" | "executive" | "specialist";
  statusLabel?: string;
  statusTone?: AgentSignalTone;
  focusTitle?: string;
  runtimeLabel?: string;
  isBoard?: boolean;
}

export interface AgentMeshEdge {
  id: string;
  from: string;
  to: string;
  kind: AgentMeshEdgeKind;
  active?: boolean;
  label?: string;
  refId?: string;
}

export interface AgentMeshProps {
  nodes: readonly AgentMeshNode[];
  edges: readonly AgentMeshEdge[];
  variant?: "ensemble" | "canvas";
  label?: string;
  selectedId?: string | null;
  onSelectNode?: (nodeId: string | null) => void;
  onOpenNode?: (nodeId: string) => void;
  renderPeek?: (node: AgentMeshNode) => ReactNode;
  className?: string;
}

export function AgentMesh({
  nodes,
  edges,
  variant = "canvas",
  label = "Agent collaboration network",
  selectedId: controlledSelectedId,
  onSelectNode,
  onOpenNode,
  renderPeek,
  className = "",
}: AgentMeshProps) {
  const [internalSelected, setInternalSelected] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const selectedId = controlledSelectedId !== undefined ? controlledSelectedId : internalSelected;
  const focusId = hoveredId ?? selectedId;

  const setSelected = (next: string | null) => {
    if (controlledSelectedId === undefined) setInternalSelected(next);
    onSelectNode?.(next);
  };

  const connectedSet = useMemo(() => {
    const set = new Set<string>();
    if (!focusId) return set;
    set.add(focusId);
    for (const e of edges) {
      if (e.from === focusId) set.add(e.to);
      if (e.to === focusId) set.add(e.from);
    }
    return set;
  }, [edges, focusId]);

  // Mode A: Serene Horizontal Living Ensemble (for Desk Home)
  if (variant === "ensemble") {
    const people = nodes.filter((n) => !n.isBoard);
    const nCount = Math.max(1, people.length);
    const indexById = new Map(people.map((n, i) => [n.id, i]));
    const activeLinks = edges.filter(
      (e) =>
        e.kind !== "authority" &&
        e.to !== "board" &&
        indexById.has(e.from) &&
        indexById.has(e.to),
    );

    return (
      <div
        className={`yg-agent-ensemble ${className}`.trim()}
        aria-label={label}
      >
        {activeLinks.length > 0 && people.length > 1 && (
          <svg
            className="yg-ensemble-arcs"
            viewBox="0 0 1000 56"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {activeLinks.map((e, idx) => {
              const iA = indexById.get(e.from)!;
              const iB = indexById.get(e.to)!;
              const leftIdx = Math.min(iA, iB);
              const rightIdx = Math.max(iA, iB);
              const x1 = ((leftIdx + 0.5) / nCount) * 1000;
              const x2 = ((rightIdx + 0.5) / nCount) * 1000;
              const midX = (x1 + x2) / 2;
              const span = rightIdx - leftIdx;
              const lift = Math.max(6, 40 - span * 9 - (idx % 3) * 5);
              const d = `M ${x1} 52 Q ${midX} ${lift} ${x2} 52`;
              const ignited =
                focusId !== null
                  ? e.from === focusId || e.to === focusId
                  : Boolean(e.active);
              const dimmed = focusId !== null && !ignited;
              return (
                <g key={e.id}>
                  <path
                    d={d}
                    className="yg-mesh-edge"
                    data-kind={e.kind}
                    data-active={ignited ? "true" : "false"}
                    data-dimmed={dimmed ? "true" : "false"}
                  />
                </g>
              );
            })}
          </svg>
        )}

        <div
          className="yg-ensemble-row"
          style={{
            gridTemplateColumns: `repeat(${Math.min(people.length, 6)}, minmax(0, 1fr))`,
          }}
        >
          {people.map((node) => {
            const isFocused = focusId === node.id;
            const isDimmed = focusId !== null && !connectedSet.has(node.id);
            return (
              <button
                key={node.id}
                type="button"
                className="yg-ensemble-node"
                data-focused={isFocused ? "true" : "false"}
                data-dimmed={isDimmed ? "true" : "false"}
                aria-label={`${node.name}${node.role ? `, ${node.role}` : ""}${node.statusLabel ? `, ${node.statusLabel}` : ""}`}
                onClick={() => onOpenNode?.(node.id)}
                onMouseEnter={() => setHoveredId(node.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(node.id)}
                onBlur={() => setHoveredId(null)}
              >
                <AgentGlyph
                  agent={node.agent}
                  color={node.color}
                  state={node.state}
                  size={50}
                />
                <span className="yg-ensemble-name">{node.name}</span>
                {node.role && <span className="yg-ensemble-role">{node.role}</span>}
                {node.statusLabel && (
                  <span className="yg-ensemble-status" data-tone={node.statusTone ?? "neutral"}>
                    <span className="yg-ensemble-dot" data-tone={node.statusTone ?? "neutral"} aria-hidden="true" />
                    <span>{node.statusLabel}</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Mode B: Full-Bleed Architectural Spatial Constellation (for Flow Workspace)
  const layout = useMemo(() => {
    const width = 980;
    const boardNode = nodes.find((n) => n.tier === "board" || n.isBoard) ?? null;
    const execNodes = nodes.filter((n) => n.tier === "executive" && !n.isBoard);
    const specNodes = nodes.filter((n) => n.tier === "specialist" && !n.isBoard);

    const pos = new Map<string, { node: AgentMeshNode; x: number; y: number }>();

    if (boardNode) {
      pos.set(boardNode.id, { node: boardNode, x: width / 2, y: 74 });
    }

    const execY = boardNode ? 252 : 118;
    execNodes.forEach((n, idx) => {
      const x =
        execNodes.length === 1
          ? width / 2
          : 220 + (idx / Math.max(1, execNodes.length - 1)) * (width - 440);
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

    // Group parallel edges between identical node pairs so they bow cleanly apart
    const pairGroups = new Map<string, string[]>();
    for (const e of edges) {
      const key = e.from < e.to ? `${e.from}|${e.to}` : `${e.to}|${e.from}`;
      const list = pairGroups.get(key) ?? [];
      list.push(e.id);
      pairGroups.set(key, list);
    }

    const cubicMid = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      x3: number,
      y3: number,
    ) => ({
      x: 0.125 * x0 + 0.375 * x1 + 0.375 * x2 + 0.125 * x3,
      y: 0.125 * y0 + 0.375 * y1 + 0.375 * y2 + 0.125 * y3,
    });

    const resolvedEdges = edges
      .map((e) => {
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

        let d: string;
        let labelX: number;
        let labelY: number;

        const isSkipTier =
          (aTier === "specialist" && bTier === "board") ||
          (aTier === "board" && bTier === "specialist");

        if (isSkipTier) {
          // Route specialist <-> board around the open lateral flank so it NEVER crosses executive center
          const spec = aTier === "specialist" ? a : b;
          const board = aTier === "board" ? a : b;
          const flankDir = spec.x < width / 2 - 20 ? -1 : spec.x > width / 2 + 20 ? 1 : -1;
          const sx = spec.x + flankDir * 34;
          const sy = spec.y - 24;
          const tx = board.x + flankDir * 28;
          const ty = board.y - 16;
          const laneX =
            Math.abs(spec.x - width / 2) < 40
              ? width / 2 + flankDir * (205 + Math.abs(spread))
              : spec.x + flankDir * (145 + Math.abs(spread));
          const c1x = laneX;
          const c1y = sy - 54;
          const c2x = laneX;
          const c2y = ty + 48;
          d = `M ${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${tx} ${ty}`;
          const mid = cubicMid(sx, sy, c1x, c1y, c2x, c2y, tx, ty);
          labelX = mid.x;
          labelY = mid.y;
        } else if (sameRow) {
          // Route peer specialist <-> specialist smoothly below both text labels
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
          // Adjacent tier link (Board <-> Executive OR Executive <-> Specialist)
          const upper = a.y < b.y ? a : b;
          const lower = a.y < b.y ? b : a;
          const udx = lower.x - upper.x;
          const udy = lower.y - upper.y;
          const isLateral = Math.abs(udx) > 120;

          // Anchor cleanly outside upper's text/avatar and onto lower's avatar crown
          const sx = isLateral
            ? upper.x + Math.sign(udx) * 42
            : upper.x + spread * 0.22;
          const sy = isLateral ? upper.y - 16 : upper.y + 52;
          const tx = isLateral
            ? lower.x - Math.sign(udx) * 26
            : lower.x + spread * 0.22;
          const ty = lower.y - 60;

          // Perpendicular unit vector for clean parallel-edge separation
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
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return { width, height, positioned: [...pos.values()], resolvedEdges };
  }, [edges, nodes]);

  const selectedNode = selectedId ? nodes.find((n) => n.id === selectedId) ?? null : null;

  return (
    <div className={`yg-agent-mesh ${className}`.trim()} aria-label={label}>
      <div
        className="yg-mesh-canvas"
        onClick={() => setSelected(null)}
      >
        <span className="yg-mesh-crosshair" data-pos="tl" aria-hidden="true" />
        <span className="yg-mesh-crosshair" data-pos="tr" aria-hidden="true" />
        <span className="yg-mesh-crosshair" data-pos="bl" aria-hidden="true" />
        <span className="yg-mesh-crosshair" data-pos="br" aria-hidden="true" />

        <div
          className="yg-mesh-stage"
          style={{ inlineSize: layout.width, blockSize: layout.height }}
        >
          <svg
            className="yg-mesh-svg"
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            width={layout.width}
            height={layout.height}
            aria-hidden="true"
          >
            {layout.resolvedEdges.map((e) => {
              const incident = focusId !== null && (e.from === focusId || e.to === focusId);
              const ignited = focusId !== null ? incident : Boolean(e.active);
              const dimmed = focusId !== null && !incident;
              const showCaption = Boolean(e.label) && (ignited || e.kind === "peer_review" || e.kind === "blocker" || e.kind === "escalation");
              return (
                <g key={e.id}>
                  <path
                    d={e.d}
                    className="yg-mesh-edge"
                    data-kind={e.kind}
                    data-active={ignited ? "true" : "false"}
                    data-dimmed={dimmed ? "true" : "false"}
                  />
                  {showCaption && !dimmed && (
                    <g transform={`translate(${e.labelX}, ${e.labelY})`}>
                      <rect
                        className="yg-mesh-edge-pill"
                        x={-e.pillW / 2}
                        y={-10}
                        width={e.pillW}
                        height={20}
                        rx={6}
                      />
                      <text className="yg-mesh-edge-label" textAnchor="middle" dominantBaseline="central">
                        {e.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {layout.positioned.map(({ node, x, y }) => {
            const isSelected = selectedId === node.id;
            const isFocused = focusId === node.id;
            const isDimmed = focusId !== null && !connectedSet.has(node.id);
            const glyphSize = node.isBoard ? 36 : node.tier === "executive" ? 58 : 52;

            return (
              <button
                key={node.id}
                type="button"
                className="yg-mesh-node"
                data-tier={node.tier}
                data-selected={isSelected ? "true" : "false"}
                data-focused={isFocused ? "true" : "false"}
                data-dimmed={isDimmed ? "true" : "false"}
                style={{ insetInlineStart: x, insetBlockStart: y }}
                aria-label={`${node.name}${node.role ? `, ${node.role}` : ""}${node.statusLabel ? `, ${node.statusLabel}` : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (node.isBoard) {
                    setSelected(isSelected ? null : node.id);
                  } else if (isSelected && onOpenNode) {
                    onOpenNode(node.id);
                  } else {
                    setSelected(node.id);
                  }
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  if (!node.isBoard) onOpenNode?.(node.id);
                }}
                onMouseEnter={() => setHoveredId(node.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <AgentGlyph
                  agent={node.agent}
                  color={node.color}
                  state={node.state}
                  isBoard={node.isBoard}
                  size={glyphSize}
                />
                <span className="yg-mesh-node-copy">
                  <span className="yg-mesh-node-name">{node.name}</span>
                  {node.role && <span className="yg-mesh-node-role">{node.role}</span>}
                  {node.statusLabel && !node.isBoard && (
                    <span className="yg-mesh-node-status" data-tone={node.statusTone ?? "neutral"}>
                      <span className="yg-ensemble-dot" data-tone={node.statusTone ?? "neutral"} aria-hidden="true" />
                      <span>{node.statusLabel}</span>
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {selectedNode && renderPeek && (
        <div className="yg-mesh-peek" role="region" aria-label={`Selected: ${selectedNode.name}`}>
          {renderPeek(selectedNode)}
        </div>
      )}
    </div>
  );
}

export type TrajectoryEdgeKind = "child" | "blocks" | "follows_up" | "relates_to";

export interface TrajectoryNode {
  id: string;
  title: string;
  eyebrow?: string;
  statusLabel: string;
  statusTone: AgentSignalTone;
  ownerName?: string;
  ownerAgent?: "Kai" | "Sol" | AgentVariant;
  ownerColor?: AgentColor;
  ownerState?: GazeState;
  unblocksCount?: number;
  active?: boolean;
  col: number;
  row: number;
  x: number;
  y: number;
}

export interface TrajectoryEdge {
  id: string;
  from: string;
  to: string;
  kind: TrajectoryEdgeKind;
  ax: number;
  ay: number;
  bx: number;
  by: number;
}

export interface TrajectoryGraphProps {
  nodes: readonly TrajectoryNode[];
  edges: readonly TrajectoryEdge[];
  width: number;
  height: number;
  nodeWidth?: number;
  nodeHeight?: number;
  selectedId?: string | null;
  lineageSet?: ReadonlySet<string>;
  viewMode?: "graph" | "spine";
  onSelectNode?: (nodeId: string | null) => void;
  onOpenNode?: (nodeId: string) => void;
  label?: string;
  className?: string;
}

export function TrajectoryGraph({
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
  className = "",
}: TrajectoryGraphProps) {
  if (viewMode === "spine") {
    const byCol = new Map<number, TrajectoryNode[]>();
    for (const n of nodes) {
      const list = byCol.get(n.col) ?? [];
      list.push(n);
      byCol.set(n.col, list);
    }
    const cols = [...byCol.keys()].sort((a, b) => a - b);
    return (
      <div className={`yg-trajectory-spine ${className}`.trim()} aria-label={label}>
        {cols.map((colIdx) => (
          <div key={colIdx} className="yg-spine-stage">
            <div className="yg-spine-stage-cap">STAGE {String(colIdx + 1).padStart(2, "0")}</div>
            <div className="yg-spine-list">
              {(byCol.get(colIdx) ?? []).map((node) => {
                const isSelected = selectedId === node.id;
                const dimmed = Boolean(selectedId && lineageSet && !lineageSet.has(node.id));
                return (
                  <div
                    key={node.id}
                    role="button"
                    tabIndex={0}
                    className="yg-trajectory-node yg-trajectory-node-spine sd-flow-node"
                    data-selected={isSelected ? "true" : "false"}
                    data-dimmed={dimmed ? "true" : "false"}
                    onClick={() => onSelectNode?.(isSelected ? null : node.id)}
                    onDoubleClick={() => onOpenNode?.(node.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") onOpenNode?.(node.id);
                    }}
                  >
                    {node.ownerAgent && (
                      <AgentGlyph
                        agent={node.ownerAgent}
                        color={node.ownerColor}
                        state={node.ownerState}
                        size={34}
                      />
                    )}
                    <div className="yg-trajectory-node-body">
                      {node.eyebrow && <span className="yg-trajectory-eyebrow">{node.eyebrow}</span>}
                      <span className="yg-trajectory-title">{node.title}</span>
                      <div className="yg-trajectory-foot">
                        <span className="yg-ensemble-status" data-tone={node.statusTone}>
                          <span className="yg-ensemble-dot" data-tone={node.statusTone} aria-hidden="true" />
                          <span>{node.statusLabel}</span>
                        </span>
                        {node.ownerName && <span className="yg-trajectory-owner">{node.ownerName}</span>}
                        {(node.unblocksCount ?? 0) > 0 && (
                          <span className="yg-trajectory-unblocks">UNBLOCKS {node.unblocksCount}</span>
                        )}
                      </div>
                    </div>
                    {onOpenNode && (
                      <button
                        type="button"
                        className="yg-trajectory-open"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenNode(node.id);
                        }}
                      >
                        Open →
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`yg-trajectory-shell ${className}`.trim()} aria-label={label}>
      <div className="yg-trajectory-stage" style={{ inlineSize: width, blockSize: height }}>
        <svg className="yg-trajectory-svg" width={width} height={height} aria-hidden="true">
          {edges.map((e) => {
            const midX = (e.ax + e.bx) / 2;
            const d = `M ${e.ax} ${e.ay} C ${midX} ${e.ay}, ${midX} ${e.by}, ${e.bx} ${e.by}`;
            const highlighted = Boolean(
              selectedId && lineageSet && lineageSet.has(e.from) && lineageSet.has(e.to),
            );
            const dimmed = Boolean(selectedId && !highlighted);
            return (
              <path
                key={e.id}
                d={d}
                className="yg-trajectory-edge sd-flow-edge"
                data-kind={e.kind}
                data-highlighted={highlighted ? "true" : "false"}
                data-dimmed={dimmed ? "true" : "false"}
              />
            );
          })}
        </svg>

        {nodes.map((node) => {
          const isSelected = selectedId === node.id;
          const dimmed = Boolean(selectedId && lineageSet && !lineageSet.has(node.id));
          return (
            <div
              key={node.id}
              role="button"
              tabIndex={0}
              className="yg-trajectory-node sd-flow-node"
              data-selected={isSelected ? "true" : "false"}
              data-dimmed={dimmed ? "true" : "false"}
              data-active={node.active ? "true" : "false"}
              style={{
                insetInlineStart: node.x,
                insetBlockStart: node.y,
                inlineSize: nodeWidth,
                minBlockSize: nodeHeight,
              }}
              onClick={() => onSelectNode?.(isSelected ? null : node.id)}
              onDoubleClick={() => onOpenNode?.(node.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter") onOpenNode?.(node.id);
              }}
            >
              {node.ownerAgent && (
                <div className="yg-trajectory-glyph-col">
                  <AgentGlyph
                    agent={node.ownerAgent}
                    color={node.ownerColor}
                    state={node.ownerState}
                    size={36}
                  />
                </div>
              )}

              <div className="yg-trajectory-node-body">
                <div className="yg-trajectory-top-row">
                  {node.eyebrow && <span className="yg-trajectory-eyebrow">{node.eyebrow}</span>}
                  {onOpenNode && (
                    <button
                      type="button"
                      className="yg-trajectory-open"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenNode(node.id);
                      }}
                    >
                      Open →
                    </button>
                  )}
                </div>

                <span className="yg-trajectory-title">{node.title}</span>

                <div className="yg-trajectory-foot">
                  <span className="yg-ensemble-status" data-tone={node.statusTone}>
                    <span className="yg-ensemble-dot" data-tone={node.statusTone} aria-hidden="true" />
                    <span>{node.statusLabel}</span>
                  </span>
                  {(node.unblocksCount ?? 0) > 0 && (
                    <span className="yg-trajectory-unblocks">UNBLOCKS {node.unblocksCount}</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface CommandBarMode {
  id: string;
  label: string;
  danger?: boolean;
}

export interface CommandBarProps {
  leading?: ReactNode;
  value: string;
  onChange: (next: string) => void;
  onSubmit: () => void;
  placeholder: string;
  inputLabel: string;
  disabled?: boolean;
  canSubmit?: boolean;
  submitLabel?: string;
  modes?: readonly CommandBarMode[];
  activeMode?: string;
  onModeChange?: (modeId: string) => void;
  shortcutLabel?: string;
  onShortcutClick?: () => void;
  receipt?: string | null;
  className?: string;
}

export function CommandBar({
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
  className = "",
}: CommandBarProps) {
  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!disabled && canSubmit) onSubmit();
  };

  return (
    <div className={`yg-command-bar-wrap ${className}`.trim()}>
      <form className="yg-command-bar" onSubmit={handleFormSubmit} aria-label={inputLabel}>
        {leading && <div className="yg-command-bar-leading">{leading}</div>}

        <input
          type="text"
          className="yg-command-bar-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={inputLabel}
          disabled={disabled}
        />

        {modes && modes.length > 0 && onModeChange && (
          <div className="yg-command-bar-modes" role="group" aria-label="Command mode">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                className="yg-command-bar-mode"
                data-active={activeMode === m.id ? "true" : "false"}
                data-danger={m.danger ? "true" : "false"}
                onClick={() => onModeChange(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        )}

        <button
          type="submit"
          className="yg-command-bar-submit"
          disabled={disabled || !canSubmit}
          aria-label={submitLabel}
          title={submitLabel}
        >
          <Icon name="next" />
        </button>

        {shortcutLabel && onShortcutClick && (
          <button
            type="button"
            className="yg-command-bar-shortcut"
            onClick={onShortcutClick}
            aria-label={`Open command palette (${shortcutLabel})`}
            title={`Command Palette (${shortcutLabel})`}
          >
            {shortcutLabel}
          </button>
        )}
      </form>

      {receipt && (
        <div className="yg-command-bar-receipt" role="status">
          {receipt}
        </div>
      )}
    </div>
  );
}
