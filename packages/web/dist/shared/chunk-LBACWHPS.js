"use client";
import {
  Badge,
  Toast
} from "./chunk-UZ5J2RQ3.js";
import {
  Button,
  CopyButton
} from "./chunk-EKDQ5OA4.js";
import {
  Heading,
  Icon,
  cssVars,
  cx,
  playSprings,
  snap,
  springPreset
} from "./chunk-XS6O3APU.js";

// packages/web/src/patterns/editorial.tsx
import { AvatarFallback, AvatarImage, Avatar as SDKAvatar } from "@ui-sdk/react/avatar";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState
} from "react";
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
function computeSwipeVelocity(samples, now) {
  const first = samples[0];
  const last = samples.at(-1) ?? first;
  if (!first || !last) return 0;
  const elapsed = last.time - first.time;
  return elapsed > 0 && now - last.time <= 80 ? (last.x - first.x) / elapsed : 0;
}
function lockSwipeAxis(gesture, event) {
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  if (!gesture.axis && Math.max(Math.abs(dx), Math.abs(dy)) >= 6) {
    gesture.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (gesture.axis === "x") event.currentTarget.setPointerCapture(event.pointerId);
  }
  return dx;
}
function recordSwipeSample(samples, time, x) {
  samples.push({ time, x });
  while (samples.length > 2) {
    const oldest = samples[0];
    if (!oldest || time - oldest.time <= 80) break;
    samples.shift();
  }
}
function SwipeToast({
  message,
  disabled,
  exiting,
  onDismiss
}) {
  const card = useRef(null);
  const motion = useRef(springPreset(0, "snappy"));
  const stop = useRef(void 0);
  const active = useRef(null);
  const wasDisabled = useRef(disabled);
  useEffect(
    () => () => {
      active.current = null;
      stop.current?.();
    },
    []
  );
  useLayoutEffect(() => {
    if (disabled) {
      active.current = null;
      stop.current?.();
    }
    if (disabled && !exiting || !disabled && wasDisabled.current) {
      snap(motion.current, 0);
      if (card.current) {
        card.current.style.translate = "0px 0";
        card.current.style.opacity = "1";
      }
    }
    wasDisabled.current = disabled;
  }, [disabled, exiting]);
  function paint(x) {
    if (!card.current) return;
    card.current.style.translate = `${x}px 0`;
    card.current.style.opacity = String(Math.max(0.3, 1 - Math.abs(x) / 240));
  }
  function settle(velocity = 0) {
    const state = motion.current;
    stop.current?.();
    state.target = 0;
    state.velocity = velocity * 1e3;
    stop.current = playSprings([state], () => paint(state.position));
  }
  function release(event) {
    const gesture = active.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    active.current = null;
    if (gesture.axis !== "x") {
      settle();
      return;
    }
    const velocity = computeSwipeVelocity(gesture.samples, event.timeStamp);
    const x = motion.current.position;
    const committed = event.type === "pointerup" && (Math.abs(x) > 100 || Math.abs(velocity) > 0.11 && Math.sign(x) === Math.sign(velocity));
    settle(velocity);
    if (committed && !disabled) onDismiss();
  }
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref: card,
      className: "yg-toast-swipe",
      onPointerDown: (event) => {
        if (disabled || active.current || !event.isPrimary || event.button !== 0 || event.target instanceof Element && event.target.closest(
          "button, a, input, textarea, select, [contenteditable]:not([contenteditable='false'])"
        )) {
          return;
        }
        stop.current?.();
        active.current = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          start: motion.current.position,
          samples: [{ time: event.timeStamp, x: motion.current.position }]
        };
      },
      onPointerMove: (event) => {
        const gesture = active.current;
        if (!gesture || gesture.id !== event.pointerId) return;
        const dx = lockSwipeAxis(gesture, event);
        if (gesture.axis !== "x") return;
        snap(motion.current, gesture.start + dx);
        paint(motion.current.position);
        recordSwipeSample(gesture.samples, event.timeStamp, motion.current.position);
      },
      onPointerUp: release,
      onPointerCancel: release,
      onLostPointerCapture: release,
      onPointerLeave: (event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) release(event);
      },
      children: /* @__PURE__ */ jsx(Toast, { message, onDismiss })
    }
  );
}
function hasPopoverApi(el) {
  return "showPopover" in el && typeof el.showPopover === "function";
}
function syncTopLayerPopover(el, hasEntries) {
  if (!el || !hasPopoverApi(el)) return;
  try {
    if (el.matches(":popover-open")) el.hidePopover?.();
    if (hasEntries) el.showPopover();
  } catch {
  }
}
function reconcileToastEntries(items, entries, ids) {
  const active = items.map((item) => {
    const existing = entries.find(
      (entry) => entry.id === item.id && !entry.exiting && entry.message === item.message
    );
    return existing ?? { ...item, exiting: false };
  });
  const leaving = entries.filter((entry) => !ids.has(entry.id)).map((entry) => entry.exiting ? entry : { ...entry, exiting: true });
  const next = [...active, ...leaving];
  const unchanged = next.length === entries.length && next.every((entry, index) => {
    const prev = entries[index];
    return prev !== void 0 && entry.id === prev.id && entry.message === prev.message && entry.exiting === prev.exiting;
  });
  return unchanged ? null : next;
}
function shiftFocusFromLeavingToast(host, activeIds) {
  if (!host) return;
  const focus = host.ownerDocument.activeElement;
  const focusedEntry = focus instanceof Element ? focus.closest("[data-yg-toast-id]") : null;
  if (!focusedEntry || !host.contains(focusedEntry)) return;
  if (activeIds.has(focusedEntry.dataset.ygToastId ?? "")) return;
  const targets = [...host.querySelectorAll("[data-yg-toast-id]")];
  const replacement = targets.find((node) => activeIds.has(node.dataset.ygToastId ?? "") && !node.closest("[inert]"))?.querySelector("button:not(:disabled)");
  replacement?.focus();
  if (!replacement || host.ownerDocument.activeElement !== replacement) host.focus();
}
function parseCssMs(value) {
  return value.trim().endsWith("ms") ? Number.parseFloat(value) : Number.parseFloat(value) * 1e3;
}
function measureExitAnimationMs(element) {
  if (!element) return 0;
  const style = getComputedStyle(element);
  const durations = style.animationDuration.split(",").map(parseCssMs);
  const delays = style.animationDelay.split(",").map(parseCssMs);
  const iterations = style.animationIterationCount.split(",").map((value) => Number(value.trim()));
  return durations.reduce((longest, duration, index) => {
    const count = iterations[index % iterations.length] ?? 1;
    const delay = delays[index % delays.length] ?? 0;
    return Number.isFinite(count) ? Math.max(longest, duration * count + delay) : Infinity;
  }, 0);
}
function pruneStaleTimers(timers, activeOrExitingIds, keepMatching) {
  for (const [id, timer] of timers) {
    const matches = activeOrExitingIds.has(id);
    if (matches !== keepMatching) {
      clearTimeout(timer);
      timers.delete(id);
    }
  }
}
function ToastStack({
  items,
  onDismiss,
  label = "Notifications",
  presentation = "list",
  defaultExpanded = false,
  swipe = false,
  topLayer = false
}) {
  const [entries, setEntries] = useState(
    () => items.map((item) => ({ ...item, exiting: false }))
  );
  const currentIds = useRef(new Set(items.map((item) => item.id)));
  const currentEntries = useRef(entries);
  const root = useRef(null);
  const timers = useRef(/* @__PURE__ */ new Map());
  const collectionId = useId();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [heights, setHeights] = useState({});
  const [stackGap, setStackGap] = useState(8);
  const priorPositions = useRef(/* @__PURE__ */ new Map());
  const toggleNode = useRef(null);
  const restoreToggleFocus = useRef(false);
  const setToggleNode = useCallback((node) => {
    if (!node && toggleNode.current?.ownerDocument.activeElement === toggleNode.current) {
      restoreToggleFocus.current = true;
    }
    toggleNode.current = node;
  }, []);
  useEffect(() => {
    if (!topLayer) return;
    syncTopLayerPopover(root.current, entries.length > 0);
  }, [topLayer, entries.length]);
  useLayoutEffect(() => {
    currentIds.current = new Set(items.map((item) => item.id));
    currentEntries.current = entries;
  }, [items, entries]);
  const finish = useCallback((id, expected) => {
    if (currentEntries.current.find((entry) => entry.id === id) !== expected) return;
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    if (!currentIds.current.has(id)) {
      setEntries((previous) => previous.filter((entry) => entry.id !== id || !entry.exiting));
    }
  }, []);
  useLayoutEffect(() => {
    const ids = new Set(items.map((item) => item.id));
    pruneStaleTimers(timers.current, ids, false);
    const next = reconcileToastEntries(items, entries, ids);
    if (!next) return;
    shiftFocusFromLeavingToast(root.current, ids);
    setEntries(next);
  }, [items, entries]);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const settle = () => {
      if (!media.matches) return;
      for (const timer of timers.current.values()) clearTimeout(timer);
      timers.current.clear();
      setEntries(
        (previous) => previous.filter((entry) => !entry.exiting || currentIds.current.has(entry.id))
      );
    };
    media.addEventListener("change", settle);
    settle();
    return () => {
      media.removeEventListener("change", settle);
      for (const timer of timers.current.values()) clearTimeout(timer);
      timers.current.clear();
    };
  }, []);
  useEffect(() => {
    const exitingEntries = entries.filter((entry) => entry.exiting);
    const exitingIds = new Set(exitingEntries.map((entry) => entry.id));
    pruneStaleTimers(timers.current, exitingIds, true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (exitingIds.size > 0) {
        setEntries(
          (previous) => previous.filter((entry) => !entry.exiting || currentIds.current.has(entry.id))
        );
      }
      return;
    }
    const toastNodes = [
      ...root.current?.querySelectorAll("[data-yg-toast-id]") ?? []
    ];
    for (const entry of exitingEntries) {
      if (timers.current.has(entry.id)) continue;
      const element = toastNodes.find((node) => node.dataset.ygToastId === entry.id);
      const total = measureExitAnimationMs(element);
      if (Number.isFinite(total)) {
        timers.current.set(
          entry.id,
          setTimeout(() => finish(entry.id, entry), Math.max(0, total) + 100)
        );
      }
    }
  }, [entries, finish]);
  useLayoutEffect(() => {
    if (presentation !== "stacked" || !root.current) return;
    const expectedIds = new Set(entries.map((entry) => entry.id));
    const nodes = [...root.current.querySelectorAll("[data-yg-toast-id]")].filter(
      (node) => node.dataset.ygToastId !== void 0 && expectedIds.has(node.dataset.ygToastId)
    );
    const measure = () => {
      const host = root.current;
      if (!host) return;
      const next = {};
      for (const node of nodes) {
        const id = node.dataset.ygToastId;
        if (id) next[id] = node.offsetHeight;
      }
      setHeights(
        (previous) => Object.keys(previous).length === Object.keys(next).length && Object.keys(next).every((key) => previous[key] === next[key]) ? previous : next
      );
      const gap = Number.parseFloat(getComputedStyle(host).rowGap);
      if (Number.isFinite(gap)) setStackGap(gap);
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(measure);
    for (const node of nodes) observer?.observe(node);
    return () => observer?.disconnect();
  }, [entries, presentation]);
  const active = entries.filter((entry) => !entry.exiting);
  const showToggle = presentation === "stacked" && active.length > 1;
  useLayoutEffect(() => {
    const host = root.current;
    if (showToggle || !restoreToggleFocus.current || !host) return;
    restoreToggleFocus.current = false;
    const focused = host.ownerDocument.activeElement;
    if (focused && focused !== host.ownerDocument.body && focused.isConnected) return;
    const remaining = [...host.querySelectorAll("[data-yg-toast-id]")].find(
      (node) => currentIds.current.has(node.dataset.ygToastId ?? "") && !node.closest("[inert]")
    );
    const target = remaining?.querySelector("button:not(:disabled)") ?? host;
    target.focus();
    if (host.ownerDocument.activeElement !== target) host.focus();
  }, [showToggle]);
  const compact = presentation === "stacked" && !expanded && active.length > 1;
  const firstActiveId = active[0]?.id;
  const firstHeight = firstActiveId !== void 0 ? heights[firstActiveId] ?? 0 : 0;
  let offset = 0;
  const positions = /* @__PURE__ */ new Map();
  active.forEach((entry, index) => {
    const depth = Math.min(index, 2);
    positions.set(
      entry.id,
      compact ? { y: depth * stackGap, scale: 1 - depth * 0.05, depth: index } : { y: offset, scale: 1, depth: index }
    );
    offset += (heights[entry.id] ?? 0) + stackGap;
  });
  const stackHeight = compact ? firstHeight + Math.min(active.length - 1, 2) * stackGap : Math.max(0, offset - stackGap);
  useLayoutEffect(() => {
    if (presentation !== "stacked") return;
    priorPositions.current = positions;
  });
  const renderEntry = (item, obscured = false) => /* @__PURE__ */ jsx(
    "div",
    {
      "data-yg-toast-id": item.id,
      "data-exiting": item.exiting || void 0,
      "aria-hidden": item.exiting || void 0,
      inert: item.exiting || void 0,
      onAnimationEnd: (event) => {
        if (event.target === event.currentTarget && item.exiting) finish(item.id, item);
      },
      children: swipe ? /* @__PURE__ */ jsx(
        SwipeToast,
        {
          message: item.message,
          disabled: item.exiting || obscured,
          exiting: item.exiting,
          onDismiss: () => {
            if (!item.exiting) onDismiss(item.id);
          }
        }
      ) : /* @__PURE__ */ jsx(
        Toast,
        {
          message: item.message,
          onDismiss: () => {
            if (!item.exiting) onDismiss(item.id);
          }
        }
      )
    },
    item.id
  );
  const popoverAttr = topLayer ? { popover: "manual" } : {};
  if (presentation === "stacked") {
    return /* @__PURE__ */ jsxs(
      "section",
      {
        ref: root,
        ...popoverAttr,
        className: cx("yg-stack yg-toast-stack", topLayer && "yg-toast-top-layer"),
        "aria-label": label,
        tabIndex: -1,
        children: [
          showToggle && /* @__PURE__ */ jsx(
            Button,
            {
              ref: setToggleNode,
              emphasis: "quiet",
              size: "compact",
              "aria-controls": collectionId,
              "aria-expanded": expanded,
              onClick: () => setExpanded((value) => !value),
              children: expanded ? "Show fewer" : `Show all ${active.length}`
            }
          ),
          /* @__PURE__ */ jsx(
            "div",
            {
              id: collectionId,
              className: "yg-toast-stack-stage",
              "data-expanded": !compact,
              style: cssVars({ "--yg-toast-stack-height": `${stackHeight}px` }),
              onFocusCapture: (event) => {
                const target = event.target instanceof Element ? event.target : null;
                const entry = target?.closest("[data-yg-toast-id]");
                if (compact && entry && entry.dataset.ygToastId !== active[0]?.id) setExpanded(true);
              },
              children: entries.map((item) => {
                const position = positions.get(item.id) ?? priorPositions.current.get(item.id) ?? { y: 0, scale: 1, depth: 0 };
                return /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: "yg-toast-stack-slot",
                    "data-behind": compact && position.depth > 0 || void 0,
                    style: cssVars({
                      "--yg-toast-y": `${position.y}px`,
                      "--yg-toast-scale": position.scale,
                      "--yg-toast-z": entries.length - position.depth,
                      "--yg-toast-max-height": compact && position.depth > 0 ? `${firstHeight}px` : "none"
                    }),
                    children: renderEntry(item, compact && position.depth > 0)
                  },
                  item.id
                );
              })
            }
          )
        ]
      }
    );
  }
  return /* @__PURE__ */ jsx(
    "section",
    {
      ref: root,
      ...popoverAttr,
      className: cx("yg-stack yg-toast-stack", topLayer && "yg-toast-top-layer"),
      "aria-label": label,
      tabIndex: -1,
      children: entries.map((item) => renderEntry(item))
    }
  );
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
  ToastStack,
  Avatar,
  CodeBlock,
  Trace
};
