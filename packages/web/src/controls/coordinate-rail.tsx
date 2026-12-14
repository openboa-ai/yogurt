"use client";
import {
  SegmentedControl as SDKSegmentedControl,
  SegmentedControlItem as SDKSegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { type KeyboardEvent, useRef } from "react";
import { cssVars, cx } from "../foundation/foundation.js";
import { useSpringCssVar } from "./atelier-shared.js";

/* ============================================================================
 * 4. CoordinateRail — Flush Monochrome 01 / 02 / 03 Spring-Carriage Channel
 * ========================================================================== */

export interface CoordinateOption {
  readonly id: string;
  readonly label: string;
  readonly index?: string;
  readonly disabled?: boolean;
}

export interface CoordinateRailProps {
  label: string;
  options: readonly CoordinateOption[];
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  name?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  /** Stretch across the available container width (default false for compact inline channels). */
  fullWidth?: boolean;
  className?: string;
}

function resolveRailEdgeKey(event: KeyboardEvent<HTMLButtonElement>): "first" | "last" | null {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return null;
  if (event.key === "Home") return "first";
  if (event.key === "End") return "last";
  return null;
}

export function CoordinateRail({
  label,
  options,
  value,
  onValueChange,
  disabled = false,
  name,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  fullWidth = false,
  className,
}: CoordinateRailProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const selectedIndex = options.findIndex((item) => item.id === value);
  const activeIndex = Math.max(0, selectedIndex);
  useSpringCssVar(railRef, "--yg-rail-x", activeIndex);

  function findEdgeOption(edge: "first" | "last") {
    if (disabled || !options.length) return null;
    const step = edge === "first" ? 1 : -1;
    const start = edge === "first" ? 0 : options.length - 1;
    for (let i = start; i >= 0 && i < options.length; i += step) {
      const candidate = options[i];
      if (candidate && !candidate.disabled) return { index: i, id: candidate.id };
    }
    return null;
  }

  function handleEdgeKey(event: KeyboardEvent<HTMLButtonElement>): boolean {
    if (disabled) return false;
    const edge = resolveRailEdgeKey(event);
    const edgeTarget = edge ? findEdgeOption(edge) : null;
    if (!edgeTarget) return false;
    event.preventDefault();
    if (edgeTarget.id !== value) onValueChange(edgeTarget.id);
    railRef.current
      ?.querySelectorAll<HTMLButtonElement>('[role="radio"]')
      .item(edgeTarget.index)
      ?.focus();
    return true;
  }

  return (
    <SDKSegmentedControl
      ref={railRef}
      aria-label={label}
      aria-invalid={ariaInvalid || undefined}
      aria-describedby={ariaDescribedBy}
      name={name}
      value={value}
      disabled={disabled}
      loop
      onValueChange={(next) => {
        if (!disabled && next) onValueChange(next);
      }}
      className={cx("yg-coordinate-rail", className)}
      data-full={fullWidth || undefined}
      data-disabled={disabled || undefined}
      data-invalid={ariaInvalid || undefined}
      style={cssVars({
        "--yg-rail-count": Math.max(1, options.length),
        "--yg-rail-index": activeIndex,
      })}
    >
      <span className="yg-coordinate-rail-carriage" aria-hidden="true" />
      {options.map((option, index) => {
        const selected = option.id === value;
        const itemDisabled = Boolean(disabled || option.disabled);
        const code = option.index === undefined ? String(index + 1).padStart(2, "0") : option.index;
        return (
          <SDKSegmentedControlItem
            key={option.id}
            value={option.id}
            disabled={itemDisabled}
            render={(itemProps) => {
              const {
                onKeyDown: sdkOnKeyDown,
                className: sdkClassName,
                ...restItemProps
              } = itemProps;
              return (
                <button
                  {...restItemProps}
                  type="button"
                  className={cx("yg-coordinate-rail-item", sdkClassName)}
                  disabled={itemDisabled}
                  tabIndex={itemProps.tabIndex ?? -1}
                  data-selected={selected || undefined}
                  onKeyDown={(event) => {
                    if (handleEdgeKey(event)) return;
                    sdkOnKeyDown?.(event);
                  }}
                >
                  {code && <span className="yg-coordinate-rail-index">{code}</span>}
                  <span className="yg-coordinate-rail-label">{option.label}</span>
                </button>
              );
            }}
          />
        );
      })}
    </SDKSegmentedControl>
  );
}
