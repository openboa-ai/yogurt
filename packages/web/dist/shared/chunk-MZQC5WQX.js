"use client";
import {
  IconButton
} from "./chunk-OUHUHBEN.js";
import {
  InkArrival
} from "./chunk-XQIFJIKJ.js";
import {
  Icon,
  cssVars,
  cx
} from "./chunk-FLBH3ER4.js";

// packages/web/src/controls/feedback.tsx
import {
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
  Meter as SDKMeter
} from "@ui-sdk/react/meter";
import { Progress as SDKProgress } from "@ui-sdk/react/progress";
import {
  createToaster,
  Toast as SDKToast,
  ToastAction as SDKToastAction,
  ToastClose as SDKToastClose,
  ToastDescription as SDKToastDescription,
  ToastRegion as SDKToastRegion,
  ToastTitle as SDKToastTitle,
  toast
} from "@ui-sdk/react/toast";
import { useId, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var SKELETON_LINE_KEYS = [
  "skeleton-1",
  "skeleton-2",
  "skeleton-3",
  "skeleton-4",
  "skeleton-5",
  "skeleton-6",
  "skeleton-7",
  "skeleton-8"
];
var PROGRESS_SEGMENT_KEYS = Array.from({ length: 32 }, (_, n) => `segment-${n + 1}`);
function progressSegmentState(index, filled, count) {
  if (filled === 0 || index > filled - 1) return "empty";
  if (index < filled - 1 || filled === count) return "filled";
  return "active";
}
function Badge({
  children,
  tone = "neutral",
  variant = "soft",
  dot,
  className,
  ...props
}) {
  const isNumeric = typeof children === "number" || typeof children === "string" && /^\d+$/.test(children.trim());
  const showDot = dot ?? false;
  return /* @__PURE__ */ jsxs(
    "span",
    {
      ...props,
      className: cx("yg-badge", className),
      "data-tone": tone,
      "data-variant": variant,
      "data-dot": showDot ? "true" : void 0,
      "data-numeric": isNumeric ? "true" : void 0,
      children: [
        showDot && /* @__PURE__ */ jsx("span", { className: "yg-badge-dot", "aria-hidden": "true" }),
        children
      ]
    }
  );
}
function Status({
  children,
  tone = "neutral",
  pulse = false,
  dotOnly = false,
  label,
  className
}) {
  const visibleLabel = children ?? (dotOnly ? null : label);
  return /* @__PURE__ */ jsxs(
    "span",
    {
      className: cx("yg-status", className),
      "data-tone": tone,
      "data-pulse": pulse ? "true" : void 0,
      "data-dot-only": dotOnly ? "true" : void 0,
      role: "status",
      "aria-label": dotOnly ? label : void 0,
      children: [
        /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "yg-status-dot" }),
        !dotOnly && visibleLabel != null && (typeof visibleLabel === "string" ? /* @__PURE__ */ jsx(
          InkArrival,
          {
            inline: true,
            ownLiveRegion: true,
            className: "yg-status-label",
            active: true,
            skipInitial: true,
            triggerKey: visibleLabel,
            children: visibleLabel
          }
        ) : /* @__PURE__ */ jsx("span", { className: "yg-status-label", children: visibleLabel }))
      ]
    }
  );
}
function Notice({
  title,
  children,
  tone = "neutral",
  action,
  urgent = false,
  className
}) {
  return /* @__PURE__ */ jsxs("div", { className: cx("yg-notice", className), "data-tone": tone, role: urgent ? "alert" : "note", children: [
    /* @__PURE__ */ jsx(
      Icon,
      {
        name: tone === "danger" || tone === "warning" ? "alert" : tone === "success" ? "check-circle" : "info",
        size: 16
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "yg-notice-body", children: [
      /* @__PURE__ */ jsx("strong", { children: title }),
      children && /* @__PURE__ */ jsx("div", { children })
    ] }),
    action && /* @__PURE__ */ jsx("div", { className: "yg-notice-action", children: action })
  ] });
}
function Skeleton({
  label = "Loading",
  lines = 2,
  className
}) {
  const count = Number.isFinite(lines) ? Math.min(8, Math.max(1, Math.round(lines))) : 2;
  return /* @__PURE__ */ jsx("div", { role: "status", "aria-label": label, className: cx("yg-skeleton", className), children: SKELETON_LINE_KEYS.slice(0, count).map((lineKey) => /* @__PURE__ */ jsx("span", { "aria-hidden": "true" }, lineKey)) });
}
function Progress({
  label,
  value,
  max = 100,
  presentation = "bar",
  segments = 16,
  valueLabel,
  className
}) {
  const progressId = useId();
  const limit = Number.isFinite(max) ? Math.max(1, max) : 100;
  const current = value !== void 0 && Number.isFinite(value) ? Math.min(limit, Math.max(0, value)) : void 0;
  const completion = current === void 0 ? void 0 : current / limit;
  const count = Number.isFinite(segments) ? Math.min(32, Math.max(4, Math.round(segments))) : 16;
  const rounded = (units) => current === limit ? units : Math.min(units - 1, Math.round((completion ?? 0) * units));
  const filled = rounded(count);
  const trackKey = completion === void 0 ? "pending" : "measured";
  return /* @__PURE__ */ jsxs(
    "label",
    {
      htmlFor: progressId,
      className: cx("yg-progress", className),
      "data-presentation": presentation,
      children: [
        /* @__PURE__ */ jsxs("span", { children: [
          /* @__PURE__ */ jsx("span", { className: "yg-progress-label", children: label }),
          (valueLabel !== void 0 || completion !== void 0) && /* @__PURE__ */ jsx("span", { className: "yg-meta", "aria-hidden": "true", children: valueLabel ?? `${rounded(100)}%` })
        ] }),
        /* @__PURE__ */ jsx(
          SDKProgress,
          {
            value: current ?? null,
            max: limit,
            render: (props) => /* @__PURE__ */ jsx("progress", { ...props, id: progressId, value: current, max: limit })
          }
        ),
        presentation === "segmented" ? /* @__PURE__ */ jsx(
          "span",
          {
            className: "yg-progress-segments",
            "aria-hidden": "true",
            style: cssVars({
              "--yg-progress-segments": count,
              "--yg-progress-completion": filled / count
            }),
            children: PROGRESS_SEGMENT_KEYS.slice(0, count).map((segKey, index) => /* @__PURE__ */ jsx(
              "span",
              {
                className: "yg-progress-segment",
                style: cssVars({ "--yg-progress-index": index }),
                "data-state": progressSegmentState(index, filled, count)
              },
              segKey
            ))
          },
          trackKey
        ) : /* @__PURE__ */ jsx(
          "span",
          {
            className: "yg-progress-track",
            "aria-hidden": "true",
            style: cssVars({ "--yg-progress-completion": completion }),
            children: /* @__PURE__ */ jsx("span", {})
          },
          trackKey
        )
      ]
    }
  );
}
function computeMeterBreakdown(categories, known, clamped, capacity) {
  const breakdown = categories.filter((c) => Number.isFinite(c.amount) && c.amount > 0);
  const total = breakdown.reduce((sum, item) => sum + item.amount, 0);
  const finiteTotal = Number.isFinite(total);
  const exceedsUsed = !finiteTotal || total > clamped;
  const bars = breakdown.map(
    (category, index) => {
      let fraction = 0;
      if (known && clamped > 0) {
        if (exceedsUsed) {
          fraction = finiteTotal ? category.amount / total * (clamped / capacity) : 0;
        } else {
          fraction = category.amount / capacity;
        }
      }
      return { id: category.id, fraction, tone: index % 4 };
    }
  );
  const remaining = !known || !finiteTotal || total >= clamped ? 0 : clamped - total;
  if (remaining > 0) bars.push({ fraction: remaining / capacity });
  return { breakdown, bars };
}
function Meter({
  label,
  used,
  capacity,
  unit = "%",
  categories = [],
  className
}) {
  const id = useId();
  const [expanded, setExpanded] = useState(null);
  const known = Number.isFinite(used) && Number.isFinite(capacity) && capacity > 0 && used >= 0;
  const clamped = known ? Math.min(used, capacity) : 0;
  const ratio = known ? clamped / capacity : 0;
  const { breakdown, bars } = computeMeterBreakdown(categories, known, clamped, capacity);
  const highlighted = bars.some((bar) => bar.id === expanded && bar.fraction > 0);
  return /* @__PURE__ */ jsx(
    "section",
    {
      className: cx("yg-storage-meter", className),
      "data-full": ratio >= 1 || void 0,
      "aria-labelledby": id,
      children: known ? /* @__PURE__ */ jsxs(
        SDKMeter,
        {
          value: clamped,
          min: 0,
          max: capacity,
          "aria-valuetext": `${used} of ${capacity} ${unit} used`,
          children: [
            /* @__PURE__ */ jsxs("div", { className: "yg-storage-head", children: [
              /* @__PURE__ */ jsx(MeterLabel, { id, className: "yg-storage-heading", children: label }),
              /* @__PURE__ */ jsx(MeterValue, { className: "yg-storage-amount", children: () => /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx("strong", { className: "yg-storage-count", children: used }),
                /* @__PURE__ */ jsx("b", { children: unit }),
                /* @__PURE__ */ jsxs("span", { children: [
                  "of ",
                  capacity,
                  " ",
                  unit
                ] })
              ] }) })
            ] }),
            breakdown.length > 0 ? /* @__PURE__ */ jsx(MeterTrack, { className: "yg-storage-bar", "data-highlight": highlighted || void 0, children: bars.map(({ id: categoryId, fraction, tone }, idx) => /* @__PURE__ */ jsx(
              "span",
              {
                "data-tone": tone,
                "data-selected": categoryId === expanded || void 0,
                style: cssVars({ "--yg-storage-size": `${fraction * 100}%` })
              },
              categoryId ?? `rem-${idx}`
            )) }) : /* @__PURE__ */ jsx(MeterTrack, { className: "yg-storage-bar", children: /* @__PURE__ */ jsx(MeterIndicator, { className: "yg-storage-indicator" }) }),
            breakdown.length > 0 && /* @__PURE__ */ jsx("ul", { className: "yg-storage-categories", children: breakdown.map((category, index) => {
              const opened = expanded === category.id;
              const detailId = `${id}-category-${index}`;
              return /* @__PURE__ */ jsxs("li", { "data-open": opened || void 0, children: [
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => setExpanded(opened ? null : category.id),
                    "aria-expanded": category.detail ? opened : void 0,
                    "aria-pressed": category.detail ? void 0 : opened,
                    "aria-controls": category.detail ? detailId : void 0,
                    children: [
                      /* @__PURE__ */ jsx("span", { className: "yg-storage-dot", "data-tone": index % 4, "aria-hidden": "true" }),
                      /* @__PURE__ */ jsx("span", { children: category.label }),
                      /* @__PURE__ */ jsxs("span", { className: "yg-storage-category-amount", children: [
                        category.amount,
                        " ",
                        unit
                      ] })
                    ]
                  }
                ),
                category.detail && /* @__PURE__ */ jsx("div", { className: "yg-storage-reveal", id: detailId, inert: !opened, children: /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(InkArrival, { active: opened, className: "yg-storage-category-detail", children: category.detail }) }) })
              ] }, category.id);
            }) })
          ]
        }
      ) : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("strong", { id, className: "yg-storage-heading", children: label }),
        /* @__PURE__ */ jsx("span", { className: "yg-help", children: "Capacity unavailable" })
      ] })
    }
  );
}
function Toast({
  message,
  onDismiss,
  tone = "neutral"
}) {
  return /* @__PURE__ */ jsxs("div", { className: "yg-toast", "data-tone": tone !== "neutral" ? tone : void 0, children: [
    /* @__PURE__ */ jsx("span", { className: "yg-toast-body", role: "status", children: message }),
    /* @__PURE__ */ jsx(IconButton, { label: "Dismiss notification", icon: "close", size: "compact", onClick: onDismiss })
  ] });
}
function ToastViewport({
  toaster,
  label = "Notifications",
  className
}) {
  return /* @__PURE__ */ jsx(
    SDKToastRegion,
    {
      toaster,
      "aria-label": label,
      className: cx("yg-toast-viewport", className),
      children: () => /* @__PURE__ */ jsxs(SDKToast, { className: "yg-toast yg-sdk-toast", children: [
        /* @__PURE__ */ jsxs(InkArrival, { active: true, className: "yg-toast-body", children: [
          /* @__PURE__ */ jsx(SDKToastTitle, { className: "yg-toast-title" }),
          /* @__PURE__ */ jsx(SDKToastDescription, { className: "yg-toast-desc" })
        ] }),
        /* @__PURE__ */ jsx(SDKToastAction, { className: "yg-button", "data-emphasis": "soft", "data-control-size": "compact" }),
        /* @__PURE__ */ jsx(
          SDKToastClose,
          {
            className: "yg-button yg-icon-button",
            "data-emphasis": "quiet",
            "data-control-size": "compact",
            "aria-label": "Dismiss notification",
            children: /* @__PURE__ */ jsx(Icon, { name: "close", size: 14 })
          }
        )
      ] })
    }
  );
}

export {
  createToaster,
  toast,
  Badge,
  Status,
  Notice,
  Skeleton,
  Progress,
  Meter,
  Toast,
  ToastViewport
};
