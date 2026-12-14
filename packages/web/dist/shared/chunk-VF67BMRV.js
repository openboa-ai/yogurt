"use client";
import {
  InkArrival
} from "./chunk-GUHIJVVC.js";

// packages/web/src/patterns/detail-ink.tsx
import { useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function DetailInk({
  summary,
  children,
  bodyClassName = "",
  reveal = true,
  onToggle,
  onFocusCapture,
  ...details
}) {
  const closed = useRef(!details.open);
  const [active, setActive] = useState(false);
  return /* @__PURE__ */ jsxs(
    "details",
    {
      ...details,
      onToggle: (event) => {
        onToggle?.(event);
        if (event.target !== event.currentTarget) return;
        const open = event.currentTarget.open;
        if (!open) closed.current = true;
        setActive(open && closed.current && reveal);
      },
      onFocusCapture: (event) => {
        onFocusCapture?.(event);
        setActive(false);
      },
      children: [
        summary,
        /* @__PURE__ */ jsx(InkArrival, { active, className: bodyClassName, children })
      ]
    }
  );
}

export {
  DetailInk
};
