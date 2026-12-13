"use client";
import {
  AgentNodeMark
} from "./chunk-HGC2LKGF.js";

// packages/web/src/patterns/agent-relay.tsx
import { jsx, jsxs } from "react/jsx-runtime";
function AgentRelay({
  steps,
  size = "md",
  label = "Agent handoff chain",
  onSelectStep,
  className = ""
}) {
  if (steps.length === 0) return null;
  const glyphSize = size === "sm" ? 28 : 34;
  return /* @__PURE__ */ jsx("section", { className: `yg-agent-relay ${className}`.trim(), "data-size": size, "aria-label": label, children: steps.map((step, idx) => {
    const clickable = Boolean(onSelectStep && !step.isBoard);
    return /* @__PURE__ */ jsxs("div", { className: "yg-relay-segment", children: [
      idx > 0 && /* @__PURE__ */ jsxs(
        "div",
        {
          className: "yg-relay-link",
          "data-active": step.edgeActive ? "true" : "false",
          "aria-hidden": "true",
          children: [
            step.edgeLabel && /* @__PURE__ */ jsx("span", { className: "yg-relay-edge-cap", children: step.edgeLabel }),
            /* @__PURE__ */ jsxs(
              "svg",
              {
                className: "yg-relay-svg",
                viewBox: "0 0 104 18",
                preserveAspectRatio: "none",
                "aria-hidden": "true",
                children: [
                  /* @__PURE__ */ jsx(
                    "path",
                    {
                      d: "M 2 9 C 30 9, 68 9, 96 9",
                      className: "yg-relay-filament",
                      "data-active": step.edgeActive ? "true" : "false"
                    }
                  ),
                  /* @__PURE__ */ jsx("path", { d: "M 91 5.5 L 98 9 L 91 12.5", className: "yg-relay-arrow" }),
                  step.edgeActive && /* @__PURE__ */ jsx("circle", { r: "2.2", cy: "9", cx: "12", className: "yg-relay-bead" })
                ]
              }
            )
          ]
        }
      ),
      clickable ? /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          className: "yg-relay-node yg-relay-node-btn",
          onClick: (e) => {
            e.stopPropagation();
            onSelectStep?.(step);
          },
          children: [
            /* @__PURE__ */ jsx(
              AgentNodeMark,
              {
                agent: step.agent,
                color: step.color,
                state: step.state,
                size: glyphSize
              }
            ),
            /* @__PURE__ */ jsxs("span", { className: "yg-relay-node-meta", children: [
              /* @__PURE__ */ jsx("span", { className: "yg-relay-node-name", children: step.name }),
              step.caption && /* @__PURE__ */ jsx("span", { className: "yg-relay-node-cap", children: step.caption })
            ] })
          ]
        }
      ) : /* @__PURE__ */ jsxs("div", { className: "yg-relay-node", "data-board": step.isBoard ? "true" : "false", children: [
        /* @__PURE__ */ jsx(
          AgentNodeMark,
          {
            agent: step.agent,
            color: step.color,
            state: step.state,
            isBoard: step.isBoard,
            size: glyphSize
          }
        ),
        /* @__PURE__ */ jsxs("span", { className: "yg-relay-node-meta", children: [
          /* @__PURE__ */ jsx("span", { className: "yg-relay-node-name", children: step.name }),
          step.caption && /* @__PURE__ */ jsx("span", { className: "yg-relay-node-cap", children: step.caption })
        ] })
      ] })
    ] }, step.id);
  }) });
}

export {
  AgentRelay
};
