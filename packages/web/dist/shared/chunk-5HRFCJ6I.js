"use client";
import {
  Badge
} from "./chunk-36IFWUXA.js";
import {
  CopyButton
} from "./chunk-EKDQ5OA4.js";
import {
  Heading,
  Icon,
  cssVars,
  cx
} from "./chunk-XS6O3APU.js";

// packages/web/src/patterns/editorial.tsx
import { AvatarFallback, AvatarImage, Avatar as SDKAvatar } from "@ui-sdk/react/avatar";
import { useId, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function normalizeCardDensity(density) {
  if (density === "compact") return "compact";
  if (density === "comfortable" || density === "spacious") return "spacious";
  return "regular";
}
function Card({
  title,
  description,
  headerAction,
  children,
  action,
  density = "default",
  variant = "raised",
  className,
  "data-state": dataState
}) {
  const hasHeader = Boolean(title || description || headerAction);
  return /* @__PURE__ */ jsxs(
    "section",
    {
      className: cx("yg-card", className),
      "data-density": normalizeCardDensity(density),
      "data-variant": variant,
      "data-state": dataState,
      children: [
        hasHeader && /* @__PURE__ */ jsxs("header", { className: "yg-card-header", children: [
          /* @__PURE__ */ jsxs("div", { className: "yg-card-header-copy", children: [
            title && /* @__PURE__ */ jsx(Heading, { level: 3, children: title }),
            description && /* @__PURE__ */ jsx("p", { className: "yg-help", children: description })
          ] }),
          headerAction && /* @__PURE__ */ jsx("div", { className: "yg-card-header-action", children: headerAction })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "yg-card-body", children }),
        action && /* @__PURE__ */ jsx("footer", { className: "yg-card-footer", children: action })
      ]
    }
  );
}
function GridList({
  label,
  items,
  minWidth = 128
}) {
  return /* @__PURE__ */ jsx(
    "ul",
    {
      className: "yg-grid-list",
      "aria-label": label,
      style: cssVars({ "--yg-cell": `${Math.max(1, minWidth)}px` }),
      children: items.map((item) => /* @__PURE__ */ jsx("li", { children: item.content }, item.id))
    }
  );
}
function ListHeader({
  title,
  detail,
  action
}) {
  return /* @__PURE__ */ jsxs("header", { className: "yg-section-line", children: [
    /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx(Heading, { level: 3, children: title }),
      detail && /* @__PURE__ */ jsx("span", { className: "yg-help", children: detail })
    ] }),
    action
  ] });
}
function PageHeader({
  title,
  detail,
  eyebrow,
  subtitle,
  leading,
  action,
  featured = false,
  className
}) {
  return /* @__PURE__ */ jsxs(
    "header",
    {
      className: cx("yg-section-line", "yg-page-header", className),
      "data-featured": featured || void 0,
      children: [
        /* @__PURE__ */ jsxs("div", { children: [
          eyebrow && /* @__PURE__ */ jsx("p", { className: "yg-meta", children: eyebrow }),
          /* @__PURE__ */ jsxs("div", { className: "yg-page-header-title", children: [
            leading,
            /* @__PURE__ */ jsx(Heading, { level: 1, tabIndex: -1, children: title })
          ] }),
          subtitle && /* @__PURE__ */ jsx("p", { className: "yg-page-header-subtitle", children: subtitle }),
          detail && /* @__PURE__ */ jsx("p", { className: "yg-page-header-detail", children: detail })
        ] }),
        action && /* @__PURE__ */ jsx("div", { className: "yg-page-header-actions", children: action })
      ]
    }
  );
}
function Spinner({ label = "Loading" }) {
  return /* @__PURE__ */ jsx("span", { className: "yg-loading", role: "status", "aria-label": label, children: /* @__PURE__ */ jsx("span", { className: "yg-spinner", "aria-hidden": "true" }) });
}
var avatarSizes = { compact: 26, regular: 36, large: 44 };
function Avatar({
  label,
  src,
  size = 36
}) {
  const [prevSrc, setPrevSrc] = useState(src);
  const [broken, setBroken] = useState(false);
  if (src !== prevSrc) {
    setPrevSrc(src);
    setBroken(false);
  }
  const px = typeof size === "number" ? size : avatarSizes[size];
  const initials = label.trim().split(/\s+/).slice(0, 2).map((s) => Array.from(s)[0]).join("").toUpperCase();
  return /* @__PURE__ */ jsxs(
    SDKAvatar,
    {
      role: "img",
      "aria-label": label,
      className: "yg-avatar",
      style: cssVars({ "--yg-avatar-size": `${px}px` }),
      children: [
        src && !broken && /* @__PURE__ */ jsx(AvatarImage, { src, alt: "", onError: () => setBroken(true) }),
        /* @__PURE__ */ jsx(AvatarFallback, { "aria-hidden": "true", children: initials })
      ]
    }
  );
}
function CodeBlock({
  code,
  language,
  onCopy
}) {
  return /* @__PURE__ */ jsxs("section", { className: "yg-code", "aria-label": `${language} code`, children: [
    /* @__PURE__ */ jsxs("header", { children: [
      /* @__PURE__ */ jsx("span", { children: language }),
      /* @__PURE__ */ jsx(CopyButton, { value: code, onCopy, presentation: "quiet", errorLabel: "Copy failed" })
    ] }),
    /* @__PURE__ */ jsx("pre", { tabIndex: 0, children: /* @__PURE__ */ jsx("code", { children: code }) })
  ] });
}
var traceStateMeta = {
  working: { label: "Running", tone: "brand" },
  complete: { label: "Done", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  flagged: { label: "Flagged", tone: "warning" }
};
function Trace({ label, events }) {
  const id = useId();
  return /* @__PURE__ */ jsxs("section", { className: "yg-trace", "aria-labelledby": id, children: [
    /* @__PURE__ */ jsxs("div", { className: "yg-trace-header", children: [
      /* @__PURE__ */ jsx(Heading, { id, level: 4, children: label }),
      /* @__PURE__ */ jsxs("span", { className: "yg-trace-count", children: [
        events.length,
        " ",
        events.length === 1 ? "step" : "steps"
      ] })
    ] }),
    /* @__PURE__ */ jsx("ol", { children: events.map((e, i) => {
      const state = e.state && traceStateMeta[e.state];
      const stepIndex = e.index ?? String(i + 1).padStart(2, "0");
      return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("details", { children: [
        /* @__PURE__ */ jsxs("summary", { children: [
          /* @__PURE__ */ jsx("span", { className: "yg-trace-index", children: stepIndex }),
          /* @__PURE__ */ jsx("span", { className: "yg-trace-title", children: e.title }),
          e.latency && /* @__PURE__ */ jsx("span", { className: "yg-trace-latency", children: e.latency }),
          state && /* @__PURE__ */ jsx(Badge, { tone: state.tone, children: state.label }),
          /* @__PURE__ */ jsx(Icon, { name: "down", size: 14 })
        ] }),
        /* @__PURE__ */ jsx("div", { children: e.detail })
      ] }) }, e.id);
    }) })
  ] });
}

export {
  Card,
  GridList,
  ListHeader,
  PageHeader,
  Spinner,
  Avatar,
  CodeBlock,
  Trace
};
