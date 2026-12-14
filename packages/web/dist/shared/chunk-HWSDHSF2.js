"use client";
import {
  cx
} from "./chunk-FLBH3ER4.js";

// packages/web/src/controls/kinetic-glyph.tsx
import { jsx, jsxs } from "react/jsx-runtime";
function KineticGlyph({
  variant,
  active = false,
  size = 14,
  tone = "neutral",
  label,
  className
}) {
  const decorative = !label;
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      className: cx("yg-kinetic-glyph", className),
      viewBox: "0 0 16 16",
      width: size,
      height: size,
      fill: "none",
      "data-variant": variant,
      "data-tone": tone,
      "data-active": active || void 0,
      role: decorative ? void 0 : "img",
      "aria-hidden": decorative || void 0,
      "aria-label": label,
      children: [
        (variant === "plus" || variant === "minus" || variant === "cross") && /* @__PURE__ */ jsxs("g", { className: "yg-kg-cross-group", children: [
          /* @__PURE__ */ jsx(
            "line",
            {
              className: "yg-kg-bar-h",
              x1: "3",
              y1: "8",
              x2: "13",
              y2: "8",
              stroke: "currentColor",
              strokeWidth: "1.6",
              strokeLinecap: "butt"
            }
          ),
          /* @__PURE__ */ jsx(
            "line",
            {
              className: "yg-kg-bar-v",
              x1: "8",
              y1: "3",
              x2: "8",
              y2: "13",
              stroke: "currentColor",
              strokeWidth: "1.6",
              strokeLinecap: "butt"
            }
          )
        ] }),
        (variant === "asterisk" || variant === "equals") && /* @__PURE__ */ jsxs("g", { className: "yg-kg-receipt-group", children: [
          /* @__PURE__ */ jsx(
            "line",
            {
              className: "yg-kg-arm-a",
              x1: "3",
              y1: "8",
              x2: "13",
              y2: "8",
              stroke: "currentColor",
              strokeWidth: "1.6",
              strokeLinecap: "butt"
            }
          ),
          /* @__PURE__ */ jsx(
            "line",
            {
              className: "yg-kg-arm-b",
              x1: "3",
              y1: "8",
              x2: "13",
              y2: "8",
              stroke: "currentColor",
              strokeWidth: "1.6",
              strokeLinecap: "butt"
            }
          ),
          /* @__PURE__ */ jsx(
            "line",
            {
              className: "yg-kg-arm-c",
              x1: "3",
              y1: "8",
              x2: "13",
              y2: "8",
              stroke: "currentColor",
              strokeWidth: "1.6",
              strokeLinecap: "butt"
            }
          )
        ] }),
        variant === "dot" && /* @__PURE__ */ jsx("circle", { className: "yg-kg-dot", cx: "8", cy: "8", r: "2.75", fill: "currentColor" }),
        variant === "one" && /* @__PURE__ */ jsx(
          "path",
          {
            className: "yg-kg-bit",
            d: "M6.2 4.6L8.4 3.2V12.8M5.8 12.8H11",
            stroke: "currentColor",
            strokeWidth: "1.6",
            strokeLinecap: "butt",
            strokeLinejoin: "miter"
          }
        ),
        variant === "zero" && /* @__PURE__ */ jsx(
          "rect",
          {
            className: "yg-kg-bit",
            x: "4.5",
            y: "3.4",
            width: "7",
            height: "9.2",
            rx: "2.6",
            stroke: "currentColor",
            strokeWidth: "1.6"
          }
        )
      ]
    }
  );
}

export {
  KineticGlyph
};
