"use client";
import {
  InkArrival
} from "./chunk-HYAC6AT3.js";

// packages/web/src/patterns/detail-ink.tsx
import { useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function DetailInk({
  summary,
  children,
  bodyClassName = "",
  reveal = true,
  ...details
}) {
  const closed = useRef(!details.open);
  const [active, setActive] = useState(false);
  return /* @__PURE__ */ jsxs(
    "details",
    {
      ...details,
      onToggle: (event) => {
        if (event.target !== event.currentTarget) return;
        const open = event.currentTarget.open;
        if (!open) closed.current = true;
        setActive(open && closed.current && reveal);
      },
      onFocusCapture: () => setActive(false),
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
