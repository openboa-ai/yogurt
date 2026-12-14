"use client";
import {
  resolveRovingIndex
} from "./chunk-IMUBMOXD.js";
import {
  useSpringCssVar
} from "./chunk-JIRAHYLO.js";
import {
  Button
} from "./chunk-OUHUHBEN.js";
import {
  InkArrival
} from "./chunk-XQIFJIKJ.js";
import {
  Icon,
  SPRING_PRESETS,
  SWEEP_STEP_MS,
  advanceSprings,
  cssVars,
  cx,
  motionCell,
  snap,
  springPreset
} from "./chunk-FLBH3ER4.js";

// packages/web/src/controls/coordinate-rail.tsx
import {
  SegmentedControl as SDKSegmentedControl,
  SegmentedControlItem as SDKSegmentedControlItem
} from "@ui-sdk/react/segmented-control";
import { useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function resolveRailEdgeKey(event) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return null;
  if (event.key === "Home") return "first";
  if (event.key === "End") return "last";
  return null;
}
function CoordinateRail({
  label,
  options,
  value,
  onValueChange,
  disabled = false,
  name,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  fullWidth = false,
  className
}) {
  const railRef = useRef(null);
  const selectedIndex = options.findIndex((item) => item.id === value);
  const activeIndex = Math.max(0, selectedIndex);
  useSpringCssVar(railRef, "--yg-rail-x", activeIndex);
  function findEdgeOption(edge) {
    if (disabled || !options.length) return null;
    const step = edge === "first" ? 1 : -1;
    const start = edge === "first" ? 0 : options.length - 1;
    for (let i = start; i >= 0 && i < options.length; i += step) {
      const candidate = options[i];
      if (candidate && !candidate.disabled) return { index: i, id: candidate.id };
    }
    return null;
  }
  function handleEdgeKey(event) {
    if (disabled) return false;
    const edge = resolveRailEdgeKey(event);
    const edgeTarget = edge ? findEdgeOption(edge) : null;
    if (!edgeTarget) return false;
    event.preventDefault();
    if (edgeTarget.id !== value) onValueChange(edgeTarget.id);
    railRef.current?.querySelectorAll('[role="radio"]').item(edgeTarget.index)?.focus();
    return true;
  }
  return /* @__PURE__ */ jsxs(
    SDKSegmentedControl,
    {
      ref: railRef,
      "aria-label": label,
      "aria-invalid": ariaInvalid || void 0,
      "aria-describedby": ariaDescribedBy,
      name,
      value,
      disabled,
      loop: true,
      onValueChange: (next) => {
        if (!disabled && next) onValueChange(next);
      },
      className: cx("yg-coordinate-rail", className),
      "data-full": fullWidth || void 0,
      "data-disabled": disabled || void 0,
      "data-invalid": ariaInvalid || void 0,
      style: cssVars({
        "--yg-rail-count": Math.max(1, options.length),
        "--yg-rail-index": activeIndex
      }),
      children: [
        /* @__PURE__ */ jsx("span", { className: "yg-coordinate-rail-carriage", "aria-hidden": "true" }),
        options.map((option, index) => {
          const selected = option.id === value;
          const itemDisabled = Boolean(disabled || option.disabled);
          const code = option.index === void 0 ? String(index + 1).padStart(2, "0") : option.index;
          return /* @__PURE__ */ jsx(
            SDKSegmentedControlItem,
            {
              value: option.id,
              disabled: itemDisabled,
              render: (itemProps) => {
                const {
                  onKeyDown: sdkOnKeyDown,
                  className: sdkClassName,
                  ...restItemProps
                } = itemProps;
                return /* @__PURE__ */ jsxs(
                  "button",
                  {
                    ...restItemProps,
                    type: "button",
                    className: cx("yg-coordinate-rail-item", sdkClassName),
                    disabled: itemDisabled,
                    tabIndex: itemProps.tabIndex ?? -1,
                    "data-selected": selected || void 0,
                    onKeyDown: (event) => {
                      if (handleEdgeKey(event)) return;
                      sdkOnKeyDown?.(event);
                    },
                    children: [
                      code && /* @__PURE__ */ jsx("span", { className: "yg-coordinate-rail-index", children: code }),
                      /* @__PURE__ */ jsx("span", { className: "yg-coordinate-rail-label", children: option.label })
                    ]
                  }
                );
              }
            },
            option.id
          );
        })
      ]
    }
  );
}

// packages/web/src/controls/navigation.tsx
import {
  PaginationNext,
  PaginationPrevious,
  Pagination as SDKPagination
} from "@ui-sdk/react/pagination";
import {
  SegmentedControl as SDKSegment,
  SegmentedControlIndicator,
  SegmentedControlItem
} from "@ui-sdk/react/segmented-control";
import { Tabs as SDKTabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { useId, useLayoutEffect, useRef as useRef2 } from "react";

// packages/web/src/controls/tab-motion.ts
function animateTabMarker(marker, group, profile) {
  const dock = profile === "dock";
  const left = springPreset(0, dock ? "smooth" : "snappy");
  const edge = springPreset(0, dock ? "smooth" : "gentle");
  const sides = [left, edge];
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  let active = null;
  let observedTab = null;
  let frame = 0;
  let last = 0;
  let y = 0;
  let disposed = false;
  function measure() {
    if (!active) return;
    left.target = active.offsetLeft;
    edge.target = active.offsetLeft + active.offsetWidth;
    y = active.offsetTop;
    marker.style.setProperty("--yg-selection-height", `${active.offsetHeight}px`);
    marker.style.setProperty("--yg-selection-y", `${y}px`);
  }
  function paintMarker() {
    marker.style.setProperty("--yg-selection-x", `${left.position}px`);
    const width = edge.position - left.position;
    marker.style.setProperty("--yg-selection-width", `${Math.max(0, width)}px`);
    if (profile !== "pill") return;
    const cell = motionCell.detail;
    const limit = Math.min(8, Math.max(0, Math.floor(width / (2 * cell))));
    const depth = (velocity) => Math.min(limit, Math.round(Math.abs(velocity) * SWEEP_STEP_MS / (1e3 * cell))) * cell;
    marker.style.setProperty("--yg-edge-left", `${depth(left.velocity)}px`);
    marker.style.setProperty("--yg-edge-right", `${depth(edge.velocity)}px`);
  }
  function tick(now) {
    const elapsed = (now - last) / 1e3;
    last = now;
    const tolerance = 0.25 / Math.max(1, window.devicePixelRatio);
    const moving = advanceSprings(sides, elapsed) && sides.some(
      (side) => Math.hypot(side.position - side.target, side.velocity / Math.sqrt(side.stiffness)) > tolerance
    );
    if (!moving) {
      syncAnimation(true);
      return;
    }
    paintMarker();
    frame = requestAnimationFrame(tick);
  }
  function clearActive() {
    cancelAnimationFrame(frame);
    frame = 0;
    active = null;
    if (observedTab) {
      size.unobserve(observedTab);
      observedTab = null;
    }
    marker.removeAttribute("data-ready");
    marker.removeAttribute("data-moving");
  }
  function observeTab(next) {
    if (observedTab === next) return;
    if (observedTab) size.unobserve(observedTab);
    size.observe(next);
    observedTab = next;
  }
  function configureSprings(direction) {
    const lead = direction ? edge : left;
    const trail = direction ? left : edge;
    lead.stiffness = SPRING_PRESETS.snappy.stiffness;
    lead.damping = SPRING_PRESETS.snappy.damping;
    trail.stiffness = SPRING_PRESETS.gentle.stiffness;
    trail.damping = SPRING_PRESETS.gentle.damping;
  }
  function syncAnimation(shouldSnap) {
    marker.setAttribute("data-ready", "");
    if (shouldSnap) {
      marker.removeAttribute("data-moving");
      snap(left, left.target);
      snap(edge, edge.target);
      paintMarker();
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (!frame) {
      if (profile === "pill") marker.setAttribute("data-moving", "");
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function refresh() {
    if (disposed) return;
    const next = group.querySelector(':scope > button[aria-selected="true"]');
    if (!next?.offsetWidth) {
      clearActive();
      return;
    }
    const prev = active;
    const changed = next !== prev;
    const previousRow = y;
    const direction = next.offsetLeft >= left.position;
    active = next;
    observeTab(next);
    measure();
    if (!dock && changed) configureSprings(direction);
    syncAnimation(media.matches || !prev || !changed && !frame || previousRow !== y);
  }
  const mutations = new MutationObserver(refresh);
  mutations.observe(group, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["aria-selected", "dir"]
  });
  for (let parent = group.parentElement; parent; parent = parent.parentElement) {
    mutations.observe(parent, { attributeFilter: ["dir"] });
  }
  const size = new ResizeObserver(refresh);
  size.observe(group);
  media.addEventListener("change", refresh);
  void group.ownerDocument.fonts?.ready.then(refresh, () => void 0);
  refresh();
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    mutations.disconnect();
    size.disconnect();
    media.removeEventListener("change", refresh);
  };
}

// packages/web/src/controls/navigation.tsx
import { Fragment, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function resolveSafeRel(target, rel) {
  if (target?.toLowerCase() !== "_blank") return rel;
  const tokens = [];
  const seen = /* @__PURE__ */ new Set();
  for (const token of (rel ?? "").split(/\s+/).filter(Boolean)) {
    const key = token.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      tokens.push(token);
    }
  }
  for (const required of ["noopener", "noreferrer"]) {
    if (!seen.has(required)) {
      seen.add(required);
      tokens.push(required);
    }
  }
  return tokens.join(" ");
}
function Link({
  emphasis,
  tone,
  size = "regular",
  className,
  children,
  rel,
  target,
  ...props
}) {
  const safeRel = resolveSafeRel(target, rel);
  if (emphasis) {
    return /* @__PURE__ */ jsx2(
      "a",
      {
        ...props,
        target,
        rel: safeRel,
        className: cx("yg-button", "yg-action-link", className),
        "data-emphasis": emphasis,
        "data-tone": tone,
        "data-control-size": size,
        children: /* @__PURE__ */ jsx2("span", { className: "yg-button-label", children })
      }
    );
  }
  return /* @__PURE__ */ jsx2("a", { ...props, target, rel: safeRel, className: cx("yg-link", className), children });
}
function Breadcrumb({
  items,
  label = "Breadcrumb"
}) {
  return /* @__PURE__ */ jsx2("nav", { "aria-label": label, className: "yg-breadcrumb", children: /* @__PURE__ */ jsx2("ol", { children: items.map((item, i) => /* @__PURE__ */ jsxs2("li", { children: [
    i > 0 && /* @__PURE__ */ jsx2(Icon, { name: "next", size: 14 }),
    i === items.length - 1 ? /* @__PURE__ */ jsx2("span", { "aria-current": "page", children: item.label }) : /* @__PURE__ */ jsx2(Link, { href: item.href, children: item.label })
  ] }, item.id)) }) });
}
function SegmentedControl({
  label,
  options,
  value,
  onValueChange,
  disabled,
  invalid,
  help,
  error,
  name,
  size = "regular",
  variant = "default",
  fullWidth = false,
  className
}) {
  const groupId = useId();
  const helpId = help ? `${groupId}-help` : void 0;
  const errorId = error ? `${groupId}-error` : void 0;
  const describedByIds = [helpId, errorId].filter(Boolean).join(" ") || void 0;
  const isInvalid = Boolean(invalid || error);
  const control = variant === "rail" ? /* @__PURE__ */ jsx2(
    CoordinateRail,
    {
      label,
      options,
      value,
      onValueChange,
      disabled,
      name,
      "aria-invalid": isInvalid || void 0,
      "aria-describedby": describedByIds,
      fullWidth,
      className
    }
  ) : /* @__PURE__ */ jsxs2(
    SDKSegment,
    {
      className: cx("yg-segment", className),
      "data-size": size,
      "data-invalid": isInvalid || void 0,
      "aria-label": label,
      "aria-invalid": isInvalid || void 0,
      "aria-describedby": describedByIds,
      name,
      value,
      disabled,
      loop: false,
      onValueChange: (v) => {
        if (v) onValueChange(v);
      },
      children: [
        /* @__PURE__ */ jsx2(
          SegmentedControlIndicator,
          {
            className: "yg-selection-marker",
            "data-ready": "",
            "aria-hidden": "true"
          }
        ),
        options.map((o) => /* @__PURE__ */ jsxs2(
          SegmentedControlItem,
          {
            value: o.id,
            disabled: o.disabled,
            render: (props, state) => /* @__PURE__ */ jsx2("button", { ...props, "data-state": state.checked ? "on" : "off" }),
            children: [
              /* @__PURE__ */ jsx2("span", { children: o.label }),
              o.count !== void 0 && /* @__PURE__ */ jsx2("span", { className: "yg-segment-count", "aria-hidden": "true", children: o.count })
            ]
          },
          o.id
        ))
      ]
    }
  );
  if (!help && !error) return control;
  return /* @__PURE__ */ jsxs2("div", { className: "yg-field", "data-invalid": isInvalid || void 0, children: [
    control,
    help && /* @__PURE__ */ jsx2("p", { id: helpId, className: "yg-help", children: help }),
    error && /* @__PURE__ */ jsx2("p", { id: errorId, className: "yg-error", role: "alert", children: error })
  ] });
}
function nextTabIndex(key, index, length, rtl) {
  return resolveRovingIndex(key, index, length, { orientation: "horizontal", rtl });
}
function Tabs({
  label,
  items,
  value,
  onValueChange,
  presentation = "pill",
  transition = "optical",
  className
}) {
  const list = useRef2(null);
  const marker = useRef2(null);
  useLayoutEffect(() => {
    if (!list.current || !marker.current) return void 0;
    return animateTabMarker(marker.current, list.current, presentation);
  }, [presentation]);
  const enabled = items.filter((o) => !o.disabled);
  const selected = enabled.some((i) => i.id === value) ? value : enabled[0]?.id;
  const panelPaints = useRef2(/* @__PURE__ */ new Map());
  return /* @__PURE__ */ jsxs2(
    SDKTabs,
    {
      className: cx("yg-tabs", className),
      "data-presentation": presentation,
      value: selected ?? null,
      onValueChange: (id) => {
        if (id !== null) onValueChange(id);
      },
      children: [
        /* @__PURE__ */ jsxs2(
          TabsList,
          {
            ref: list,
            "aria-label": label,
            onKeyDownCapture: (event) => {
              if (!(event.target instanceof HTMLElement)) return;
              const current = event.target.closest('[role="tab"]');
              if (!items.some((item) => item.disabled)) return;
              if (!current || !event.currentTarget.contains(current) || !enabled.length || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
                return;
              }
              const index = enabled.findIndex((item) => item.id === current.dataset.ygTabId);
              if (index < 0) return;
              const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
              const next = nextTabIndex(event.key, index, enabled.length, rtl);
              const target = next === void 0 ? void 0 : enabled[next];
              if (!target) return;
              event.preventDefault();
              const id = target.id;
              [...event.currentTarget.querySelectorAll('[role="tab"]')].find((tab) => tab.dataset.ygTabId === id)?.focus();
              onValueChange(id);
            },
            children: [
              /* @__PURE__ */ jsx2(TabsIndicator, { ref: marker, className: "yg-selection-marker", "aria-hidden": "true" }),
              items.map((o) => /* @__PURE__ */ jsxs2(
                TabsTab,
                {
                  value: o.id,
                  disabled: o.disabled,
                  "data-yg-tab-id": o.id,
                  onClick: () => {
                    if (o.id === selected) onValueChange(o.id);
                  },
                  render: (props, state) => /* @__PURE__ */ jsx2("button", { ...props, disabled: state.disabled }),
                  children: [
                    o.icon ? /* @__PURE__ */ jsxs2(Fragment, { children: [
                      /* @__PURE__ */ jsx2(Icon, { name: o.icon, size: 14 }),
                      /* @__PURE__ */ jsx2("span", { className: "yg-tab-label", children: /* @__PURE__ */ jsx2("span", { children: o.label }) })
                    ] }) : o.label,
                    o.count !== void 0 && /* @__PURE__ */ jsx2("span", { className: "yg-segment-count", "aria-hidden": "true", children: o.count })
                  ]
                },
                o.id
              ))
            ]
          }
        ),
        items.some((o) => o.panel !== void 0) && items.map((o) => /* @__PURE__ */ jsx2(TabsPanel, { value: o.id, keepMounted: true, tabIndex: 0, children: transition === "optical" ? /* @__PURE__ */ jsx2("div", { className: "yg-causal-shutter", "data-mode": "optical", "data-yg-shutter": "optical", children: /* @__PURE__ */ jsx2(InkArrival, { active: selected === o.id, skipInitial: true, panelPaints, children: o.panel }) }) : o.panel }, o.id))
      ]
    }
  );
}
function Pagination({
  page,
  pages,
  onPageChange,
  label = "Pages"
}) {
  const pageValue = useRef2(null);
  const previousPage = useRef2(null);
  useLayoutEffect(() => {
    const last = previousPage.current;
    if (pageValue.current && last !== null && last !== page) {
      pageValue.current.dataset.direction = page > last ? "next" : "previous";
    }
    previousPage.current = pages > 0 ? page : null;
  }, [page, pages]);
  if (pages < 1) return null;
  return /* @__PURE__ */ jsxs2(
    SDKPagination,
    {
      "aria-label": label,
      className: "yg-inline yg-pagination",
      page,
      pageCount: pages,
      onPageChange: (next) => onPageChange(next),
      children: [
        /* @__PURE__ */ jsx2(PaginationPrevious, { render: /* @__PURE__ */ jsx2(Button, { emphasis: "quiet", size: "compact", disabled: page <= 1 }), children: "Previous" }),
        /* @__PURE__ */ jsxs2("span", { className: "yg-meta", "aria-live": "polite", children: [
          /* @__PURE__ */ jsx2("span", { className: "yg-pagination-value", ref: pageValue, children: page }, page),
          " ",
          "of ",
          pages
        ] }),
        /* @__PURE__ */ jsx2(PaginationNext, { render: /* @__PURE__ */ jsx2(Button, { emphasis: "quiet", size: "compact", disabled: page >= pages }), children: "Next" })
      ]
    }
  );
}

export {
  CoordinateRail,
  Link,
  Breadcrumb,
  SegmentedControl,
  Tabs,
  Pagination
};
