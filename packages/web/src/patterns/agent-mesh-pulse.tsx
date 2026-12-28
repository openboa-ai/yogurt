"use client";
import { useMemo, useState } from "react";
import { CausalShutter } from "../controls/causal-shutter.js";
import { PressTarget } from "../controls/press-target.js";
import { cssVars } from "../foundation/foundation.js";
import { SWEEP_DURATION_MS } from "../foundation/motion-cells.js";
import { agentPresenceLabels } from "../identity/agent-motion-data.js";
import { AgentAvatar } from "../identity/identity.js";
import type { AgentMeshEdge, AgentPulseNode, AgentPulseProps } from "./agent-mesh-layout.js";
import { AgentNodeMark } from "./orchestration-shared.js";
import { PulseLinks, usePulseField } from "./pulse-field.js";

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

export function PulseMesh({
  paused,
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
    <section
      aria-label={label}
      data-paused={paused || undefined}
      className={`yg-pulse-mesh ${className}`}
    >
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
            <PressTarget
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
            </PressTarget>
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
