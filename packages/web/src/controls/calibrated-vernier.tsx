"use client";
import { type KeyboardEvent, type PointerEvent, useEffect, useId, useRef, useState } from "react";
import { isNodeRtl } from "../foundation/bayer-shutter.js";
import { cssVars, cx } from "../foundation/foundation.js";
import { countDecimalPlaces } from "./atelier-shared.js";

/* ============================================================================
 * 5. CalibratedVernier — Unboxed Direct-Edit Radio Dial + Single Matte Orange Needle
 * ========================================================================== */

const VERNIER_TICKS: readonly {
  readonly id: string;
  readonly ratio: number;
  readonly major: boolean;
}[] = Array.from({ length: 25 }, (_, pos) => ({
  id: `vt-${pos}`,
  ratio: pos / 24,
  major: pos % 6 === 0,
}));

function resolveVernierKeyValue(
  key: string,
  clamped: number,
  min: number,
  max: number,
  step: number,
  largeStep: number,
  rtl: boolean,
): number | null {
  if (key === "ArrowUp" || (rtl ? key === "ArrowLeft" : key === "ArrowRight")) {
    return clamped + step;
  }
  if (key === "ArrowDown" || (rtl ? key === "ArrowRight" : key === "ArrowLeft")) {
    return clamped - step;
  }
  if (key === "PageUp") return clamped + largeStep;
  if (key === "PageDown") return clamped - largeStep;
  if (key === "Home") return min;
  if (key === "End") return max;
  return null;
}

const NUMERIC_DRAFT_RE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;

function parseVernierDraft(raw: string, unit: string): number | null {
  let text = raw
    .trim()
    .replace(/\u2212/g, "-")
    .replace(/,/g, "");
  const trimmedUnit = unit.trim();
  if (trimmedUnit && text.toLowerCase().endsWith(trimmedUnit.toLowerCase())) {
    text = text.slice(0, -trimmedUnit.length).trim();
  }
  if (!NUMERIC_DRAFT_RE.test(text)) return null;
  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : null;
}

export interface CalibratedVernierProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  /** Optional safe-band reference mark rendered directly on the scale. */
  limit?: number;
  /** Optional quiet status caption on the right side (auto-computed when limit is set). */
  statusText?: string;
  /** Show compact − / + tactile detent steppers beside the readout (default true). */
  showSteppers?: boolean;
  disabled?: boolean;
  onValueChange: (value: number) => void;
  /** Normalized horizontal drag gaze (-1..1), for coupling LivingCultureAvatar eyes. */
  onGazeChange?: (norm: number | null) => void;
  formatValue?: (value: number) => string;
  className?: string;
}

function resolveVernierStatus(
  clamped: number,
  limit: number | undefined,
  unit: string,
  statusText: string | undefined,
): { readonly text: string | null; readonly breached: boolean } {
  if (statusText !== undefined) {
    const breached = limit !== undefined && Number.isFinite(limit) && clamped > limit;
    return { text: statusText, breached };
  }
  if (limit === undefined || !Number.isFinite(limit)) {
    return { text: null, breached: false };
  }
  const breached = clamped > limit;
  const suffix = unit ? unit : "";
  return {
    text: breached
      ? `\u00d7 exceeds ${limit}${suffix} limit`
      : `= within ${limit}${suffix} safe band`,
    breached,
  };
}

function resolveLimitInfo(
  limit: number | undefined,
  min: number,
  max: number,
  span: number,
): { readonly index: number; readonly pct: number } {
  if (limit === undefined || !Number.isFinite(limit) || limit < min || limit > max) {
    return { index: -1, pct: 0 };
  }
  const ratio = (limit - min) / span;
  return {
    index: Math.round(ratio * (VERNIER_TICKS.length - 1)),
    pct: Number((ratio * 100).toFixed(3)),
  };
}

function VernierSteppers({
  label,
  disabled,
  canDecrease,
  canIncrease,
  onDecrease,
  onIncrease,
}: {
  label: string;
  disabled: boolean;
  canDecrease: boolean;
  canIncrease: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  return (
    <div className="yg-detent-pair">
      <button
        type="button"
        className="yg-detent-btn"
        disabled={disabled || !canDecrease}
        aria-label={`Decrease ${label}`}
        onClick={onDecrease}
      >
        {"\u2212"}
      </button>
      <button
        type="button"
        className="yg-detent-btn"
        disabled={disabled || !canIncrease}
        aria-label={`Increase ${label}`}
        onClick={onIncrease}
      >
        +
      </button>
    </div>
  );
}

function handleVernierEditorKey(
  event: KeyboardEvent<HTMLInputElement>,
  onCommit: () => void,
  onCancel: () => void,
) {
  if (event.key === "Enter") {
    event.preventDefault();
    onCommit();
  } else if (event.key === "Escape") {
    event.preventDefault();
    onCancel();
  }
}

function VernierFigure({
  label,
  editing,
  disabled,
  draft,
  numberDisplay,
  formatted,
  unit,
  showUnit,
  inputRef,
  onDraftChange,
  onStartEdit,
  onCommit,
  onCancel,
}: {
  label: string;
  editing: boolean;
  disabled: boolean;
  draft: string;
  numberDisplay: string;
  formatted: string;
  unit: string;
  showUnit: boolean;
  inputRef: { current: HTMLInputElement | null };
  onDraftChange: (value: string) => void;
  onStartEdit: () => void;
  onCommit: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="yg-vernier-figure-row">
      {editing && !disabled ? (
        <input
          ref={inputRef}
          type="text"
          inputMode="decimal"
          className="yg-vernier-input"
          aria-label={`Edit ${label}`}
          disabled={disabled}
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          onBlur={onCommit}
          onKeyDown={(event) => handleVernierEditorKey(event, onCommit, onCancel)}
        />
      ) : (
        <button
          type="button"
          className="yg-vernier-readout"
          disabled={disabled}
          aria-label={`Edit ${label}, current value ${formatted}`}
          onClick={onStartEdit}
        >
          {numberDisplay}
        </button>
      )}
      {showUnit && (
        <span className="yg-vernier-unit" aria-hidden="true">
          {unit}
        </span>
      )}
    </div>
  );
}

function resolveVernierGeometry(value: number, min: number, max: number, step: number) {
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max >= safeMin ? max : safeMin;
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const span = safeMax > safeMin ? safeMax - safeMin : 1;
  const hasFiniteValue = Number.isFinite(value);
  const finiteValue = hasFiniteValue ? value : safeMin;
  const clamped = Math.max(safeMin, Math.min(safeMax, finiteValue));
  const ratio = hasFiniteValue && safeMax > safeMin ? (clamped - safeMin) / span : 0;
  const pct = Number((ratio * 100).toFixed(3));
  const decimals = Math.min(
    15,
    Math.max(
      countDecimalPlaces(safeStep),
      countDecimalPlaces(safeMin),
      countDecimalPlaces(safeMax),
    ),
  );
  return { safeMin, safeMax, safeStep, span, hasFiniteValue, clamped, ratio, pct, decimals };
}

function resolveVernierPresentation({
  hasFiniteValue,
  clamped,
  safeMin,
  safeMax,
  limit,
  unit,
  statusText,
  formatValue,
}: {
  hasFiniteValue: boolean;
  clamped: number;
  safeMin: number;
  safeMax: number;
  limit: number | undefined;
  unit: string;
  statusText: string | undefined;
  formatValue: ((value: number) => string) | undefined;
}) {
  if (!hasFiniteValue) {
    return {
      numberDisplay: "—",
      formatted: "Unavailable",
      status: { text: statusText ?? null, breached: false },
      canDecrease: false,
      canIncrease: safeMax > safeMin,
    };
  }
  const numberDisplay = formatValue ? formatValue(clamped) : String(clamped);
  const formatted = formatValue ? numberDisplay : `${clamped}${unit ? ` ${unit}` : ""}`;
  return {
    numberDisplay,
    formatted,
    status: resolveVernierStatus(clamped, limit, unit, statusText),
    canDecrease: clamped > safeMin,
    canIncrease: clamped < safeMax,
  };
}

export function CalibratedVernier({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  limit,
  statusText,
  showSteppers = true,
  disabled = false,
  onValueChange,
  onGazeChange,
  formatValue,
  className,
}: CalibratedVernierProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);
  const draggingRef = useRef(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const labelId = useId();

  useEffect(() => {
    if (disabled) {
      setEditing(false);
      return;
    }
    if (!editing) return;
    editInputRef.current?.focus();
    editInputRef.current?.select();
  }, [disabled, editing]);

  const { safeMin, safeMax, safeStep, span, hasFiniteValue, clamped, ratio, pct, decimals } =
    resolveVernierGeometry(value, min, max, step);
  const { numberDisplay, formatted, status, canDecrease, canIncrease } = resolveVernierPresentation(
    {
      hasFiniteValue,
      clamped,
      safeMin,
      safeMax,
      limit,
      unit,
      statusText,
      formatValue,
    },
  );
  const limitInfo = resolveLimitInfo(limit, safeMin, safeMax, span);
  const limitTickIndex = limitInfo.index;
  const hasLimit = limitTickIndex >= 0;

  function emitIfChanged(next: number) {
    if (!hasFiniteValue || next !== clamped) onValueChange(next);
  }

  function quantize(raw: number): number {
    if (!Number.isFinite(raw)) return clamped;
    const snapped = safeMin + Math.round((raw - safeMin) / safeStep) * safeStep;
    const rounded = Number(snapped.toFixed(decimals));
    return Math.max(safeMin, Math.min(safeMax, rounded));
  }

  function updateFromClientX(clientX: number) {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const screenNorm = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const norm = isNodeRtl(track) ? 1 - screenNorm : screenNorm;
    const next = quantize(safeMin + norm * span);
    emitIfChanged(next);
    onGazeChange?.(screenNorm * 2 - 1);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (disabled) return;
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.focus();
    updateFromClientX(event.clientX);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current || disabled) return;
    updateFromClientX(event.clientX);
  }

  function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    onGazeChange?.(null);
  }

  function handleSliderKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled) return;
    const largeStep = Math.max(safeStep, quantize(safeMin + span * 0.1) - safeMin);
    const raw = resolveVernierKeyValue(
      event.key,
      clamped,
      safeMin,
      safeMax,
      safeStep,
      largeStep,
      isNodeRtl(trackRef.current),
    );
    if (raw === null) return;
    event.preventDefault();
    emitIfChanged(quantize(raw));
  }

  function commitDraft() {
    if (!disabled) {
      const parsed = parseVernierDraft(draft, unit);
      if (parsed !== null) emitIfChanged(quantize(parsed));
    }
    setEditing(false);
  }

  function stepBy(delta: number) {
    if (disabled) return;
    emitIfChanged(quantize(clamped + delta));
  }

  return (
    <div
      className={cx("yg-vernier", className)}
      data-disabled={disabled || undefined}
      data-unavailable={!hasFiniteValue ? "true" : undefined}
      style={cssVars({
        "--yg-vernier-pct": `${pct}%`,
        "--yg-vernier-limit-pct": `${limitInfo.pct}%`,
      })}
    >
      <div className="yg-vernier-head">
        <div className="yg-vernier-left">
          <span id={labelId} className="yg-vernier-label">
            {label}
          </span>
          <VernierFigure
            label={label}
            editing={editing}
            disabled={disabled}
            draft={draft}
            numberDisplay={numberDisplay}
            formatted={formatted}
            unit={unit}
            showUnit={Boolean(hasFiniteValue && unit && !formatValue)}
            inputRef={editInputRef}
            onDraftChange={setDraft}
            onStartEdit={() => {
              if (disabled) return;
              setDraft(hasFiniteValue ? String(clamped) : "");
              setEditing(true);
            }}
            onCommit={commitDraft}
            onCancel={() => setEditing(false)}
          />
        </div>
        {(status.text || showSteppers) && (
          <div className="yg-vernier-right">
            {status.text && (
              <span className="yg-vernier-band" data-breached={status.breached || undefined}>
                {status.text}
              </span>
            )}
            {showSteppers && (
              <VernierSteppers
                label={label}
                disabled={disabled}
                canDecrease={canDecrease}
                canIncrease={canIncrease}
                onDecrease={() => stepBy(-safeStep)}
                onIncrease={() => stepBy(safeStep)}
              />
            )}
          </div>
        )}
      </div>
      <div
        ref={trackRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        className="yg-vernier-track"
        aria-labelledby={labelId}
        aria-valuemin={safeMin}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        aria-valuetext={formatted}
        aria-disabled={disabled || undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onKeyDown={handleSliderKeyDown}
      >
        <div className="yg-vernier-ticks" aria-hidden="true">
          {VERNIER_TICKS.map((tick, idx) => (
            <span
              key={tick.id}
              className="yg-vernier-tick"
              data-major={tick.major || undefined}
              data-passed={(hasFiniteValue && tick.ratio <= ratio + 0.001) || undefined}
              data-limit={idx === limitTickIndex || undefined}
            />
          ))}
        </div>
        <span className="yg-vernier-needle" aria-hidden="true" />
      </div>
      <div className="yg-vernier-bounds" aria-hidden="true">
        <span>
          {safeMin}
          {unit}
        </span>
        {hasLimit && (
          <span className="yg-vernier-limit-label">
            {limit}
            {unit} limit
          </span>
        )}
        <span>
          {safeMax}
          {unit}
        </span>
      </div>
    </div>
  );
}
