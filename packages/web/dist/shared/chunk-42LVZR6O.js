"use client";
import {
  advanceSprings,
  snap,
  springPreset
} from "./chunk-3WO2DGHS.js";

// packages/web/src/patterns/motion-conversation.tsx
import { useId, useLayoutEffect, useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function StreamingReply({ value, active = false }) {
  const surface = useRef(null);
  const reply = useRef(null);
  const wait = useRef(null);
  const wasActive = useRef(active);
  const streaming = active || wasActive.current;
  useLayoutEffect(() => {
    const box = surface.current;
    const words = reply.current;
    const thinking = wait.current;
    if (!box || !words || !thinking) return;
    const resize = () => {
      const max = box.clientWidth;
      box.style.setProperty("--yg-reply-available", `${max}px`);
      const inline = value ? max : Math.min(max, thinking.offsetWidth + 28);
      const block = Math.max(40, words.offsetHeight + 18);
      const waitOpacity = Number(active && !value);
      box.style.setProperty("--yg-reply-width", `${inline}px`);
      box.style.setProperty("--yg-reply-height", `${block}px`);
      box.style.setProperty("--yg-reply-waiting", String(waitOpacity));
    };
    if (active) wasActive.current = true;
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(words);
    observer.observe(box);
    return () => {
      observer.disconnect();
    };
  }, [active, value]);
  return /* @__PURE__ */ jsx("div", { ref: surface, className: "yg-streaming-shell", children: /* @__PURE__ */ jsxs(
    "div",
    {
      className: "yg-streaming-reply",
      "aria-busy": active || void 0,
      "data-streaming": streaming || void 0,
      children: [
        /* @__PURE__ */ jsx("span", { ref: wait, className: "yg-streaming-wait", "aria-hidden": !active || !!value, children: active || value ? "Thinking" : "" }),
        /* @__PURE__ */ jsx("div", { ref: reply, className: "yg-streaming-body", children: value && value.split(/(\s+)/).map(
          (part, index) => /\s+/.test(part) ? part : /* @__PURE__ */ jsx("span", { className: "yg-streaming-word", children: part }, index)
        ) })
      ]
    }
  ) });
}
function ThinkingIndicator({
  label = "Thinking",
  active = true
}) {
  const filter = useId();
  const node = useRef(null);
  useLayoutEffect(() => {
    if (!active || !node.current) return;
    const dots = Array.from(node.current.querySelectorAll("i"));
    const axes = dots.map(() => springPreset(0, "snappy"));
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let clock = 0;
    let previous = performance.now();
    let hop = 0.3;
    let index = 0;
    function tick(time) {
      const elapsed = Math.min(1 / 30, (time - previous) / 1e3);
      previous = time;
      clock += elapsed;
      if (clock >= hop) {
        axes[index % axes.length].velocity = -95;
        index++;
        hop += index % axes.length ? 0.16 : 0.46;
      }
      advanceSprings(axes, elapsed);
      dots.forEach((dot, i) => {
        dot.style.translate = `0 ${axes[i].position}px`;
      });
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (media.matches) {
        axes.forEach((axis) => snap(axis, 0));
        dots.forEach((dot) => dot.style.removeProperty("translate"));
      } else {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    sync();
    media.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", sync);
    };
  }, [active]);
  if (!active) return null;
  return /* @__PURE__ */ jsxs("div", { className: "yg-thinking", role: "status", "aria-label": label, children: [
    /* @__PURE__ */ jsx("svg", { width: "0", height: "0", "aria-hidden": "true", focusable: "false", children: /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("filter", { id: filter, children: [
      /* @__PURE__ */ jsx("feGaussianBlur", { in: "SourceGraphic", stdDeviation: "2", result: "blur" }),
      /* @__PURE__ */ jsx(
        "feColorMatrix",
        {
          in: "blur",
          mode: "matrix",
          values: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
        }
      )
    ] }) }) }),
    /* @__PURE__ */ jsxs("span", { ref: node, className: "yg-thinking-dots", "aria-hidden": "true", style: { filter: `url(#${filter})` }, children: [
      /* @__PURE__ */ jsx("i", {}),
      /* @__PURE__ */ jsx("i", {}),
      /* @__PURE__ */ jsx("i", {})
    ] })
  ] });
}

export {
  StreamingReply,
  ThinkingIndicator
};
