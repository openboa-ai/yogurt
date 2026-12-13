"use client";
import { Button as SDKButton } from "@ui-sdk/react/button";
import { Input as SDKInput } from "@ui-sdk/react/input";
import { Toggle as SDKToggle } from "@ui-sdk/react/toggle";
import { type FormEvent, type ReactNode, useMemo, useRef, useState } from "react";
import { cssVars, Icon } from "../foundation/foundation.js";
import type { AgentColor, AgentVariant, GazeState } from "../identity/identity.js";
import type { AgentSignalTone } from "./agent-relay.js";
import { AgentNodeMark, StackedLinks } from "./orchestration-shared.js";

export type TrajectoryEdgeKind = "child" | "blocks" | "follows_up" | "relates_to";

export interface TrajectoryNode {
  id: string;
  title: string;
  eyebrow?: string;
  statusLabel: string;
  statusTone: AgentSignalTone;
  ownerName?: string;
  ownerAgent?: AgentVariant;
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

function resolveTrajectoryKeyTarget(
  key: string,
  nodeId: string,
  orderedIds: readonly string[],
): string | null {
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

function handleTrajectoryNodeKeyDown(
  event: React.KeyboardEvent<HTMLDivElement>,
  nodeId: string,
  orderedIds: readonly string[],
  isSelected: boolean,
  focusNode: (nextId: string) => void,
  onSelectNode?: (nodeId: string | null) => void,
  onOpenNode?: (nodeId: string) => void,
) {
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
  onOpenNode,
}: {
  node: TrajectoryNode;
  orderedIds: readonly string[];
  isSelected: boolean;
  isTabStop: boolean;
  dimmed: boolean;
  registerRef: (id: string, el: HTMLDivElement | null) => void;
  focusNode: (id: string) => void;
  onFocusNode: (id: string) => void;
  onSelectNode?: (nodeId: string | null) => void;
  onOpenNode?: (nodeId: string) => void;
}) {
  return (
    <div
      ref={(el) => registerRef(node.id, el)}
      role="treeitem"
      aria-selected={isSelected}
      tabIndex={isTabStop ? 0 : -1}
      className="yg-trajectory-node yg-trajectory-node-spine"
      data-selected={isSelected ? "true" : "false"}
      data-dimmed={dimmed ? "true" : "false"}
      onFocus={() => onFocusNode(node.id)}
      onClick={() => {
        onFocusNode(node.id);
        onSelectNode?.(isSelected ? null : node.id);
      }}
      onDoubleClick={() => onOpenNode?.(node.id)}
      onKeyDown={(e) =>
        handleTrajectoryNodeKeyDown(
          e,
          node.id,
          orderedIds,
          isSelected,
          focusNode,
          onSelectNode,
          onOpenNode,
        )
      }
    >
      {node.ownerAgent && (
        <AgentNodeMark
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
  onOpenNode,
}: {
  node: TrajectoryNode;
  orderedIds: readonly string[];
  nodeWidth: number;
  nodeHeight: number;
  isSelected: boolean;
  isTabStop: boolean;
  dimmed: boolean;
  registerRef: (id: string, el: HTMLDivElement | null) => void;
  focusNode: (id: string) => void;
  onFocusNode: (id: string) => void;
  onSelectNode?: (nodeId: string | null) => void;
  onOpenNode?: (nodeId: string) => void;
}) {
  return (
    <div
      ref={(el) => registerRef(node.id, el)}
      role="treeitem"
      aria-selected={isSelected}
      tabIndex={isTabStop ? 0 : -1}
      className="yg-trajectory-node"
      data-selected={isSelected ? "true" : "false"}
      data-dimmed={dimmed ? "true" : "false"}
      data-active={node.active ? "true" : "false"}
      style={cssVars({
        "--yg-node-x": `${node.x}px`,
        "--yg-node-y": `${node.y}px`,
        "--yg-node-width": `${nodeWidth}px`,
        "--yg-node-min-height": `${nodeHeight}px`,
      })}
      onFocus={() => onFocusNode(node.id)}
      onClick={() => {
        onFocusNode(node.id);
        onSelectNode?.(isSelected ? null : node.id);
      }}
      onDoubleClick={() => onOpenNode?.(node.id)}
      onKeyDown={(e) =>
        handleTrajectoryNodeKeyDown(
          e,
          node.id,
          orderedIds,
          isSelected,
          focusNode,
          onSelectNode,
          onOpenNode,
        )
      }
    >
      {node.ownerAgent && (
        <div className="yg-trajectory-glyph-col">
          <AgentNodeMark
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
  const [focusedId, setFocusedId] = useState<string | null>(selectedId ?? nodes[0]?.id ?? null);
  const nodeRefs = useRef(new Map<string, HTMLDivElement>());

  const orderedNodes = useMemo(
    () => [...nodes].sort((a, b) => a.col - b.col || a.row - b.row || a.id.localeCompare(b.id)),
    [nodes],
  );
  const orderedIds = useMemo(() => orderedNodes.map((n) => n.id), [orderedNodes]);

  const activeFocusId =
    (focusedId && orderedIds.includes(focusedId) ? focusedId : null) ??
    (selectedId && orderedIds.includes(selectedId) ? selectedId : null) ??
    orderedIds[0] ??
    null;

  function registerRef(id: string, el: HTMLDivElement | null) {
    if (el) nodeRefs.current.set(id, el);
    else nodeRefs.current.delete(id);
  }

  function focusNode(nextId: string) {
    setFocusedId(nextId);
    nodeRefs.current.get(nextId)?.focus();
  }

  if (viewMode === "spine") {
    const byCol = new Map<number, TrajectoryNode[]>();
    for (const n of orderedNodes) {
      const list = byCol.get(n.col) ?? [];
      list.push(n);
      byCol.set(n.col, list);
    }
    const cols = [...byCol.keys()].sort((a, b) => a - b);
    return (
      <section className={`yg-trajectory-spine ${className}`.trim()} aria-label={label}>
        <div role="tree" aria-label={label}>
          {cols.map((colIdx) => {
            const stageLabel = `STAGE ${String(colIdx + 1).padStart(2, "0")}`;
            return (
              <div key={colIdx} className="yg-spine-stage">
                <div className="yg-spine-stage-cap">{stageLabel}</div>
                <div className="yg-spine-list">
                  {(byCol.get(colIdx) ?? []).map((node) => (
                    <TrajectorySpineNode
                      key={node.id}
                      node={node}
                      orderedIds={orderedIds}
                      isSelected={selectedId === node.id}
                      isTabStop={activeFocusId === node.id}
                      dimmed={Boolean(selectedId && lineageSet && !lineageSet.has(node.id))}
                      registerRef={registerRef}
                      focusNode={focusNode}
                      onFocusNode={setFocusedId}
                      onSelectNode={onSelectNode}
                      onOpenNode={onOpenNode}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section className={`yg-trajectory-shell ${className}`.trim()} aria-label={label}>
      <div
        className="yg-trajectory-stage"
        role="tree"
        aria-label={label}
        style={cssVars({
          "--yg-stage-width": `${width}px`,
          "--yg-stage-height": `${height}px`,
        })}
      >
        <svg className="yg-trajectory-svg" width={width} height={height} aria-hidden="true">
          {edges.map((e) => {
            const midX = (e.ax + e.bx) / 2;
            const d = `M ${e.ax} ${e.ay} C ${midX} ${e.ay}, ${midX} ${e.by}, ${e.bx} ${e.by}`;
            const highlighted = Boolean(
              selectedId && lineageSet?.has(e.from) && lineageSet.has(e.to),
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

        <StackedLinks
          ids={orderedIds}
          edges={edges}
          edgeClass="yg-trajectory-edge"
          focused={Boolean(selectedId)}
          highlight={(edge) =>
            Boolean(selectedId && lineageSet?.has(edge.from) && lineageSet.has(edge.to))
          }
        />
        {orderedNodes.map((node) => (
          <TrajectoryCanvasNode
            key={node.id}
            node={node}
            orderedIds={orderedIds}
            nodeWidth={nodeWidth}
            nodeHeight={nodeHeight}
            isSelected={selectedId === node.id}
            isTabStop={activeFocusId === node.id}
            dimmed={Boolean(selectedId && lineageSet && !lineageSet.has(node.id))}
            registerRef={registerRef}
            focusNode={focusNode}
            onFocusNode={setFocusedId}
            onSelectNode={onSelectNode}
            onOpenNode={onOpenNode}
          />
        ))}
      </div>
    </section>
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
          <div className="yg-command-bar-modes" role="toolbar" aria-label="Command mode">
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
