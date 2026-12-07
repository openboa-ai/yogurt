"use client";
import {
  Icon,
  cx
} from "./chunk-JVQ4C7XV.js";

// packages/web/src/patterns/motion-status.tsx
import {
  Popover as SDKPopover,
  PopoverContent,
  PopoverTrigger
} from "@ui-sdk/react/popover";
import { jsx, jsxs } from "react/jsx-runtime";
function ActivityIsland({
  label,
  summary,
  children,
  compact = false,
  tone = "neutral",
  pulse = false,
  open,
  defaultOpen,
  onOpenChange,
  side = "bottom",
  align = "center",
  className
}) {
  return /* @__PURE__ */ jsxs(
    SDKPopover,
    {
      open,
      defaultOpen,
      onOpenChange: (next) => onOpenChange?.(next),
      children: [
        /* @__PURE__ */ jsxs(
          PopoverTrigger,
          {
            className: cx("yg-activity-island-trigger", className),
            "data-compact": compact || void 0,
            "data-tone": tone !== "neutral" ? tone : void 0,
            "aria-label": `${label}: ${summary}`,
            children: [
              /* @__PURE__ */ jsx(
                "span",
                {
                  className: "yg-status",
                  "data-tone": tone,
                  "data-pulse": pulse ? "true" : void 0,
                  "data-dot-only": "true",
                  "aria-hidden": "true",
                  children: /* @__PURE__ */ jsx("span", { className: "yg-status-dot" })
                }
              ),
              /* @__PURE__ */ jsx("span", { className: "yg-island-label", children: label }),
              /* @__PURE__ */ jsx("span", { className: "yg-island-summary", children: summary }),
              /* @__PURE__ */ jsx(Icon, { name: "down", size: 14, className: "yg-island-chevron" })
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          PopoverContent,
          {
            side,
            align,
            sideOffset: 8,
            collisionPadding: 8,
            className: "yg-popover yg-activity-island-panel",
            "data-compact": compact || void 0,
            "aria-label": label,
            render: (props, state) => /* @__PURE__ */ jsx(
              "div",
              {
                ...props,
                role: "dialog",
                "aria-label": label,
                "aria-hidden": !state.open || void 0,
                inert: !state.open
              }
            ),
            children: /* @__PURE__ */ jsx("div", { className: "yg-island-content", children })
          }
        )
      ]
    }
  );
}

export {
  ActivityIsland
};
