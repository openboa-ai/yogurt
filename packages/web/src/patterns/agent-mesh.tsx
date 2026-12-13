"use client";
import { Button as SDKButton } from "@ui-sdk/react/button";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { CausalShutter } from "../controls/causal-shutter.js";
import { cssVars } from "../foundation/foundation.js";
import { SWEEP_DURATION_MS } from "../foundation/motion-cells.js";
import { agentPresenceLabels } from "../identity/agent-motion-data.js";
import {
  AgentAvatar,
  type AgentColor,
  type AgentVariant,
  type GazeState,
} from "../identity/identity.js";
import type { AgentSignalTone } from "./agent-relay.js";
import { AgentNodeMark, StackedLinks } from "./orchestration-shared.js";
import { PulseLinks, usePulseField } from "./pulse-field.js";

export type AgentMeshEdgeKind =
  | "authority"
  | "peer_review"
  | "delegation"
  | "blocker"
  | "escalation";

export interface AgentMeshNode {
  /** Noninteractive identity art, shared with the corresponding roster or log entry. */
  avatar?: ReactNode;
  id: string;
  name: string;
  role?: string;
  agent?: AgentVariant;
  color?: AgentColor;
  state?: GazeState;
  tier: "board" | "executive" | "specialist";
  statusLabel?: string;
  statusTone?: AgentSignalTone;
  focusTitle?: string;
  runtimeLabel?: string;
  modelLabel?: string;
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
  density?: "compact" | "spacious";
  label?: string;
  selectedId?: string | null;
  onSelectNode?: (nodeId: string | null) => void;
  onOpenNode?: (nodeId: string) => void;
  renderPeek?: (node: AgentMeshNode) => ReactNode;
  className?: string;
}

/** Pulse placement follows identity and activity, without requiring a reporting hierarchy. */
export interface AgentPulseNode extends Omit<AgentMeshNode, "tier"> {
  tier?: AgentMeshNode["tier"];
}
export interface AgentPulseProps extends Omit<AgentMeshProps, "nodes" | "variant" | "renderPeek"> {
  variant: "pulse";
  nodes: readonly AgentPulseNode[];
  renderPeek?: (node: AgentPulseNode) => ReactNode;
}

interface PositionedMeshNode {
  node: AgentMeshNode;
  x: number;
  y: number;
  r: number;
}

const MESH_EDGE_KIND_RANK: Record<AgentMeshEdgeKind, number> = {
  blocker: 5,
  escalation: 4,
  peer_review: 3,
  delegation: 2,
  authority: 1,
};

function formatMeshNodeAriaLabel(node: AgentMeshNode): string {
  const parts = [node.name];
  if (node.role) parts.push(node.role);
  if (node.statusLabel) parts.push(node.statusLabel);
  return parts.join(", ");
}

function resolveMeshGlyphSize(node: AgentMeshNode, isCompact: boolean): number {
  if (node.isBoard) return isCompact ? 28 : 32;
  if (node.tier === "executive") return isCompact ? 50 : 56;
  return isCompact ? 42 : 48;
}

function formatMeshWhisper(node: AgentMeshNode): string | null {
  if (node.isBoard || !node.focusTitle || node.focusTitle.trim().length === 0) return null;
  return node.focusTitle.length > 26 ? `${node.focusTitle.slice(0, 25)}…` : node.focusTitle;
}

const COMPACT_MESH_METRICS = {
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
  arcCx: 390,
} as const;

const SPACIOUS_MESH_METRICS = {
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
  arcCx: 566,
} as const;

type MeshMetrics = typeof COMPACT_MESH_METRICS | typeof SPACIOUS_MESH_METRICS;

function computeTriadPosition(
  idx: number,
  metrics: MeshMetrics,
  midY: number,
): { x: number; y: number } {
  if (idx === 0) return { x: metrics.triadSideX, y: metrics.triadTopY };
  if (idx === 1) return { x: metrics.triadMidX, y: midY };
  return { x: metrics.triadSideX, y: metrics.triadBottomY };
}

function computeSpecialistPosition(
  idx: number,
  specCount: number,
  metrics: MeshMetrics,
  midY: number,
): { x: number; y: number } {
  if (specCount === 1) return { x: metrics.specSoloX, y: midY };
  if (specCount === 2) {
    return {
      x: metrics.specSoloX,
      y: idx === 0 ? metrics.specPairTopY : metrics.specPairBottomY,
    };
  }
  if (specCount === 3) return computeTriadPosition(idx, metrics, midY);
  const t = idx / Math.max(1, specCount - 1);
  const angle = -0.92 + t * 1.84;
  return {
    x: metrics.arcCx + Math.cos(angle) * metrics.arcRx,
    y: midY + Math.sin(angle) * metrics.arcRy,
  };
}

function dedupeMeshEdges(
  edges: readonly AgentMeshEdge[],
  pos: Map<string, PositionedMeshNode>,
): AgentMeshEdge[] {
  const mergedByPair = new Map<string, AgentMeshEdge>();
  for (const e of edges) {
    if (e.from === e.to || !pos.has(e.from) || !pos.has(e.to)) continue;
    const key = e.from < e.to ? `${e.from}|${e.to}` : `${e.to}|${e.from}`;
    const prev = mergedByPair.get(key);
    if (!prev) {
      mergedByPair.set(key, { ...e });
      continue;
    }
    const rankDelta = MESH_EDGE_KIND_RANK[e.kind] - MESH_EDGE_KIND_RANK[prev.kind];
    const pickNew = rankDelta > 0 || (rankDelta === 0 && Boolean(e.active) && !prev.active);
    mergedByPair.set(key, {
      ...(pickNew ? e : prev),
      active: Boolean(prev.active || e.active),
    });
  }
  return [...mergedByPair.values()];
}

function buildSkipTierEdgePath(
  a: PositionedMeshNode,
  b: PositionedMeshNode,
  aTier: "board" | "executive" | "specialist",
  isCompact: boolean,
  midY: number,
  height: number,
): string {
  const spec = aTier === "specialist" ? a : b;
  const board = aTier === "board" ? a : b;
  const goTop = spec.y <= midY;
  const archY = goTop ? (isCompact ? 20 : 28) : height - (isCompact ? 20 : 28);
  const sx = board.x + 12;
  const sy = board.y + (goTop ? -board.r - 4 : board.r + 4);
  const tx = spec.x - 16;
  const ty = spec.y + (goTop ? -spec.r - 4 : spec.r + 4);
  return `M ${sx} ${sy} C ${sx + 90} ${archY}, ${tx - 90} ${archY}, ${tx} ${ty}`;
}

function buildDirectEdgePath(
  a: PositionedMeshNode,
  b: PositionedMeshNode,
  isCompact: boolean,
): string {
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

function buildMeshEdgePath(
  a: PositionedMeshNode,
  b: PositionedMeshNode,
  isCompact: boolean,
  midY: number,
  height: number,
): string {
  const aTier = a.node.isBoard ? "board" : a.node.tier;
  const bTier = b.node.isBoard ? "board" : b.node.tier;
  const isSkipTier =
    (aTier === "specialist" && bTier === "board") || (aTier === "board" && bTier === "specialist");
  if (isSkipTier) return buildSkipTierEdgePath(a, b, aTier, isCompact, midY, height);
  return buildDirectEdgePath(a, b, isCompact);
}

function computeMeshCanvasLayout(
  nodes: readonly AgentMeshNode[],
  edges: readonly AgentMeshEdge[],
  isCompact: boolean,
) {
  const metrics = isCompact ? COMPACT_MESH_METRICS : SPACIOUS_MESH_METRICS;
  const { width, height } = metrics;
  const midY = Math.round(height / 2) + 4;
  const boardNode = nodes.find((n) => n.tier === "board" || n.isBoard) ?? null;
  const execNodes = nodes.filter((n) => n.tier === "executive" && !n.isBoard);
  const specNodes = nodes.filter((n) => n.tier === "specialist" && !n.isBoard);
  const pos = new Map<string, PositionedMeshNode>();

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

  const resolvedEdges: Array<AgentMeshEdge & { d: string }> = [];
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
  onHover,
}: {
  node: AgentMeshNode;
  isFocused: boolean;
  isDimmed: boolean;
  onOpenNode?: (nodeId: string) => void;
  onHover: (nodeId: string | null) => void;
}) {
  return (
    <button
      type="button"
      className="yg-ensemble-node"
      data-focused={isFocused ? "true" : "false"}
      data-dimmed={isDimmed ? "true" : "false"}
      aria-label={formatMeshNodeAriaLabel(node)}
      onClick={() => onOpenNode?.(node.id)}
      onMouseEnter={() => onHover(node.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(node.id)}
      onBlur={() => onHover(null)}
    >
      <AgentNodeMark agent={node.agent} color={node.color} state={node.state} size={50} />
      <span className="yg-ensemble-name">{node.name}</span>
      {node.role && <span className="yg-ensemble-role">{node.role}</span>}
      {node.statusLabel && (
        <span className="yg-ensemble-status" data-tone={node.statusTone ?? "neutral"}>
          <span
            className="yg-ensemble-dot"
            data-tone={node.statusTone ?? "neutral"}
            aria-hidden="true"
          />
          <span>{node.statusLabel}</span>
        </span>
      )}
    </button>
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
  onHover,
}: {
  nodes: readonly AgentMeshNode[];
  edges: readonly AgentMeshEdge[];
  label: string;
  className: string;
  focusId: string | null;
  connectedSet: Set<string>;
  onOpenNode?: (nodeId: string) => void;
  onHover: (nodeId: string | null) => void;
}) {
  const people = nodes.filter((n) => !n.isBoard);
  const nCount = Math.max(1, people.length);
  const indexById = new Map(people.map((n, i) => [n.id, i]));
  const activeLinks = edges.filter(
    (e) =>
      e.kind !== "authority" && e.to !== "board" && indexById.has(e.from) && indexById.has(e.to),
  );

  return (
    <section className={`yg-agent-ensemble ${className}`.trim()} aria-label={label}>
      {activeLinks.length > 0 && people.length > 1 && (
        <svg
          className="yg-ensemble-arcs"
          viewBox="0 0 1000 56"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {activeLinks.map((e, idx) => {
            const iA = indexById.get(e.from);
            const iB = indexById.get(e.to);
            if (iA === undefined || iB === undefined) return null;
            const leftIdx = Math.min(iA, iB);
            const rightIdx = Math.max(iA, iB);
            const x1 = ((leftIdx + 0.5) / nCount) * 1000;
            const x2 = ((rightIdx + 0.5) / nCount) * 1000;
            const midX = (x1 + x2) / 2;
            const span = rightIdx - leftIdx;
            const lift = Math.max(6, 40 - span * 9 - (idx % 3) * 5);
            const d = `M ${x1} 52 Q ${midX} ${lift} ${x2} 52`;
            const ignited =
              focusId !== null ? e.from === focusId || e.to === focusId : Boolean(e.active);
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
        style={cssVars({ "--yg-ensemble-cols": Math.min(people.length, 6) })}
      >
        {people.map((node) => (
          <EnsembleNodeButton
            key={node.id}
            node={node}
            isFocused={focusId === node.id}
            isDimmed={focusId !== null && !connectedSet.has(node.id)}
            onOpenNode={onOpenNode}
            onHover={onHover}
          />
        ))}
      </div>
    </section>
  );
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
  onHover,
}: {
  node: AgentMeshNode;
  x: number;
  y: number;
  isCompact: boolean;
  isSelected: boolean;
  isFocused: boolean;
  isDimmed: boolean;
  onSelect: (next: string | null) => void;
  onOpenNode?: (nodeId: string) => void;
  onHover: (nodeId: string | null) => void;
}) {
  const glyphSize = resolveMeshGlyphSize(node, isCompact);
  const whisperText = formatMeshWhisper(node);

  return (
    <button
      type="button"
      className="yg-mesh-node"
      data-tier={node.tier}
      data-selected={isSelected ? "true" : "false"}
      data-focused={isFocused ? "true" : "false"}
      data-dimmed={isDimmed ? "true" : "false"}
      style={cssVars({ "--yg-node-x": `${x}px`, "--yg-node-y": `${y}px` })}
      aria-label={formatMeshNodeAriaLabel(node)}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(node.isBoard && isSelected ? null : node.id);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        if (!node.isBoard) onOpenNode?.(node.id);
      }}
      onMouseEnter={() => onHover(node.id)}
      onMouseLeave={() => onHover(null)}
    >
      {whisperText && (
        <span className="yg-mesh-whisper" title={node.focusTitle}>
          {whisperText}
        </span>
      )}
      <span className="yg-mesh-halo" data-board={node.isBoard ? "true" : "false"}>
        <AgentNodeMark
          agent={node.agent}
          color={node.color}
          state={node.state}
          isBoard={node.isBoard}
          size={glyphSize}
        />
      </span>
      <span className="yg-mesh-node-copy">
        <span className="yg-mesh-node-name">
          {!node.isBoard && (
            <span
              className="yg-ensemble-dot"
              data-tone={node.statusTone ?? "neutral"}
              aria-hidden="true"
            />
          )}
          <span>{node.name}</span>
        </span>
        {node.role && <span className="yg-mesh-node-role">{node.role}</span>}
        {node.modelLabel && !node.isBoard && (
          <span className="yg-mesh-node-model">{node.modelLabel}</span>
        )}
      </span>
    </button>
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
  renderPeek,
}: {
  nodes: readonly AgentMeshNode[];
  edges: readonly AgentMeshEdge[];
  density: "compact" | "spacious";
  label: string;
  className: string;
  selectedId: string | null;
  focusId: string | null;
  connectedSet: Set<string>;
  onSelect: (next: string | null) => void;
  onOpenNode?: (nodeId: string) => void;
  onHover: (nodeId: string | null) => void;
  renderPeek?: (node: AgentMeshNode) => ReactNode;
}) {
  const isCompact = density === "compact";
  const canvasRef = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const handleClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest(".yg-mesh-node")) return;
      onSelectRef.current(null);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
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
    [edges, isCompact, nodes],
  );
  const selectedNode = selectedId ? (nodes.find((n) => n.id === selectedId) ?? null) : null;

  return (
    <section
      className={`yg-agent-mesh ${className}`.trim()}
      data-density={density}
      aria-label={label}
    >
      <div ref={canvasRef} className="yg-mesh-canvas">
        <div
          className="yg-mesh-stage"
          style={cssVars({
            "--yg-stage-width": `${layout.width}px`,
            "--yg-stage-height": `${layout.height}px`,
          })}
        >
          <svg
            className="yg-mesh-svg"
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            width={layout.width}
            height={layout.height}
            aria-hidden="true"
          >
            {/* Subtle architectural studio floor geometry (whisper concentric field rings + horizon axis) */}
            <circle
              className="yg-mesh-field-ring"
              cx={layout.focalX}
              cy={layout.midY - 10}
              r={isCompact ? 96 : 128}
            />
            <circle
              className="yg-mesh-field-ring"
              cx={layout.focalX}
              cy={layout.midY - 10}
              r={isCompact ? 204 : 268}
            />
            <line
              className="yg-mesh-field-axis"
              x1={24}
              y1={layout.midY - 10}
              x2={layout.width - 24}
              y2={layout.midY - 10}
            />

            {layout.resolvedEdges.map((e, idx) => {
              const incident = focusId !== null && (e.from === focusId || e.to === focusId);
              const ignited = focusId !== null ? incident : Boolean(e.active);
              const dimmed = focusId !== null && !incident;
              return (
                <g key={e.id}>
                  <path
                    d={e.d}
                    className="yg-mesh-edge"
                    data-kind={e.kind}
                    data-active={ignited ? "true" : "false"}
                    data-dimmed={dimmed ? "true" : "false"}
                  />
                  {ignited && !dimmed && (
                    <path
                      d={e.d}
                      className="yg-mesh-photon"
                      data-kind={e.kind}
                      style={cssVars({ "--yg-photon-delay": `${-(idx * 0.7).toFixed(1)}s` })}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          <StackedLinks
            ids={layout.positioned.map(({ node }) => node.id)}
            edges={layout.resolvedEdges}
            edgeClass="yg-mesh-edge"
            focused={focusId !== null}
            highlight={(edge) =>
              focusId === null ? Boolean(edge.active) : edge.from === focusId || edge.to === focusId
            }
          />
          {layout.positioned.map(({ node, x, y }) => (
            <MeshCanvasNodeButton
              key={node.id}
              node={node}
              x={x}
              y={y}
              isCompact={isCompact}
              isSelected={selectedId === node.id}
              isFocused={focusId === node.id}
              isDimmed={focusId !== null && !connectedSet.has(node.id)}
              onSelect={onSelect}
              onOpenNode={onOpenNode}
              onHover={onHover}
            />
          ))}
        </div>
      </div>

      {selectedNode && renderPeek && (
        <section className="yg-mesh-peek" aria-label={`Selected: ${selectedNode.name}`}>
          {renderPeek(selectedNode)}
        </section>
      )}
    </section>
  );
}

function pulseActivity(byId: ReadonlyMap<string, AgentPulseNode>, edges: readonly AgentMeshEdge[]) {
  const related = edges.filter(
    (edge) => edge.from !== edge.to && byId.has(edge.from) && byId.has(edge.to),
  );
  const linksByNode = new Map<string, AgentMeshEdge[]>();
  const activeLinks = related.filter((edge) => edge.active);
  for (const edge of activeLinks) {
    for (const id of [edge.from, edge.to]) {
      const links = linksByNode.get(id) ?? [];
      links.push(edge);
      linksByNode.set(id, links);
    }
  }
  const describe = (edge: AgentMeshEdge) =>
    `${byId.get(edge.from)?.name} → ${byId.get(edge.to)?.name} · ${edge.label ?? edge.kind.replace("_", " ")}`;
  const flow = (edge: AgentMeshEdge) =>
    edge.active ? `${describe(edge)} (active)` : describe(edge);
  const summary = (node?: AgentPulseNode) => {
    const links = node ? linksByNode.get(node.id) : activeLinks;
    if (links?.length === 1 && links[0]) return describe(links[0]);
    return node ? pulseSummary(node) : "";
  };
  return { related, linksByNode, summary, flow };
}

// Rows have different lengths. Vertical navigation follows the closest column.
function adjacentPulse(layout: ReturnType<typeof usePulseField>, index: number, direction: number) {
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

function movePulseFocus(
  event: React.KeyboardEvent<HTMLButtonElement>,
  layout: ReturnType<typeof usePulseField>,
  index: number,
) {
  const count = layout.points.size;
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const targets: Record<string, number> = {
    ArrowLeft: index - 1,
    ArrowRight: index + 1,
    ArrowUp: adjacentPulse(layout, index, -1),
    ArrowDown: adjacentPulse(layout, index, 1),
    Home: 0,
    End: count - 1,
  };
  const target = targets[event.key];
  if (target === undefined) return;
  event.preventDefault();
  layout.ref.current
    ?.querySelectorAll<HTMLButtonElement>(".yg-pulse-node")
    [Math.max(0, Math.min(count - 1, target))]?.focus();
}

function pulseIdentity(node: AgentPulseNode, size: number, active: boolean) {
  if (node.avatar != null) return node.avatar;
  if (node.isBoard) return <AgentNodeMark isBoard size={size} />;
  return (
    <AgentAvatar
      seed={node.agent ?? node.id}
      agent={node.agent}
      color={node.color}
      state={node.state}
      size={size}
      label=""
      animated={active}
    />
  );
}

function pulseSummary(node: AgentPulseNode) {
  return [
    node.name,
    node.statusLabel ?? (node.state && agentPresenceLabels[node.state]),
    node.focusTitle,
  ]
    .filter(Boolean)
    .join(" · ");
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
  onHover,
}: AgentPulseProps & {
  focusId: string | null;
  connectedSet: Set<string>;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
}) {
  const layout = usePulseField(useMemo(() => nodes.map((node) => node.id), [nodes]));
  const byId = useMemo(() => new Map(nodes.map((node) => [node.id, node])), [nodes]);
  const [cursor, setCursor] = useState<string | null>(null);
  const roving = nodes.length > 6;
  const tabId = cursor && byId.has(cursor) ? cursor : nodes[0]?.id;
  const shortcuts = roving ? "ArrowLeft ArrowRight ArrowUp ArrowDown Home End" : undefined;
  const selected = selectedId == null ? null : byId.get(selectedId);
  const visible = (focusId && byId.get(focusId)) || selected;
  const { related, linksByNode, summary, flow } = useMemo(
    () => pulseActivity(byId, edges),
    [byId, edges],
  );
  const caption = selected ? pulseSummary(selected) : summary(visible ?? undefined);
  const connections = selected
    ? related.filter((edge) => edge.from === selected.id || edge.to === selected.id)
    : [];
  return (
    <section aria-label={label} className={`yg-pulse-mesh ${className}`}>
      <div
        className="yg-pulse-field"
        ref={layout.ref}
        style={cssVars({
          "--yg-pulse-time": `${SWEEP_DURATION_MS * 3}ms`,
          "--yg-field-h": `${layout.height}px`,
          "--yg-node-d": `${layout.size}px`,
        })}
      >
        <PulseLinks layout={layout} edges={related} focusId={focusId} />
        {nodes.map((node, index) => {
          const point = layout.points.get(node.id);
          if (!point) return null;
          const state = node.state;
          const status = node.statusLabel ?? (state && agentPresenceLabels[state]);
          const active = state === "working" || state === "thinking";
          const current = node.id === selectedId;
          const links = linksByNode.get(node.id) ?? [];
          return (
            <SDKButton
              key={node.id}
              type="button"
              className="yg-pulse-node"
              tabIndex={!roving || tabId === node.id ? 0 : -1}
              aria-keyshortcuts={shortcuts}
              aria-label={[node.name, node.role, status, node.focusTitle]
                .filter(Boolean)
                .join(", ")}
              aria-description={links.length ? links.map(flow).join(". ") : undefined}
              aria-pressed={current}
              data-muted={Boolean(visible) && !connectedSet.has(node.id)}
              data-busy={active || links.length > 0}
              style={cssVars({ "--yg-node-x": `${point.x}px`, "--yg-node-y": `${point.y}px` })}
              onMouseEnter={() => onHover(node.id)}
              onMouseLeave={() => onHover(null)}
              onFocus={() => {
                if (roving) setCursor(node.id);
                onHover(node.id);
              }}
              onKeyDown={(event) => {
                if (roving) movePulseFocus(event, layout, index);
              }}
              onBlur={() => onHover(null)}
              onClick={() => {
                onSelect(current ? null : node.id);
                if (!current) onOpenNode?.(node.id);
              }}
            >
              <span aria-hidden="true">{pulseIdentity(node, layout.size, active)}</span>
              {!roving && (
                <span aria-hidden="true" className="yg-pulse-name">
                  {node.name}
                </span>
              )}
            </SDKButton>
          );
        })}
      </div>
      <div className="yg-pulse-caption">
        <CausalShutter triggerKey={caption}>{caption}</CausalShutter>
      </div>
      <div className="yg-pulse-context" hidden={!selected}>
        <CausalShutter triggerKey={JSON.stringify(connections.map(flow))}>
          {connections.map((edge) => (
            <div key={edge.id}>{flow(edge)}</div>
          ))}
        </CausalShutter>
        {selected && renderPeek?.(selected)}
      </div>
    </section>
  );
}

// Keep the original signature last for consumers deriving their props with ComponentProps.
export function AgentMesh(props: AgentMeshProps | AgentPulseProps): React.JSX.Element;
export function AgentMesh(props: AgentPulseProps): React.JSX.Element;
export function AgentMesh(props: AgentMeshProps): React.JSX.Element;
export function AgentMesh({
  nodes,
  edges,
  variant,
  density = "spacious",
  label = "Agent collaboration network",
  selectedId: controlledSelectedId,
  onSelectNode,
  onOpenNode,
  renderPeek,
  className = "",
}: AgentMeshProps | AgentPulseProps) {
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

  if (variant === "pulse") {
    return (
      <PulseMesh
        variant="pulse"
        nodes={nodes}
        edges={edges}
        label={label}
        className={className}
        selectedId={selectedId}
        focusId={focusId}
        connectedSet={connectedSet}
        onSelect={setSelected}
        onOpenNode={onOpenNode}
        onHover={setHoveredId}
        renderPeek={renderPeek}
      />
    );
  }

  if (variant === "ensemble") {
    return (
      <AgentMeshEnsemble
        nodes={nodes}
        edges={edges}
        label={label}
        className={className}
        focusId={focusId}
        connectedSet={connectedSet}
        onOpenNode={onOpenNode}
        onHover={setHoveredId}
      />
    );
  }

  return (
    <AgentMeshCanvas
      nodes={nodes}
      edges={edges}
      density={density}
      label={label}
      className={className}
      selectedId={selectedId}
      focusId={focusId}
      connectedSet={connectedSet}
      onSelect={setSelected}
      onOpenNode={onOpenNode}
      onHover={setHoveredId}
      renderPeek={renderPeek}
    />
  );
}
