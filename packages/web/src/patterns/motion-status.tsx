"use client";
import { PopoverContent, PopoverTrigger, Popover as SDKPopover } from "@ui-sdk/react/popover";
import type { ReactNode } from "react";
import { cx, Icon, type Tone } from "../foundation/foundation.js";
import { InkArrival } from "../foundation/ink-arrival.js";

export interface ActivityIslandProps {
  label: string;
  summary: string;
  children: ReactNode;
  compact?: boolean;
  tone?: Exclude<Tone, "accent">;
  pulse?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: "top" | "bottom";
  align?: "start" | "center" | "end";
  className?: string;
}

export function ActivityIsland({
  label,
  summary,
  children,
  compact = false,
  tone = "neutral",
  pulse = false,
  open,
  defaultOpen,
  onOpenChange,
  side = "bottom",
  align = "center",
  className,
}: ActivityIslandProps) {
  return (
    <SDKPopover open={open} defaultOpen={defaultOpen} onOpenChange={(next) => onOpenChange?.(next)}>
      <PopoverTrigger
        className={cx("yg-activity-island-trigger", className)}
        data-compact={compact || undefined}
        data-tone={tone !== "neutral" ? tone : undefined}
        aria-label={`${label}: ${summary}`}
      >
        <span
          className="yg-status"
          data-tone={tone}
          data-pulse={pulse ? "true" : undefined}
          data-dot-only="true"
          aria-hidden="true"
        >
          <span className="yg-status-dot" />
        </span>
        <span className="yg-island-label">{label}</span>
        <span className="yg-island-summary">{summary}</span>
        <Icon name="down" size={14} className="yg-island-chevron" />
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align={align}
        sideOffset={8}
        collisionPadding={8}
        className="yg-popover yg-activity-island-panel"
        data-compact={compact || undefined}
        aria-label={label}
        render={(props, state) => (
          <div
            {...props}
            role="dialog"
            aria-label={label}
            aria-hidden={!state.open || undefined}
            inert={!state.open}
          />
        )}
      >
        {({ open }) => (
          <InkArrival active={open} className="yg-island-content">
            {children}
          </InkArrival>
        )}
      </PopoverContent>
    </SDKPopover>
  );
}
