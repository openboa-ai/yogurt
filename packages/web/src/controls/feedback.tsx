"use client";
import {
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
  Meter as SDKMeter,
} from "@ui-sdk/react/meter";
import { Progress as SDKProgress } from "@ui-sdk/react/progress";
import {
  createToaster,
  Toast as SDKToast,
  ToastAction as SDKToastAction,
  ToastClose as SDKToastClose,
  ToastDescription as SDKToastDescription,
  ToastRegion as SDKToastRegion,
  ToastTitle as SDKToastTitle,
  toast,
} from "@ui-sdk/react/toast";
import { type ReactNode, useId, useState } from "react";
import { cssVars, cx, Icon, type Tone } from "../foundation/foundation.js";
import { IconButton } from "./actions.js";

const SKELETON_LINE_KEYS = [
  "skeleton-1",
  "skeleton-2",
  "skeleton-3",
  "skeleton-4",
  "skeleton-5",
  "skeleton-6",
  "skeleton-7",
  "skeleton-8",
] as const;

const PROGRESS_SEGMENT_KEYS = Array.from({ length: 32 }, (_, n) => `segment-${n + 1}`);

function progressSegmentState(
  index: number,
  filled: number,
  count: number,
): "empty" | "filled" | "active" {
  if (filled === 0 || index > filled - 1) return "empty";
  if (index < filled - 1 || filled === count) return "filled";
  return "active";
}

export { createToaster, toast };

export function Badge({
  children,
  tone = "neutral",
  variant = "soft",
  dot,
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  variant?: "soft" | "outline";
  dot?: boolean;
  className?: string;
}) {
  const isNumeric =
    typeof children === "number" || (typeof children === "string" && /^\d+$/.test(children.trim()));
  const showDot = dot ?? !isNumeric;
  return (
    <span
      className={cx("yg-badge", className)}
      data-tone={tone}
      data-variant={variant}
      data-dot={showDot ? "true" : undefined}
      data-numeric={isNumeric ? "true" : undefined}
    >
      {showDot && <span className="yg-badge-dot" aria-hidden="true" />}
      {children}
    </span>
  );
}

export function Status({
  children,
  tone = "neutral",
  pulse = false,
  dotOnly = false,
  label,
  className,
}: {
  children?: ReactNode;
  tone?: Exclude<Tone, "accent">;
  pulse?: boolean;
  dotOnly?: boolean;
  label?: string;
  className?: string;
}) {
  const visibleLabel = children ?? (dotOnly ? null : label);
  return (
    <span
      className={cx("yg-status", className)}
      data-tone={tone}
      data-pulse={pulse ? "true" : undefined}
      data-dot-only={dotOnly ? "true" : undefined}
      role="status"
      aria-label={dotOnly ? label : undefined}
    >
      <span aria-hidden="true" className="yg-status-dot" />
      {!dotOnly && visibleLabel != null && <span className="yg-status-label">{visibleLabel}</span>}
    </span>
  );
}

export function Notice({
  title,
  children,
  tone = "neutral",
  action,
  urgent = false,
  className,
}: {
  title: string;
  children?: ReactNode;
  tone?: Tone;
  action?: ReactNode;
  urgent?: boolean;
  className?: string;
}) {
  return (
    <div className={cx("yg-notice", className)} data-tone={tone} role={urgent ? "alert" : "note"}>
      <Icon
        name={
          tone === "danger" || tone === "warning"
            ? "alert"
            : tone === "success"
              ? "check-circle"
              : "info"
        }
        size={16}
      />
      <div className="yg-notice-body">
        <strong>{title}</strong>
        {children && <div>{children}</div>}
      </div>
      {action && <div className="yg-notice-action">{action}</div>}
    </div>
  );
}

export function Skeleton({
  label = "Loading",
  lines = 2,
  className,
}: {
  label?: string;
  lines?: number;
  className?: string;
}) {
  return (
    <div role="status" aria-label={label} className={cx("yg-skeleton", className)}>
      {SKELETON_LINE_KEYS.slice(0, Math.min(8, Math.max(1, lines))).map((lineKey) => (
        <span key={lineKey} aria-hidden="true" />
      ))}
    </div>
  );
}

export interface ProgressComparisonItem {
  id: string;
  label: string;
  value: number;
  tone?:
    | "chart-1"
    | "chart-2"
    | "chart-3"
    | "chart-4"
    | "neutral"
    | "brand"
    | "success"
    | "warning"
    | "danger";
}

export function Progress({
  label,
  value,
  max = 100,
  presentation = "bar",
  segments = 16,
  items,
  valueLabel,
  className,
}: {
  label: string;
  value?: number;
  max?: number;
  presentation?: "bar" | "segmented" | "comparison";
  segments?: number;
  items?: readonly ProgressComparisonItem[];
  valueLabel?: string;
  className?: string;
}) {
  const progressId = useId();
  const limit = Number.isFinite(max) ? Math.max(1, max) : 100;
  const current =
    value !== undefined && Number.isFinite(value) ? Math.min(limit, Math.max(0, value)) : undefined;
  const completion = current === undefined ? undefined : current / limit;
  const count = Math.min(32, Math.max(4, Math.round(segments)));
  const filled =
    completion === undefined ? 0 : Math.min(count, Math.max(0, Math.round(completion * count)));

  if (presentation === "comparison" && items && items.length > 0) {
    const total = items.reduce((sum, item) => sum + Math.max(0, item.value), 0) || 1;
    return (
      <section className={cx("yg-progress yg-progress-comparison", className)} aria-label={label}>
        <div className="yg-progress-head">
          <span>{label}</span>
          {valueLabel && <span className="yg-meta">{valueLabel}</span>}
        </div>
        <div className="yg-comparison-track" aria-hidden="true">
          {items.map((item, idx) => (
            <span
              key={item.id}
              className="yg-comparison-segment"
              data-tone={item.tone ?? `chart-${(idx % 8) + 1}`}
              style={cssVars({
                "--yg-segment-size": `${(Math.max(0, item.value) / total) * 100}%`,
              })}
            />
          ))}
        </div>
        <div className="yg-comparison-legend">
          {items.map((item, idx) => (
            <span key={item.id} className="yg-comparison-item">
              <i data-tone={item.tone ?? `chart-${(idx % 8) + 1}`} aria-hidden="true" />
              <span>{item.label}</span>
              <span className="yg-meta">
                {Math.round((Math.max(0, item.value) / total) * 100)}%
              </span>
            </span>
          ))}
        </div>
      </section>
    );
  }

  return (
    <label
      htmlFor={progressId}
      className={cx("yg-progress", className)}
      data-presentation={presentation}
    >
      <span>
        <span className="yg-progress-label">{label}</span>
        {(valueLabel !== undefined || completion !== undefined) && (
          <span className="yg-meta" aria-hidden="true">
            {valueLabel ?? `${Math.round((completion ?? 0) * 100)}%`}
          </span>
        )}
      </span>
      <SDKProgress
        value={current ?? null}
        max={limit}
        render={(props) => <progress {...props} id={progressId} value={current} max={limit} />}
      />
      {presentation === "segmented" ? (
        <span
          className="yg-progress-segments"
          aria-hidden="true"
          style={cssVars({ "--yg-progress-segments": count })}
        >
          {PROGRESS_SEGMENT_KEYS.slice(0, count).map((segKey, index) => (
            <span
              key={segKey}
              className="yg-progress-segment"
              data-state={progressSegmentState(index, filled, count)}
            />
          ))}
        </span>
      ) : (
        <span
          className="yg-progress-track"
          aria-hidden="true"
          style={cssVars({ "--yg-progress-completion": completion })}
        >
          <span />
        </span>
      )}
    </label>
  );
}

export interface MeterCategory {
  id: string;
  label: string;
  amount: number;
  detail?: ReactNode;
}

export function Meter({
  label,
  used,
  capacity,
  unit = "%",
  categories = [],
  className,
}: {
  label: string;
  used: number;
  capacity: number;
  unit?: string;
  categories?: readonly MeterCategory[];
  className?: string;
}) {
  const id = useId();
  const [expanded, setExpanded] = useState<string | null>(null);
  const known = Number.isFinite(used) && Number.isFinite(capacity) && capacity > 0 && used >= 0;
  const clamped = known ? Math.min(used, capacity) : 0;
  const ratio = known ? clamped / capacity : 0;
  let remaining = clamped;
  const breakdown = categories.filter((c) => Number.isFinite(c.amount) && c.amount > 0);
  const bars = breakdown.map<{ id?: string; fraction: number; tone?: number }>(
    (category, index) => {
      const amount = Math.min(category.amount, remaining);
      remaining -= amount;
      return { id: category.id, fraction: known ? amount / capacity : 0, tone: index % 4 };
    },
  );
  if (remaining > 0) bars.push({ fraction: remaining / capacity });
  const highlighted = bars.some((bar) => bar.id === expanded && bar.fraction > 0);

  return (
    <section
      className={cx("yg-storage-meter", className)}
      data-full={ratio >= 1 || undefined}
      aria-labelledby={id}
    >
      {known ? (
        <SDKMeter
          value={clamped}
          min={0}
          max={capacity}
          aria-valuetext={`${used} of ${capacity} ${unit} used`}
        >
          <div className="yg-storage-head">
            <MeterLabel id={id} className="yg-storage-heading">
              {label}
            </MeterLabel>
            <MeterValue className="yg-storage-amount">
              {() => (
                <>
                  <strong className="yg-storage-count">{used}</strong>
                  <b>{unit}</b>
                  <span>
                    of {capacity} {unit}
                  </span>
                </>
              )}
            </MeterValue>
          </div>
          {bars.length > 1 ? (
            <MeterTrack className="yg-storage-bar" data-highlight={highlighted || undefined}>
              {bars.map(({ id: categoryId, fraction, tone }, idx) => (
                <span
                  key={categoryId ?? `rem-${idx}`}
                  data-tone={tone}
                  data-selected={categoryId === expanded || undefined}
                  style={cssVars({ "--yg-storage-size": `${fraction * 100}%` })}
                />
              ))}
            </MeterTrack>
          ) : (
            <MeterTrack className="yg-storage-bar">
              <MeterIndicator className="yg-storage-indicator" />
            </MeterTrack>
          )}
          {breakdown.length > 0 && (
            <ul className="yg-storage-categories">
              {breakdown.map((category, index) => {
                const opened = expanded === category.id;
                const detailId = `${id}-category-${index}`;
                return (
                  <li key={category.id} data-open={opened || undefined}>
                    <button
                      type="button"
                      onClick={() => setExpanded(opened ? null : category.id)}
                      aria-expanded={category.detail ? opened : undefined}
                      aria-pressed={category.detail ? undefined : opened}
                      aria-controls={category.detail ? detailId : undefined}
                    >
                      <span className="yg-storage-dot" data-tone={index % 4} aria-hidden="true" />
                      <span>{category.label}</span>
                      <span className="yg-storage-category-amount">
                        {category.amount} {unit}
                      </span>
                    </button>
                    {category.detail && (
                      <div className="yg-storage-reveal" id={detailId} inert={!opened}>
                        <div>
                          <div className="yg-storage-category-detail">{category.detail}</div>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </SDKMeter>
      ) : (
        <>
          <strong id={id} className="yg-storage-heading">
            {label}
          </strong>
          <span className="yg-help">Capacity unavailable</span>
        </>
      )}
    </section>
  );
}

export function Toast({
  message,
  onDismiss,
  tone = "neutral",
}: {
  message: string;
  onDismiss: () => void;
  tone?: "neutral" | "success" | "warning" | "danger";
}) {
  return (
    <div className="yg-toast" data-tone={tone !== "neutral" ? tone : undefined}>
      <span role="status">{message}</span>
      <IconButton label="Dismiss notification" icon="close" size="compact" onClick={onDismiss} />
    </div>
  );
}

export function ToastViewport({
  toaster,
  label = "Notifications",
  className,
}: {
  toaster?: ReturnType<typeof createToaster<ReactNode>>;
  label?: string;
  className?: string;
}) {
  return (
    <SDKToastRegion
      toaster={toaster}
      aria-label={label}
      className={cx("yg-toast-viewport", className)}
    >
      {() => (
        <SDKToast className="yg-toast yg-sdk-toast">
          <div className="yg-toast-body">
            <SDKToastTitle className="yg-toast-title" />
            <SDKToastDescription className="yg-toast-desc" />
          </div>
          <SDKToastAction className="yg-button" data-emphasis="soft" data-control-size="compact" />
          <SDKToastClose
            className="yg-button yg-icon-button"
            data-emphasis="quiet"
            data-control-size="compact"
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={14} />
          </SDKToastClose>
        </SDKToast>
      )}
    </SDKToastRegion>
  );
}
