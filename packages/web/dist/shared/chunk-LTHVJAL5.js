"use client";
import {
  AgentNodeMark,
  StackedLinks
} from "./chunk-N36S33U2.js";
import {
  Icon,
  cssVars
} from "./chunk-6POVAPVT.js";

// packages/web/src/patterns/agent-orchestration.tsx
import { Button as SDKButton } from "@ui-sdk/react/button";
import { Input as SDKInput } from "@ui-sdk/react/input";
import { Toggle as SDKToggle } from "@ui-sdk/react/toggle";
import { useMemo, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function resolveTrajectoryKeyTarget(key, nodeId, orderedIds) {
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
function handleTrajectoryNodeKeyDown(event, nodeId, orderedIds, isSelected, focusNode, onSelectNode, onOpenNode) {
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
  onOpenNode
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: (el) => registerRef(node.id, el),
      role: "treeitem",
      "aria-selected": isSelected,
      tabIndex: isTabStop ? 0 : -1,
      className: "yg-trajectory-node yg-trajectory-node-spine",
      "data-selected": isSelected ? "true" : "false",
      "data-dimmed": dimmed ? "true" : "false",
      onFocus: () => onFocusNode(node.id),
      onClick: () => {
        onFocusNode(node.id);
        onSelectNode?.(isSelected ? null : node.id);
      },
      onDoubleClick: () => onOpenNode?.(node.id),
      onKeyDown: (e) => handleTrajectoryNodeKeyDown(
        e,
        node.id,
        orderedIds,
        isSelected,
        focusNode,
        onSelectNode,
        onOpenNode
      ),
      children: [
        node.ownerAgent && /* @__PURE__ */ jsx(
          AgentNodeMark,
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
    }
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
  onOpenNode
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: (el) => registerRef(node.id, el),
      role: "treeitem",
      "aria-selected": isSelected,
      tabIndex: isTabStop ? 0 : -1,
      className: "yg-trajectory-node",
      "data-selected": isSelected ? "true" : "false",
      "data-dimmed": dimmed ? "true" : "false",
      "data-active": node.active ? "true" : "false",
      style: cssVars({
        "--yg-node-x": `${node.x}px`,
        "--yg-node-y": `${node.y}px`,
        "--yg-node-width": `${nodeWidth}px`,
        "--yg-node-min-height": `${nodeHeight}px`
      }),
      onFocus: () => onFocusNode(node.id),
      onClick: () => {
        onFocusNode(node.id);
        onSelectNode?.(isSelected ? null : node.id);
      },
      onDoubleClick: () => onOpenNode?.(node.id),
      onKeyDown: (e) => handleTrajectoryNodeKeyDown(
        e,
        node.id,
        orderedIds,
        isSelected,
        focusNode,
        onSelectNode,
        onOpenNode
      ),
      children: [
        node.ownerAgent && /* @__PURE__ */ jsx("div", { className: "yg-trajectory-glyph-col", children: /* @__PURE__ */ jsx(
          AgentNodeMark,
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
    }
  );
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
  const [focusedId, setFocusedId] = useState(selectedId ?? nodes[0]?.id ?? null);
  const nodeRefs = useRef(/* @__PURE__ */ new Map());
  const orderedNodes = useMemo(
    () => [...nodes].sort((a, b) => a.col - b.col || a.row - b.row || a.id.localeCompare(b.id)),
    [nodes]
  );
  const orderedIds = useMemo(() => orderedNodes.map((n) => n.id), [orderedNodes]);
  const activeFocusId = (focusedId && orderedIds.includes(focusedId) ? focusedId : null) ?? (selectedId && orderedIds.includes(selectedId) ? selectedId : null) ?? orderedIds[0] ?? null;
  function registerRef(id, el) {
    if (el) nodeRefs.current.set(id, el);
    else nodeRefs.current.delete(id);
  }
  function focusNode(nextId) {
    setFocusedId(nextId);
    nodeRefs.current.get(nextId)?.focus();
  }
  if (viewMode === "spine") {
    const byCol = /* @__PURE__ */ new Map();
    for (const n of orderedNodes) {
      const list = byCol.get(n.col) ?? [];
      list.push(n);
      byCol.set(n.col, list);
    }
    const cols = [...byCol.keys()].sort((a, b) => a - b);
    return /* @__PURE__ */ jsx("section", { className: `yg-trajectory-spine ${className}`.trim(), "aria-label": label, children: /* @__PURE__ */ jsx("div", { role: "tree", "aria-label": label, children: cols.map((colIdx) => {
      const stageLabel = `STAGE ${String(colIdx + 1).padStart(2, "0")}`;
      return /* @__PURE__ */ jsxs("div", { className: "yg-spine-stage", children: [
        /* @__PURE__ */ jsx("div", { className: "yg-spine-stage-cap", children: stageLabel }),
        /* @__PURE__ */ jsx("div", { className: "yg-spine-list", children: (byCol.get(colIdx) ?? []).map((node) => /* @__PURE__ */ jsx(
          TrajectorySpineNode,
          {
            node,
            orderedIds,
            isSelected: selectedId === node.id,
            isTabStop: activeFocusId === node.id,
            dimmed: Boolean(selectedId && lineageSet && !lineageSet.has(node.id)),
            registerRef,
            focusNode,
            onFocusNode: setFocusedId,
            onSelectNode,
            onOpenNode
          },
          node.id
        )) })
      ] }, colIdx);
    }) }) });
  }
  return /* @__PURE__ */ jsx("section", { className: `yg-trajectory-shell ${className}`.trim(), "aria-label": label, children: /* @__PURE__ */ jsxs(
    "div",
    {
      className: "yg-trajectory-stage",
      role: "tree",
      "aria-label": label,
      style: cssVars({
        "--yg-stage-width": `${width}px`,
        "--yg-stage-height": `${height}px`
      }),
      children: [
        /* @__PURE__ */ jsx("svg", { className: "yg-trajectory-svg", width, height, "aria-hidden": "true", children: edges.map((e) => {
          const midX = (e.ax + e.bx) / 2;
          const d = `M ${e.ax} ${e.ay} C ${midX} ${e.ay}, ${midX} ${e.by}, ${e.bx} ${e.by}`;
          const highlighted = Boolean(
            selectedId && lineageSet?.has(e.from) && lineageSet.has(e.to)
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
        /* @__PURE__ */ jsx(
          StackedLinks,
          {
            ids: orderedIds,
            edges,
            edgeClass: "yg-trajectory-edge",
            focused: Boolean(selectedId),
            highlight: (edge) => Boolean(selectedId && lineageSet?.has(edge.from) && lineageSet.has(edge.to))
          }
        ),
        orderedNodes.map((node) => /* @__PURE__ */ jsx(
          TrajectoryCanvasNode,
          {
            node,
            orderedIds,
            nodeWidth,
            nodeHeight,
            isSelected: selectedId === node.id,
            isTabStop: activeFocusId === node.id,
            dimmed: Boolean(selectedId && lineageSet && !lineageSet.has(node.id)),
            registerRef,
            focusNode,
            onFocusNode: setFocusedId,
            onSelectNode,
            onOpenNode
          },
          node.id
        ))
      ]
    }
  ) });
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
      modes && modes.length > 0 && onModeChange && /* @__PURE__ */ jsx("div", { className: "yg-command-bar-modes", role: "toolbar", "aria-label": "Command mode", children: modes.map((m) => /* @__PURE__ */ jsx(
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
  TrajectoryGraph,
  CommandBar
};
