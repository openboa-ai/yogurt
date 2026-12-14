"use client";
import {
  words
} from "./chunk-5GJUJT3P.js";
import {
  Inline
} from "./chunk-FLBH3ER4.js";

// packages/web/src/patterns/legacy-chat.tsx
import { useLayoutEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function Message({
  speaker,
  children,
  avatar,
  time,
  dateTime,
  variant,
  actions
}) {
  return /* @__PURE__ */ jsxs("article", { className: "yg-message", "data-variant": variant, children: [
    /* @__PURE__ */ jsxs(Inline, { gap: 8, children: [
      avatar,
      /* @__PURE__ */ jsx("strong", { children: speaker }),
      time && /* @__PURE__ */ jsx("time", { className: "yg-meta", dateTime, children: time })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "yg-message-body", children: [
      variant ? /* @__PURE__ */ jsx("div", { className: "yg-message-content", children }) : children,
      actions && /* @__PURE__ */ jsx("div", { className: "yg-message-actions", children: actions })
    ] })
  ] });
}
function ReadingAnchor({
  onClick,
  children = words["action.jump-latest"]
}) {
  return /* @__PURE__ */ jsx("button", { type: "button", className: "yg-reading-anchor", onClick, children });
}
function Transcript({
  label,
  children,
  revision,
  readingAnchor = "always"
}) {
  const box = useRef(null);
  const follow = useRef(true);
  const lastRevision = useRef(revision);
  const [away, setAway] = useState(false);
  function trackScroll(el) {
    follow.current = el.scrollHeight - el.clientHeight - el.scrollTop < 8;
    if (readingAnchor === "when-away") setAway(!follow.current);
  }
  function latest() {
    const el = box.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
      follow.current = true;
      setAway(false);
    }
  }
  useLayoutEffect(() => {
    lastRevision.current = revision;
    const el = box.current;
    if (!follow.current || !el) return;
    el.scrollTop = el.scrollHeight;
    follow.current = true;
    setAway(false);
  }, [revision]);
  return /* @__PURE__ */ jsxs("div", { className: "yg-transcript", children: [
    /* @__PURE__ */ jsx(
      "section",
      {
        ref: box,
        className: "yg-scroll",
        tabIndex: 0,
        "aria-label": label,
        onScroll: (event) => trackScroll(event.currentTarget),
        children
      }
    ),
    (readingAnchor === "always" || away) && /* @__PURE__ */ jsx(
      ReadingAnchor,
      {
        onClick: () => {
          latest();
          if (readingAnchor === "when-away") box.current?.focus({ preventScroll: true });
        }
      }
    )
  ] });
}

export {
  Message,
  ReadingAnchor,
  Transcript
};
