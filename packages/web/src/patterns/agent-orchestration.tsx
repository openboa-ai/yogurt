"use client";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Button as SDKButton } from "@ui-sdk/react/button";
import { Input as SDKInput } from "@ui-sdk/react/input";
import { Toggle as SDKToggle } from "@ui-sdk/react/toggle";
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

export function AgentMesh({
  nodes,
  edges,
  variant = "canvas",
  density = "spacious",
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

  // Mode B: Living Minimal Company Floor — Left-to-Right Architectural Studio Space
  // Zero clunky boxes, zero circular port dots, zero decorative crosshairs, zero edge-over-text collisions.
  const isCompact = density === "compact";
  const layout = useMemo(() => {
    const width = isCompact ? 620 : 940;
    const height = isCompact ? 344 : 436;
    const midY = Math.round(height / 2) + 4;
    const boardNode = nodes.find((n) => n.tier === "board" || n.isBoard) ?? null;
    const execNodes = nodes.filter((n) => n.tier === "executive" && !n.isBoard);
    const specNodes = nodes.filter((n) => n.tier === "specialist" && !n.isBoard);

    const pos = new Map<string, { node: AgentMeshNode; x: number; y: number; r: number }>();

    if (boardNode) {
      pos.set(boardNode.id, {
        node: boardNode,
        x: isCompact ? 68 : 98,
        y: midY,
        r: isCompact ? 28 : 32,
      });
    }

    const execX = boardNode ? (isCompact ? 236 : 338) : (isCompact ? 136 : 200);
    execNodes.forEach((n, idx) => {
      const y =
        execNodes.length === 1
          ? midY
          : midY + (idx - (execNodes.length - 1) / 2) * (isCompact ? 120 : 144);
      pos.set(n.id, { node: n, x: execX, y, r: isCompact ? 38 : 44 });
    });

    // Arrange specialists along a clean open studio arc on the right floor (generous spacing, zero overlap)
    const specCount = specNodes.length;
    specNodes.forEach((n, idx) => {
      let x: number;
      let y: number;
      if (specCount === 1) {
        x = isCompact ? 474 : 696;
        y = midY;
      } else if (specCount === 2) {
        x = isCompact ? 474 : 696;
        y = idx === 0 ? (isCompact ? 96 : 124) : (isCompact ? 248 : 316);
      } else if (specCount === 3) {
        // Balanced open studio triad: top-right, far-right focal, bottom-right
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

    // Deduplicate multi-edges between identical node pairs into ONE clean monochrome filament
    // (preserves highest operational signal kind and eliminates tangled diamond parallel loops)
    const kindRank: Record<AgentMeshEdgeKind, number> = {
      blocker: 5,
      escalation: 4,
      peer_review: 3,
      delegation: 2,
      authority: 1,
    };
    const mergedByPair = new Map<string, AgentMeshEdge>();
    for (const e of edges) {
      if (e.from === e.to) continue;
      if (!pos.has(e.from) || !pos.has(e.to)) continue;
      const key = e.from < e.to ? `${e.from}|${e.to}` : `${e.to}|${e.from}`;
      const prev = mergedByPair.get(key);
      if (!prev) {
        mergedByPair.set(key, { ...e });
      } else {
        const pickNew =
          kindRank[e.kind] > kindRank[prev.kind] ||
          (kindRank[e.kind] === kindRank[prev.kind] && Boolean(e.active) && !prev.active);
        mergedByPair.set(key, {
          ...(pickNew ? e : prev),
          active: Boolean(prev.active || e.active),
        });
      }
    }

    const resolvedEdges = [...mergedByPair.values()].map((e) => {
      const a = pos.get(e.from)!;
      const b = pos.get(e.to)!;
      const aTier = a.node.isBoard ? "board" : a.node.tier;
      const bTier = b.node.isBoard ? "board" : b.node.tier;
      const isSkipTier =
        (aTier === "specialist" && bTier === "board") ||
        (aTier === "board" && bTier === "specialist");

      let d: string;
      if (isSkipTier) {
        // Route specialist <-> Board gracefully along top/bottom studio perimeter so it NEVER crosses Executive
        const spec = aTier === "specialist" ? a : b;
        const board = aTier === "board" ? a : b;
        const goTop = spec.y <= midY;
        const archY = goTop ? (isCompact ? 20 : 28) : height - (isCompact ? 20 : 28);
        const sx = board.x + (goTop ? 12 : 12);
        const sy = board.y + (goTop ? -board.r - 4 : board.r + 4);
        const tx = spec.x - 16;
        const ty = spec.y + (goTop ? -spec.r - 4 : spec.r + 4);
        d = `M ${sx} ${sy} C ${sx + 90} ${archY}, ${tx - 90} ${archY}, ${tx} ${ty}`;
      } else {
        // Trim cleanly at avatar halo perimeters (offset y upward slightly to center on avatar, away from nameplate!)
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

        // Gentle architectural S-curve along horizontal axis for calm poise
        const spanX = Math.abs(tx - sx);
        if (spanX > 48) {
          const pull = spanX * 0.44;
          const dir = tx >= sx ? 1 : -1;
          d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + dir * pull).toFixed(1)} ${sy.toFixed(1)}, ${(tx - dir * pull).toFixed(1)} ${ty.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
        } else {
          // Vertical / peer link curves gently outward to the right clear of labels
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

  return (
    <div className={`yg-agent-mesh ${className}`.trim()} data-density={density} aria-label={label}>
      <div
        className="yg-mesh-canvas"
        onClick={() => setSelected(null)}
      >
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
                      style={{ animationDelay: `${-(idx * 0.7).toFixed(1)}s` }}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {layout.positioned.map(({ node, x, y }) => {
            const isSelected = selectedId === node.id;
            const isFocused = focusId === node.id;
            const isDimmed = focusId !== null && !connectedSet.has(node.id);
            const glyphSize = node.isBoard
              ? (isCompact ? 28 : 32)
              : node.tier === "executive"
                ? (isCompact ? 50 : 56)
                : (isCompact ? 42 : 48);
            const whisperText =
              !node.isBoard && node.focusTitle && node.focusTitle.trim().length > 0
                ? node.focusTitle.length > 26
                  ? `${node.focusTitle.slice(0, 25)}…`
                  : node.focusTitle
                : null;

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
                {whisperText && (
                  <span className="yg-mesh-whisper" title={node.focusTitle}>
                    {whisperText}
                  </span>
                )}
                <span className="yg-mesh-halo" data-board={node.isBoard ? "true" : "false"}>
                  <AgentGlyph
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
                    className="yg-trajectory-node yg-trajectory-node-spine"
                    data-selected={isSelected ? "true" : "false"}
                    data-dimmed={dimmed ? "true" : "false"}
                    onClick={() => onSelectNode?.(isSelected ? null : node.id)}
                    onDoubleClick={() => onOpenNode?.(node.id)}
                    onKeyDown={(e) => {
                      if (e.target !== e.currentTarget) return;
                      if (e.key === " " || e.key === "Enter") {
                        e.preventDefault();
                        if (onSelectNode) {
                          onSelectNode(isSelected ? null : node.id);
                        } else {
                          onOpenNode?.(node.id);
                        }
                      }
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
                className="yg-trajectory-edge"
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
              className="yg-trajectory-node"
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
                if (e.target !== e.currentTarget) return;
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  if (onSelectNode) {
                    onSelectNode(isSelected ? null : node.id);
                  } else {
                    onOpenNode?.(node.id);
                  }
                }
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

        <SDKInput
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
              <SDKToggle
                key={m.id}
                pressed={activeMode === m.id}
                onPressedChange={() => onModeChange(m.id)}
                className="yg-command-bar-mode"
                data-active={activeMode === m.id ? "true" : "false"}
                data-danger={m.danger ? "true" : "false"}
                disabled={disabled}
              >
                {m.label}
              </SDKToggle>
            ))}
          </div>
        )}

        <SDKButton
          type="submit"
          className="yg-command-bar-submit"
          disabled={disabled || !canSubmit}
          aria-label={submitLabel}
          title={submitLabel}
        >
          <Icon name="next" size={14} />
        </SDKButton>

        {shortcutLabel && onShortcutClick && (
          <SDKButton
            type="button"
            className="yg-command-bar-shortcut"
            onClick={onShortcutClick}
            aria-label={`Open command palette (${shortcutLabel})`}
            title={`Command Palette (${shortcutLabel})`}
          >
            {shortcutLabel}
          </SDKButton>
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
