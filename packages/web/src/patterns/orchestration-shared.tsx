"use client";
import {
  AgentAvatar,
  type AgentColor,
  type AgentVariant,
  type GazeState,
} from "../identity/identity.js";

export function AgentNodeMark({
  agent = "arch-sage",
  color,
  state = "ready",
  size = 40,
  animated = true,
  isBoard = false,
  label = "",
}: {
  agent?: AgentVariant;
  color?: AgentColor;
  state?: GazeState;
  size?: number;
  animated?: boolean;
  isBoard?: boolean;
  label?: string;
}) {
  if (isBoard) {
    const boardSvg = (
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
    );
    if (label) {
      return (
        <span className="yg-board-marker" role="img" aria-label={label}>
          {boardSvg}
        </span>
      );
    }
    return (
      <span className="yg-board-marker" aria-hidden="true">
        {boardSvg}
      </span>
    );
  }
  return (
    <AgentAvatar
      agent={agent}
      color={color}
      state={state}
      size={size}
      animated={animated}
      label={label}
    />
  );
}

// The narrow projection uses equal-height rows, so links stay attached as labels wrap.
export function StackedLinks<Edge extends { id: string; from: string; to: string; kind: string }>({
  ids,
  edges,
  edgeClass,
  focused,
  highlight,
}: {
  ids: readonly string[];
  edges: readonly Edge[];
  edgeClass: string;
  focused: boolean;
  highlight: (edge: Edge) => boolean;
}) {
  if (!edges.length || !ids.length) return null;
  const rows = new Map(ids.map((id, i) => [id, i + 0.5]));
  return (
    <svg
      className="yg-stacked-links"
      viewBox={`0 0 24 ${ids.length}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {edges.map((edge) => {
        const from = rows.get(edge.from);
        const to = rows.get(edge.to);
        if (from === undefined || to === undefined) return null;
        const x = Math.max(1, 17 - Math.abs(from - to) * 5);
        const active = highlight(edge);
        return (
          <path
            key={edge.id}
            className={edgeClass}
            data-kind={edge.kind}
            data-highlighted={active}
            data-active={active}
            data-dimmed={focused && !active}
            vectorEffect="non-scaling-stroke"
            d={`M 24 ${from} C ${x} ${from}, ${x} ${to}, 24 ${to}`}
          />
        );
      })}
    </svg>
  );
}
