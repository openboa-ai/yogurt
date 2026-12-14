"use client";
import {
  PaginationNext,
  PaginationPrevious,
  Pagination as SDKPagination,
} from "@ui-sdk/react/pagination";
import {
  SegmentedControl as SDKSegment,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { Tabs as SDKTabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import { type ComponentProps, type ReactNode, useId, useLayoutEffect, useRef } from "react";
import { cx, Icon, type IconName, type Option } from "../foundation/foundation.js";
import { InkArrival, type PanelPaints } from "../foundation/ink-arrival.js";
import { Button, type ButtonProps } from "./actions.js";
import { type CoordinateOption, CoordinateRail, type CoordinateRailProps } from "./atelier.js";

export { type CoordinateOption, CoordinateRail, type CoordinateRailProps };

import type { Choices } from "./choice-controls.js";
import { animateTabMarker } from "./tab-motion.js";

function resolveSafeRel(target: string | undefined, rel: string | undefined): string | undefined {
  if (target?.toLowerCase() !== "_blank") return rel;
  const tokens: string[] = [];
  const seen = new Set<string>();
  for (const token of (rel ?? "").split(/\s+/).filter(Boolean)) {
    const key = token.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      tokens.push(token);
    }
  }
  for (const required of ["noopener", "noreferrer"]) {
    if (!seen.has(required)) {
      seen.add(required);
      tokens.push(required);
    }
  }
  return tokens.join(" ");
}

export function Link({
  emphasis,
  tone,
  size = "regular",
  className,
  children,
  rel,
  target,
  ...props
}: ComponentProps<"a"> & {
  href: string;
  emphasis?: ButtonProps["emphasis"];
  tone?: ButtonProps["tone"];
  size?: ButtonProps["size"];
}) {
  const safeRel = resolveSafeRel(target, rel);
  if (emphasis) {
    return (
      <a
        {...props}
        target={target}
        rel={safeRel}
        className={cx("yg-button", "yg-action-link", className)}
        data-emphasis={emphasis}
        data-tone={tone}
        data-control-size={size}
      >
        <span className="yg-button-label">{children}</span>
      </a>
    );
  }
  return (
    <a {...props} target={target} rel={safeRel} className={cx("yg-link", className)}>
      {children}
    </a>
  );
}

export interface Destination {
  id: string;
  label: string;
  href: string;
}

export function Breadcrumb({
  items,
  label = "Breadcrumb",
}: {
  items: Destination[];
  label?: string;
}) {
  return (
    <nav aria-label={label} className="yg-breadcrumb">
      <ol>
        {items.map((item, i) => (
          <li key={item.id}>
            {i > 0 && <Icon name="next" size={14} />}
            {i === items.length - 1 ? (
              <span aria-current="page">{item.label}</span>
            ) : (
              <Link href={item.href}>{item.label}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export interface SegmentedOption extends Option {
  count?: number;
  index?: string;
}

export function SegmentedControl({
  label,
  options,
  value,
  onValueChange,
  disabled,
  invalid,
  help,
  error,
  name,
  size = "regular",
  variant = "default",
  fullWidth = false,
  className,
}: Omit<Choices, "options"> & {
  options: SegmentedOption[];
  size?: "compact" | "regular";
  variant?: "default" | "rail";
  fullWidth?: boolean;
  className?: string;
}) {
  const groupId = useId();
  const helpId = help ? `${groupId}-help` : undefined;
  const errorId = error ? `${groupId}-error` : undefined;
  const describedByIds = [helpId, errorId].filter(Boolean).join(" ") || undefined;
  const isInvalid = Boolean(invalid || error);

  const control =
    variant === "rail" ? (
      <CoordinateRail
        label={label}
        options={options}
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        name={name}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedByIds}
        fullWidth={fullWidth}
        className={className}
      />
    ) : (
      <SDKSegment
        className={cx("yg-segment", className)}
        data-size={size}
        data-invalid={isInvalid || undefined}
        aria-label={label}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedByIds}
        name={name}
        value={value}
        disabled={disabled}
        loop={false}
        onValueChange={(v) => {
          if (v) onValueChange(v);
        }}
      >
        <SegmentedControlIndicator
          className="yg-selection-marker"
          data-ready=""
          aria-hidden="true"
        />
        {options.map((o) => (
          <SegmentedControlItem
            key={o.id}
            value={o.id}
            disabled={o.disabled}
            render={(props, state) => (
              <button {...props} data-state={state.checked ? "on" : "off"} />
            )}
          >
            <span>{o.label}</span>
            {o.count !== undefined && (
              <span className="yg-segment-count" aria-hidden="true">
                {o.count}
              </span>
            )}
          </SegmentedControlItem>
        ))}
      </SDKSegment>
    );

  if (!help && !error) return control;
  return (
    <div className="yg-field" data-invalid={isInvalid || undefined}>
      {control}
      {help && (
        <p id={helpId} className="yg-help">
          {help}
        </p>
      )}
      {error && (
        <p id={errorId} className="yg-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function nextTabIndex(
  key: string,
  index: number,
  length: number,
  step: number,
): number | undefined {
  switch (key) {
    case "ArrowRight":
      return (index + step + length) % length;
    case "ArrowLeft":
      return (index - step + length) % length;
    case "Home":
      return 0;
    case "End":
      return length - 1;
    default:
      return undefined;
  }
}

export function Tabs({
  label,
  items,
  value,
  onValueChange,
  presentation = "pill",
  transition = "optical",
  className,
}: {
  label: string;
  items: {
    id: string;
    label: string;
    panel?: ReactNode;
    icon?: IconName;
    count?: number;
    disabled?: boolean;
  }[];
  value: string;
  onValueChange: (id: string) => void;
  presentation?: "underline" | "pill" | "dock";
  transition?: "optical" | "none";
  className?: string;
}) {
  const list = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!list.current || !marker.current) return undefined;
    return animateTabMarker(marker.current, list.current, presentation);
  }, [presentation]);
  const enabled = items.filter((o) => !o.disabled);
  const selected = enabled.some((i) => i.id === value) ? value : enabled[0]?.id;
  const panelPaints = useRef<PanelPaints>(new Map());
  return (
    <SDKTabs
      className={cx("yg-tabs", className)}
      data-presentation={presentation}
      value={selected ?? null}
      onValueChange={(id) => {
        if (id !== null) onValueChange(id);
      }}
    >
      <TabsList
        ref={list}
        aria-label={label}
        onKeyDownCapture={(event) => {
          if (!(event.target instanceof HTMLElement)) return;
          const current = event.target.closest<HTMLButtonElement>('[role="tab"]');
          if (!items.some((item) => item.disabled)) return;
          if (
            !current ||
            !event.currentTarget.contains(current) ||
            !enabled.length ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey
          ) {
            return;
          }
          const index = enabled.findIndex((item) => item.id === current.dataset.ygTabId);
          if (index < 0) return;
          const step = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
          const next = nextTabIndex(event.key, index, enabled.length, step);
          const target = next === undefined ? undefined : enabled[next];
          if (!target) return;
          event.preventDefault();
          const id = target.id;
          [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')]
            .find((tab) => tab.dataset.ygTabId === id)
            ?.focus();
          onValueChange(id);
        }}
      >
        <TabsIndicator ref={marker} className="yg-selection-marker" aria-hidden="true" />
        {items.map((o) => (
          <TabsTab
            key={o.id}
            value={o.id}
            disabled={o.disabled}
            data-yg-tab-id={o.id}
            onClick={() => {
              if (o.id === selected) onValueChange(o.id);
            }}
            render={(props, state) => <button {...props} disabled={state.disabled} />}
          >
            {o.icon ? (
              <>
                <Icon name={o.icon} size={14} />
                <span className="yg-tab-label">
                  <span>{o.label}</span>
                </span>
              </>
            ) : (
              o.label
            )}
            {o.count !== undefined && (
              <span className="yg-segment-count" aria-hidden="true">
                {o.count}
              </span>
            )}
          </TabsTab>
        ))}
      </TabsList>
      {items.some((o) => o.panel !== undefined) &&
        items.map((o) => (
          <TabsPanel key={o.id} value={o.id} keepMounted tabIndex={0}>
            {transition === "optical" ? (
              <div className="yg-causal-shutter" data-mode="optical">
                <InkArrival active={selected === o.id} skipInitial panelPaints={panelPaints}>
                  {o.panel}
                </InkArrival>
              </div>
            ) : (
              o.panel
            )}
          </TabsPanel>
        ))}
    </SDKTabs>
  );
}

export function Pagination({
  page,
  pages,
  onPageChange,
  label = "Pages",
}: {
  page: number;
  pages: number;
  onPageChange: (page: number) => void;
  label?: string;
}) {
  const pageValue = useRef<HTMLSpanElement>(null);
  const previousPage = useRef<number | null>(null);
  useLayoutEffect(() => {
    const last = previousPage.current;
    if (pageValue.current && last !== null && last !== page) {
      pageValue.current.dataset.direction = page > last ? "next" : "previous";
    }
    previousPage.current = pages > 0 ? page : null;
  }, [page, pages]);
  if (pages < 1) return null;
  return (
    <SDKPagination
      aria-label={label}
      className="yg-inline yg-pagination"
      page={page}
      pageCount={pages}
      onPageChange={(next) => onPageChange(next)}
    >
      <PaginationPrevious render={<Button emphasis="quiet" size="compact" disabled={page <= 1} />}>
        Previous
      </PaginationPrevious>
      <span className="yg-meta" aria-live="polite">
        <span className="yg-pagination-value" key={page} ref={pageValue}>
          {page}
        </span>{" "}
        of {pages}
      </span>
      <PaginationNext render={<Button emphasis="quiet" size="compact" disabled={page >= pages} />}>
        Next
      </PaginationNext>
    </SDKPagination>
  );
}
