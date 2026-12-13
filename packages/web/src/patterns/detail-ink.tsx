"use client";

import { type ComponentPropsWithoutRef, type ReactNode, useRef, useState } from "react";
import { InkArrival } from "../foundation/ink-arrival.js";

/** Native details also fire toggle when mounted open. Only reveal a closed body. */
export function DetailInk({
  summary,
  children,
  bodyClassName = "",
  reveal = true,
  onToggle,
  onFocusCapture,
  ...details
}: ComponentPropsWithoutRef<"details"> & {
  summary: ReactNode;
  bodyClassName?: string;
  reveal?: boolean;
}) {
  const closed = useRef(!details.open);
  const [active, setActive] = useState(false);

  return (
    <details
      {...details}
      onToggle={(event) => {
        onToggle?.(event);
        if (event.target !== event.currentTarget) return;
        const open = event.currentTarget.open;
        if (!open) closed.current = true;
        setActive(open && closed.current && reveal);
      }}
      onFocusCapture={(event) => {
        onFocusCapture?.(event);
        setActive(false);
      }}
    >
      {summary}
      <InkArrival active={active} className={bodyClassName}>
        {children}
      </InkArrival>
    </details>
  );
}
