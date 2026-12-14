"use client";
import {
  MarkdownView
} from "./chunk-PI63HT3M.js";
import {
  Button
} from "./chunk-OUHUHBEN.js";
import {
  KineticGlyph
} from "./chunk-HWSDHSF2.js";
import {
  cx
} from "./chunk-FLBH3ER4.js";

// packages/web/src/patterns/motion-conversation.tsx
import { useLayoutEffect, useRef } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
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
var STREAM_STATUS_LABEL = {
  streaming: "Streaming",
  complete: "Complete",
  partial: "Partial output",
  interrupted: "Interrupted \u2014 partial output"
};
function StreamingReplyFooter({
  status,
  provenance,
  onResume
}) {
  const isIncomplete = status === "partial" || status === "interrupted";
  if (!isIncomplete && !provenance) return null;
  const glyphVariant = status === "streaming" ? "asterisk" : isIncomplete ? "minus" : "equals";
  const glyphTone = isIncomplete ? "warning" : "neutral";
  const sourceTail = provenance ? `\xB7 ${provenance.source}${provenance.asOf ? ` \xB7 ${provenance.asOf}` : ""}` : null;
  return /* @__PURE__ */ jsxs("footer", { className: "yg-streaming-foot", children: [
    /* @__PURE__ */ jsxs("span", { className: "yg-streaming-status", "data-status": status, children: [
      /* @__PURE__ */ jsx(KineticGlyph, { variant: glyphVariant, size: 11, tone: glyphTone }),
      /* @__PURE__ */ jsx("span", { children: STREAM_STATUS_LABEL[status] }),
      sourceTail && /* @__PURE__ */ jsx("span", { children: sourceTail })
    ] }),
    isIncomplete && onResume && /* @__PURE__ */ jsx(Button, { emphasis: "soft", size: "compact", onClick: onResume, children: "Resume" })
  ] });
}
function StructuredStreamingReply({
  value,
  format,
  steps,
  status,
  provenance,
  onResume,
  className
}) {
  const active = status === "streaming";
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cx("yg-streaming-structured", className),
      "aria-busy": active || void 0,
      "data-status": status,
      children: [
        steps && /* @__PURE__ */ jsx("div", { className: "yg-streaming-steps", children: steps }),
        value ? format === "markdown" ? /* @__PURE__ */ jsx(MarkdownView, { content: value }) : /* @__PURE__ */ jsx("p", { className: "yg-streaming-plain", children: value }) : /* @__PURE__ */ jsxs("span", { className: "yg-meta yg-streaming-placeholder", children: [
          active && !provenance && /* @__PURE__ */ jsx(KineticGlyph, { variant: "asterisk", className: "yg-spinner" }),
          active ? "Streaming response\u2026" : "No response received."
        ] }),
        /* @__PURE__ */ jsx(StreamingReplyFooter, { status, provenance, onResume })
      ]
    }
  );
}
function StreamingReply({
  value,
  active = false,
  format = "plain",
  fullWidth = false,
  steps,
  status,
  provenance,
  onResume,
  className
}) {
  const surface = useRef(null);
  const reply = useRef(null);
  const wait = useRef(null);
  const wasActive = useRef(active);
  const streaming = active || wasActive.current;
  const resolvedStatus = status ?? (active ? "streaming" : "complete");
  const structured = format === "markdown" || fullWidth || Boolean(steps || provenance || status !== void 0);
  useLayoutEffect(() => {
    if (structured) return;
    const box = surface.current;
    const words = reply.current;
    const thinking = wait.current;
    if (!box || !words || !thinking) return;
    const resize = () => {
      const max = box.clientWidth;
      box.style.setProperty("--yg-reply-available", `${max}px`);
      const inline = value ? max : Math.min(max, thinking.offsetWidth + 28);
      const block = Math.max(40, words.offsetHeight + 18);
      box.style.setProperty("--yg-reply-width", `${inline}px`);
      box.style.setProperty("--yg-reply-height", `${block}px`);
    };
    if (active) wasActive.current = true;
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(words);
    observer.observe(thinking);
    observer.observe(box);
    return () => {
      observer.disconnect();
    };
  }, [structured, active, value]);
  if (structured) {
    return /* @__PURE__ */ jsx(
      StructuredStreamingReply,
      {
        value,
        format,
        steps,
        status: resolvedStatus,
        provenance,
        onResume,
        className
      }
    );
  }
  return /* @__PURE__ */ jsx("div", { ref: surface, className: cx("yg-streaming-shell", className), children: /* @__PURE__ */ jsxs(
    "div",
    {
      className: "yg-streaming-reply",
      "aria-busy": active || void 0,
      "data-streaming": streaming || void 0,
      children: [
        /* @__PURE__ */ jsx("span", { ref: wait, className: "yg-streaming-wait", children: active && !value && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(KineticGlyph, { variant: "asterisk", className: "yg-spinner" }),
          "Thinking"
        ] }) }),
        /* @__PURE__ */ jsx("div", { ref: reply, className: "yg-streaming-body", children: tokenizeStreamingText(value).map(
          (token) => token.whitespace ? token.text : /* @__PURE__ */ jsx("span", { className: "yg-streaming-word", children: token.text }, token.key)
        ) })
      ]
    }
  ) });
}

export {
  StreamingReply
};
