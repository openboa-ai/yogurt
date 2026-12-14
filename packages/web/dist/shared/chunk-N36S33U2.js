"use client";
import {
  AgentAvatar
} from "./chunk-TZIINXWC.js";

// packages/web/src/patterns/orchestration-shared.tsx
import { jsx, jsxs } from "react/jsx-runtime";
function AgentNodeMark({
  agent = "arch-sage",
  color,
  state = "ready",
  size = 40,
  animated = true,
  isBoard = false,
  label = ""
}) {
  if (isBoard) {
    const boardSvg = /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 36 36", width: size, height: size, "aria-hidden": "true", children: [
      /* @__PURE__ */ jsx(
        "rect",
        {
          x: "4",
          y: "4",
          width: "28",
          height: "28",
          rx: "8",
          fill: "none",
          stroke: "currentColor",
          strokeWidth: "1.3",
          strokeDasharray: "3 2.5"
        }
      ),
      /* @__PURE__ */ jsx("circle", { cx: "18", cy: "18", r: "4", fill: "currentColor" })
    ] });
    if (label) {
      return /* @__PURE__ */ jsx("span", { className: "yg-board-marker", role: "img", "aria-label": label, children: boardSvg });
    }
    return /* @__PURE__ */ jsx("span", { className: "yg-board-marker", "aria-hidden": "true", children: boardSvg });
  }
  return /* @__PURE__ */ jsx(
    AgentAvatar,
    {
      agent,
      color,
      state,
      size,
      animated,
      label
    }
  );
}
function StackedLinks({
  ids,
  edges,
  edgeClass,
  focused,
  highlight
}) {
  if (!edges.length || !ids.length) return null;
  const rows = new Map(ids.map((id, i) => [id, i + 0.5]));
  return /* @__PURE__ */ jsx(
    "svg",
    {
      className: "yg-stacked-links",
      viewBox: `0 0 24 ${ids.length}`,
      preserveAspectRatio: "none",
      "aria-hidden": "true",
      children: edges.map((edge) => {
        const from = rows.get(edge.from);
        const to = rows.get(edge.to);
        if (from === void 0 || to === void 0) return null;
        const x = Math.max(1, 17 - Math.abs(from - to) * 5);
        const active = highlight(edge);
        return /* @__PURE__ */ jsx(
          "path",
          {
            className: edgeClass,
            "data-kind": edge.kind,
            "data-highlighted": active,
            "data-active": active,
            "data-dimmed": focused && !active,
            vectorEffect: "non-scaling-stroke",
            d: `M 24 ${from} C ${x} ${from}, ${x} ${to}, 24 ${to}`
          },
          edge.id
        );
      })
    }
  );
}

export {
  AgentNodeMark,
  StackedLinks
};
