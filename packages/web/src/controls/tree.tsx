"use client";
import {
  Tree as SDKTree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel,
} from "@ui-sdk/react/tree";
import type { ReactNode } from "react";
import { cx, Icon, type IconName } from "../foundation/foundation.js";

export interface TreeNode {
  id: string;
  label: string;
  icon?: IconName;
  badge?: ReactNode;
  disabled?: boolean;
  children?: readonly TreeNode[];
}

const MAX_TREE_DEPTH = 32;

function renderTreeNodes(
  nodes: readonly TreeNode[],
  depth = 0,
  ancestors: ReadonlySet<string> = new Set(),
): ReactNode {
  if (depth >= MAX_TREE_DEPTH) return null;
  return nodes.map((node) => {
    if (ancestors.has(node.id)) return null;
    const childNodes =
      depth + 1 < MAX_TREE_DEPTH && node.children && node.children.length > 0
        ? node.children.filter((child) => child.id !== node.id && !ancestors.has(child.id))
        : [];
    const hasChildren = childNodes.length > 0;
    const nextAncestors = hasChildren ? new Set([...ancestors, node.id]) : ancestors;
    return (
      <TreeItem key={node.id} value={node.id} disabled={node.disabled} className="yg-tree-item">
        <TreeItemLabel className="yg-tree-row">
          {hasChildren ? (
            <TreeItemIndicator className="yg-tree-chevron">
              <Icon name="next" size={14} />
            </TreeItemIndicator>
          ) : (
            <span className="yg-tree-spacer" aria-hidden="true" />
          )}
          <Icon
            name={node.icon ?? (hasChildren ? "folder" : "file")}
            size={14}
            className="yg-tree-icon"
          />
          <span className="yg-tree-label">{node.label}</span>
          {node.badge && <span className="yg-tree-badge">{node.badge}</span>}
        </TreeItemLabel>
        {hasChildren && (
          <TreeGroup className="yg-tree-group">
            {renderTreeNodes(childNodes, depth + 1, nextAncestors)}
          </TreeGroup>
        )}
      </TreeItem>
    );
  });
}

export function Tree({
  label,
  items,
  value,
  defaultValue,
  onValueChange,
  expanded,
  defaultExpanded,
  onExpandedChange,
  className,
}: {
  label: string;
  items: readonly TreeNode[];
  value?: string | null;
  defaultValue?: string;
  onValueChange?: (id: string | null) => void;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  className?: string;
}) {
  return (
    <SDKTree
      aria-label={label}
      className={cx("yg-tree", className)}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => {
        if (onValueChange) {
          onValueChange(Array.isArray(next) ? (next[0] ?? null) : (next ?? null));
        }
      }}
      expanded={expanded}
      defaultExpanded={defaultExpanded}
      onExpandedChange={(next) => onExpandedChange?.(next)}
    >
      {renderTreeNodes(items)}
    </SDKTree>
  );
}
