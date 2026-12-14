"use client";
import { cx } from "../foundation/foundation.js";
import { countDecimalPlaces } from "./atelier-shared.js";

/* ============================================================================
 * 6. GuardbandTray — Flush Single-Strip 16-Dot Register (Zero Colored Borders)
 * ========================================================================== */

const GUARDBAND_SLOT_IDS: readonly string[] = Array.from({ length: 32 }, (_, pos) => `gb-${pos}`);

export interface GuardbandTrayProps {
  label: string;
  value: number;
  limit: number;
  max: number;
  unit?: string;
  slots?: number;
  detail?: string;
  /** Optional interactive steppers inside the recessed strip. */
  step?: number;
  onValueChange?: (next: number) => void;
  className?: string;
}

interface GuardbandComputation {
  readonly unavailable: boolean;
  readonly breached: boolean;
  readonly safeMax: number;
  readonly clampedValue: number;
  readonly clampedLimit: number;
  readonly visualFilledSlots: number;
  readonly visualLimitSlot: number | null;
  readonly readingText: string;
  readonly statusText: string;
  readonly meterText: string;
}

function resolveGuardbandScale(value: number, limit: number, max: number): number {
  if (Number.isFinite(max) && max > 0) return max;
  const maxLimit = Number.isFinite(limit) && limit > 0 ? limit : 0;
  const maxValue = Number.isFinite(value) && value > 0 ? value : 0;
  return Math.max(1, maxLimit, maxValue);
}

function buildUnavailableGuardband(
  value: number,
  limit: number,
  safeMax: number,
  safeSlots: number,
  suffix: string,
): GuardbandComputation {
  const hasValue = Number.isFinite(value);
  const hasLimit = Number.isFinite(limit);
  const clampedLimit = hasLimit ? Math.max(0, Math.min(safeMax, limit)) : 0;
  const limitSlot = hasLimit ? Math.round((clampedLimit / safeMax) * safeSlots) : null;
  const valueLabel = hasValue ? `${value}${suffix}` : "\u00d7 unavailable";
  const limitLabel = hasLimit ? `${limit}${suffix}` : "\u00d7 unavailable";
  return {
    unavailable: true,
    breached: false,
    safeMax,
    clampedValue: 0,
    clampedLimit,
    visualFilledSlots: 0,
    visualLimitSlot: limitSlot,
    readingText: `${valueLabel} / ${limitLabel}`,
    statusText: "\u00d7 reading unavailable",
    meterText: `Reading unavailable (${valueLabel} of ${limitLabel} limit)`,
  };
}

function resolveGuardbandState(
  value: number,
  limit: number,
  max: number,
  safeSlots: number,
  suffix: string,
): GuardbandComputation {
  const safeMax = resolveGuardbandScale(value, limit, max);
  if (!Number.isFinite(value) || !Number.isFinite(limit)) {
    return buildUnavailableGuardband(value, limit, safeMax, safeSlots, suffix);
  }

  const clampedValue = Math.max(0, Math.min(safeMax, value));
  const clampedLimit = Math.max(0, Math.min(safeMax, limit));
  const filledSlots = Math.round((clampedValue / safeMax) * safeSlots);
  const limitSlot = Math.round((clampedLimit / safeMax) * safeSlots);
  const breached = value > limit;
  const visualLimitSlot = breached ? Math.min(limitSlot, safeSlots - 1) : limitSlot;
  const visualFilledSlots = breached ? Math.max(filledSlots, visualLimitSlot + 1) : filledSlots;
  const deltaDecimals = Math.min(
    15,
    Math.max(4, countDecimalPlaces(value), countDecimalPlaces(limit)),
  );
  const delta = Number(Math.abs(value - limit).toFixed(deltaDecimals));

  return {
    unavailable: false,
    breached,
    safeMax,
    clampedValue,
    clampedLimit,
    visualFilledSlots,
    visualLimitSlot,
    readingText: `${value}${suffix} / ${limit}${suffix}`,
    statusText: breached
      ? `\u00d7 +${delta}${suffix} over guardband`
      : `= ${delta}${suffix} headroom`,
    meterText: `${value}${suffix} of ${limit}${suffix} limit`,
  };
}

export function GuardbandTray({
  label,
  value,
  limit,
  max,
  unit = "",
  slots = 16,
  detail,
  step = 1,
  onValueChange,
  className,
}: GuardbandTrayProps) {
  const safeSlots = Number.isFinite(slots) ? Math.max(4, Math.min(32, Math.round(slots))) : 16;
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const suffix = unit ? ` ${unit}` : "";
  const state = resolveGuardbandState(value, limit, max, safeSlots, suffix);
  const stepDecimals = Math.min(
    15,
    Math.max(
      countDecimalPlaces(value),
      countDecimalPlaces(safeStep),
      countDecimalPlaces(state.safeMax),
    ),
  );
  const stepGuardband = (delta: number) => {
    const bounded = delta < 0 ? Math.max(0, value + delta) : Math.min(state.safeMax, value + delta);
    const next = Number(bounded.toFixed(stepDecimals));
    if (next !== value) onValueChange?.(next);
  };
  const activeSlots = GUARDBAND_SLOT_IDS.slice(0, safeSlots);

  return (
    <section
      className={cx("yg-guardband", className)}
      data-breached={state.breached || undefined}
      data-unavailable={state.unavailable || undefined}
      aria-label={label}
    >
      {!state.unavailable && (
        <meter
          className="yg-guardband-meter"
          aria-label={label}
          min={0}
          max={state.safeMax}
          high={state.clampedLimit}
          value={state.clampedValue}
        >
          {state.meterText}
        </meter>
      )}
      <div className="yg-guardband-head">
        <span className="yg-guardband-label">
          {label}
          {detail && <span className="yg-guardband-detail"> · {detail}</span>}
        </span>
        <span
          className="yg-guardband-status"
          data-breached={state.breached || undefined}
          data-unavailable={state.unavailable || undefined}
        >
          {state.statusText}
        </span>
      </div>
      <div className="yg-guardband-tray">
        <div className="yg-guardband-val-box">
          <span className="yg-guardband-reading">{state.readingText}</span>
          {onValueChange && !state.unavailable && (
            <div className="yg-detent-pair">
              <button
                type="button"
                className="yg-detent-btn"
                disabled={value <= 0}
                aria-label={`Decrease ${label}`}
                onClick={() => stepGuardband(-safeStep)}
              >
                {"\u2212"}
              </button>
              <button
                type="button"
                className="yg-detent-btn"
                disabled={value >= state.safeMax}
                aria-label={`Increase ${label}`}
                onClick={() => stepGuardband(safeStep)}
              >
                +
              </button>
            </div>
          )}
        </div>
        <div className="yg-guardband-bar" aria-hidden="true">
          {activeSlots.map((slotId, idx) => {
            const filled = idx < state.visualFilledSlots;
            const isOver =
              state.breached &&
              filled &&
              state.visualLimitSlot !== null &&
              idx >= state.visualLimitSlot;
            const isThreshold = state.visualLimitSlot !== null && idx === state.visualLimitSlot;
            return (
              <span
                key={slotId}
                className="yg-guardband-slot"
                data-filled={filled || undefined}
                data-over={isOver || undefined}
                data-threshold={isThreshold || undefined}
              >
                {isOver ? (
                  <span className="yg-guardband-breach">{"\u00d7"}</span>
                ) : (
                  <span className="yg-guardband-dot" />
                )}
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}
