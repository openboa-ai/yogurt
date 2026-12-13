"use client";
import { cx } from "../foundation/foundation.js";

export type KineticGlyphVariant =
  | "plus"
  | "minus"
  | "cross"
  | "asterisk"
  | "equals"
  | "dot"
  | "one"
  | "zero";

export type KineticGlyphTone = "neutral" | "brand" | "success" | "warning" | "danger";

export interface KineticGlyphProps {
  variant: KineticGlyphVariant;
  /** Optional 90deg datum lock or armed micro-pulse state. */
  active?: boolean;
  size?: number;
  tone?: KineticGlyphTone;
  /** Accessible label. Omit when decorative inside a labeled button or row. */
  label?: string;
  className?: string;
}

export function KineticGlyph({
  variant,
  active = false,
  size = 14,
  tone = "neutral",
  label,
  className,
}: KineticGlyphProps) {
  const decorative = !label;
  return (
    <svg
      className={cx("yg-kinetic-glyph", className)}
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      data-variant={variant}
      data-tone={tone}
      data-active={active || undefined}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative || undefined}
      aria-label={label}
    >
      {(variant === "plus" || variant === "minus" || variant === "cross") && (
        <g className="yg-kg-cross-group">
          <line
            className="yg-kg-bar-h"
            x1="3"
            y1="8"
            x2="13"
            y2="8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="butt"
          />
          <line
            className="yg-kg-bar-v"
            x1="8"
            y1="3"
            x2="8"
            y2="13"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="butt"
          />
        </g>
      )}
      {(variant === "asterisk" || variant === "equals") && (
        <g className="yg-kg-receipt-group">
          <line
            className="yg-kg-arm-a"
            x1="3"
            y1="8"
            x2="13"
            y2="8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="butt"
          />
          <line
            className="yg-kg-arm-b"
            x1="3"
            y1="8"
            x2="13"
            y2="8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="butt"
          />
          <line
            className="yg-kg-arm-c"
            x1="3"
            y1="8"
            x2="13"
            y2="8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="butt"
          />
        </g>
      )}
      {variant === "dot" && (
        <circle className="yg-kg-dot" cx="8" cy="8" r="2.75" fill="currentColor" />
      )}
      {variant === "one" && (
        <path
          className="yg-kg-bit"
          d="M6.2 4.6L8.4 3.2V12.8M5.8 12.8H11"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="butt"
          strokeLinejoin="miter"
        />
      )}
      {variant === "zero" && (
        <rect
          className="yg-kg-bit"
          x="4.5"
          y="3.4"
          width="7"
          height="9.2"
          rx="2.6"
          stroke="currentColor"
          strokeWidth="1.6"
        />
      )}
    </svg>
  );
}
