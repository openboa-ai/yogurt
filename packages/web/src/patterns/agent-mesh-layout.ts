import type { ReactNode } from "react";
import type { AgentColor, AgentVariant, GazeState } from "../identity/identity.js";
import type { AgentSignalTone } from "./agent-relay.js";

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

export function formatMeshNodeAriaLabel(node: AgentMeshNode): string {
  const parts = [node.name];
  if (node.role) parts.push(node.role);
  if (node.statusLabel) parts.push(node.statusLabel);
  return parts.join(", ");
}

export function resolveMeshGlyphSize(node: AgentMeshNode, isCompact: boolean): number {
  if (node.isBoard) return isCompact ? 28 : 32;
  if (node.tier === "executive") return isCompact ? 50 : 56;
  return isCompact ? 42 : 48;
}

export function formatMeshWhisper(node: AgentMeshNode): string | null {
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

export const SPACIOUS_MESH_METRICS = {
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

export function computeMeshCanvasLayout(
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
