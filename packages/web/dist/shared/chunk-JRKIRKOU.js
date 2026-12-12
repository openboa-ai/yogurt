"use client";
import {
  CausalShutter,
  CoordinateRail
} from "./chunk-MZ5OPZB5.js";
import {
  Button
} from "./chunk-EKDQ5OA4.js";
import {
  Icon,
  SPRING_PRESETS,
  advanceSprings,
  cx,
  snap,
  springPreset
} from "./chunk-XS6O3APU.js";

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
import { useLayoutEffect, useRef } from "react";

// packages/web/src/controls/tab-motion.ts
function animateTabMarker(marker, group, profile) {
  const dock = profile === "dock";
  const left = springPreset(0, dock ? "smooth" : "snappy");
  const edge = springPreset(0, dock ? "smooth" : "gentle");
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
  }
  function tick(now) {
    const elapsed = (now - last) / 1e3;
    last = now;
    const moving = advanceSprings([left, edge], elapsed);
    paintMarker();
    frame = moving ? requestAnimationFrame(tick) : 0;
  }
  function clearActive() {
    active = null;
    if (observedTab) {
      size.unobserve(observedTab);
      observedTab = null;
    }
    marker.removeAttribute("data-ready");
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
  function syncAnimation(shouldSnap, shouldStop) {
    if (shouldSnap) {
      snap(left, left.target);
      snap(edge, edge.target);
      paintMarker();
    }
    marker.setAttribute("data-ready", "");
    if (shouldStop) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (!frame) {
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
    const direction = next.offsetLeft >= left.target;
    active = next;
    observeTab(next);
    measure();
    if (!dock && changed) configureSprings(direction);
    syncAnimation(
      media.matches || !prev || !changed || previousRow !== y,
      media.matches || !changed
    );
  }
  const mutations = new MutationObserver(refresh);
  mutations.observe(group, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["aria-selected", "dir"]
  });
  const size = new ResizeObserver(refresh);
  size.observe(group);
  media.addEventListener("change", refresh);
  group.ownerDocument.fonts?.ready.then(refresh);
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
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function Link({
  emphasis,
  tone,
  size = "regular",
  className,
  children,
  ...props
}) {
  if (emphasis) {
    return /* @__PURE__ */ jsx(
      "a",
      {
        ...props,
        className: cx("yg-button", "yg-action-link", className),
        "data-emphasis": emphasis,
        "data-tone": tone,
        "data-control-size": size,
        children: /* @__PURE__ */ jsx("span", { className: "yg-button-label", children })
      }
    );
  }
  return /* @__PURE__ */ jsx("a", { ...props, className: cx("yg-link", className), children });
}
function Breadcrumb({
  items,
  label = "Breadcrumb"
}) {
  return /* @__PURE__ */ jsx("nav", { "aria-label": label, className: "yg-breadcrumb", children: /* @__PURE__ */ jsx("ol", { children: items.map((item, i) => /* @__PURE__ */ jsxs("li", { children: [
    i > 0 && /* @__PURE__ */ jsx(Icon, { name: "next", size: 14 }),
    i === items.length - 1 ? /* @__PURE__ */ jsx("span", { "aria-current": "page", children: item.label }) : /* @__PURE__ */ jsx(Link, { href: item.href, children: item.label })
  ] }, item.id)) }) });
}
function SegmentedControl({
  label,
  options,
  value,
  onValueChange,
  disabled,
  size = "regular",
  variant = "default",
  fullWidth = false,
  className
}) {
  if (variant === "rail") {
    return /* @__PURE__ */ jsx(
      CoordinateRail,
      {
        label,
        options,
        value,
        onValueChange,
        disabled,
        fullWidth,
        className
      }
    );
  }
  return /* @__PURE__ */ jsxs(
    SDKSegment,
    {
      className: cx("yg-segment", className),
      "data-size": size,
      "aria-label": label,
      value,
      disabled,
      loop: false,
      onValueChange: (v) => {
        if (v) onValueChange(v);
      },
      children: [
        /* @__PURE__ */ jsx(SegmentedControlIndicator, { className: "yg-selection-marker", "data-ready": "", "aria-hidden": "true" }),
        options.map((o) => /* @__PURE__ */ jsxs(
          SegmentedControlItem,
          {
            value: o.id,
            disabled: o.disabled,
            render: (props, state) => /* @__PURE__ */ jsx("button", { ...props, "data-state": state.checked ? "on" : "off" }),
            children: [
              /* @__PURE__ */ jsx("span", { children: o.label }),
              o.count !== void 0 && /* @__PURE__ */ jsx("span", { className: "yg-segment-count", "aria-hidden": "true", children: o.count })
            ]
          },
          o.id
        ))
      ]
    }
  );
}
function nextTabIndex(key, index, length, step) {
  switch (key) {
    case "ArrowRight":
      return (index + step + length) % length;
    case "ArrowLeft":
      return (index - step + length) % length;
    case "Home":
      return 0;
    case "End":
      return length - 1;
    default:
      return void 0;
  }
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
  const list = useRef(null);
  const marker = useRef(null);
  useLayoutEffect(() => {
    if (!list.current || !marker.current) return void 0;
    return animateTabMarker(marker.current, list.current, presentation);
  }, [presentation]);
  const enabled = items.filter((o) => !o.disabled);
  const selected = enabled.some((i) => i.id === value) ? value : enabled[0]?.id;
  return /* @__PURE__ */ jsxs(
    SDKTabs,
    {
      className: cx("yg-tabs", className),
      "data-presentation": presentation,
      value: selected ?? null,
      onValueChange: (id) => {
        if (id !== null) onValueChange(id);
      },
      children: [
        /* @__PURE__ */ jsxs(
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
              const step = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
              const next = nextTabIndex(event.key, index, enabled.length, step);
              const target = next === void 0 ? void 0 : enabled[next];
              if (!target) return;
              event.preventDefault();
              const id = target.id;
              [...event.currentTarget.querySelectorAll('[role="tab"]')].find((tab) => tab.dataset.ygTabId === id)?.focus();
              onValueChange(id);
            },
            children: [
              /* @__PURE__ */ jsx(TabsIndicator, { ref: marker, className: "yg-selection-marker", "aria-hidden": "true" }),
              items.map((o) => /* @__PURE__ */ jsxs(
                TabsTab,
                {
                  value: o.id,
                  disabled: o.disabled,
                  "data-yg-tab-id": o.id,
                  onClick: () => {
                    if (o.id === selected) onValueChange(o.id);
                  },
                  render: (props, state) => /* @__PURE__ */ jsx("button", { ...props, disabled: state.disabled }),
                  children: [
                    o.icon ? /* @__PURE__ */ jsxs(Fragment, { children: [
                      /* @__PURE__ */ jsx(Icon, { name: o.icon, size: 14 }),
                      /* @__PURE__ */ jsx("span", { className: "yg-tab-label", children: /* @__PURE__ */ jsx("span", { children: o.label }) })
                    ] }) : o.label,
                    o.count !== void 0 && /* @__PURE__ */ jsx("span", { className: "yg-segment-count", "aria-hidden": "true", children: o.count })
                  ]
                },
                o.id
              ))
            ]
          }
        ),
        items.some((o) => o.panel !== void 0) && items.map((o) => /* @__PURE__ */ jsx(TabsPanel, { value: o.id, keepMounted: true, tabIndex: 0, children: transition === "optical" ? /* @__PURE__ */ jsx(
          CausalShutter,
          {
            mode: "optical",
            triggerKey: selected === o.id ? o.id : "idle",
            decodeText: false,
            children: o.panel
          }
        ) : o.panel }, o.id))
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
  if (pages < 1) return null;
  return /* @__PURE__ */ jsxs(
    SDKPagination,
    {
      "aria-label": label,
      className: "yg-inline yg-pagination",
      page,
      pageCount: pages,
      onPageChange: (next) => onPageChange(next),
      children: [
        /* @__PURE__ */ jsx(PaginationPrevious, { render: /* @__PURE__ */ jsx(Button, { emphasis: "quiet", size: "compact", disabled: page <= 1 }), children: "Previous" }),
        /* @__PURE__ */ jsxs("span", { className: "yg-meta", "aria-live": "polite", children: [
          /* @__PURE__ */ jsx("span", { className: "yg-pagination-value", children: page }, page),
          " ",
          "of ",
          pages
        ] }),
        /* @__PURE__ */ jsx(PaginationNext, { render: /* @__PURE__ */ jsx(Button, { emphasis: "quiet", size: "compact", disabled: page >= pages }), children: "Next" })
      ]
    }
  );
}

export {
  Link,
  Breadcrumb,
  SegmentedControl,
  Tabs,
  Pagination
};
