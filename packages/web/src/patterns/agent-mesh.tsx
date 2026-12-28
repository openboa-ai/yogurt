"use client";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { PressTarget } from "../controls/press-target.js";
import { cssVars } from "../foundation/foundation.js";
import {
  type AgentMeshEdge,
  type AgentMeshEdgeKind,
  type AgentMeshNode,
  type AgentMeshProps,
  type AgentPulseNode,
  type AgentPulseProps,
  computeMeshCanvasLayout,
  formatMeshNodeAriaLabel,
  formatMeshWhisper,
  resolveMeshGlyphSize,
  SPACIOUS_MESH_METRICS,
} from "./agent-mesh-layout.js";
import { PulseMesh } from "./agent-mesh-pulse.js";
import { AgentNodeMark, StackedLinks } from "./orchestration-shared.js";

export type {
  AgentMeshEdge,
  AgentMeshEdgeKind,
  AgentMeshNode,
  AgentMeshProps,
  AgentPulseNode,
  AgentPulseProps,
};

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
    <PressTarget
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
    </PressTarget>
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
    <PressTarget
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
    </PressTarget>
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
  const canvasRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  const isCompact = density === "compact" || narrow;
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || density === "compact") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setNarrow(entry.contentRect.width < SPACIOUS_MESH_METRICS.width);
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [density]);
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
      data-density={isCompact ? "compact" : "spacious"}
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
