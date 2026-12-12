"use client";

// packages/web/src/patterns/motion-conversation.tsx
import { useLayoutEffect, useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function tokenizeStreamingText(value) {
  if (!value) return [];
  const tokens = [];
  let offset = 0;
  for (const part of value.split(/(\s+)/)) {
    tokens.push({ key: `w-${offset}`, text: part, whitespace: /\s+/.test(part) });
    offset += part.length;
  }
  return tokens;
}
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
        /* @__PURE__ */ jsx("div", { ref: reply, className: "yg-streaming-body", children: tokenizeStreamingText(value).map(
          (token) => token.whitespace ? token.text : /* @__PURE__ */ jsx("span", { className: "yg-streaming-word", children: token.text }, token.key)
        ) })
      ]
    }
  ) });
}
function ThinkingIndicator({
  label = "Thinking",
  active = true
}) {
  if (!active) return null;
  return /* @__PURE__ */ jsx("div", { className: "yg-thinking", role: "status", "aria-label": label, children: /* @__PURE__ */ jsxs("span", { className: "yg-thinking-dots", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("i", {}),
    /* @__PURE__ */ jsx("i", {}),
    /* @__PURE__ */ jsx("i", {})
  ] }) });
}

export {
  StreamingReply,
  ThinkingIndicator
};
