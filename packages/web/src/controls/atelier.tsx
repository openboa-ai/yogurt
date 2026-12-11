"use client";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cssVars, cx } from "../foundation/foundation.js";

/* ============================================================================
 * 1. KineticGlyph — Vector 8-Glyph Causal Instrument (. + − = × * 1 0)
 * ========================================================================== */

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

/* ============================================================================
 * 2. CausalShutter — Directional Optical Glyph Shutter & 4x4 Bayer Sweep
 * ========================================================================== */

const OPTICAL_GLYPHS = [".", "+", "\u2212", "=", "\u00d7", "*", "1", "0"] as const;
const BAYER_4X4_CELLS: readonly { readonly id: string; readonly threshold: number }[] = [
  0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5,
].map((rank, pos) => ({ id: `bayer-${pos}`, threshold: rank / 16 }));

export interface CausalShutterProps {
  /** "optical" = directional 8-glyph shutter on triggerKey change; "bayer" = 4x4 Matte Mandarin commitment sweep driven by progress (0..1). */
  mode?: "optical" | "bayer";
  /** Increment or change this key to fire a single <= 260ms causal optical shutter sweep. */
  triggerKey?: string | number;
  /** Normalized progress (0..1) for mode="bayer". At 0 the sweep stays completely quiet. */
  progress?: number;
  children?: ReactNode;
  className?: string;
}

export function CausalShutter({
  mode = "optical",
  triggerKey = 0,
  progress = 0,
  children,
  className,
}: CausalShutterProps) {
  const [sweeping, setSweeping] = useState(false);
  const previousKey = useRef(triggerKey);

  useLayoutEffect(() => {
    if (mode !== "optical") {
      previousKey.current = triggerKey;
      setSweeping(false);
      return;
    }
    if (previousKey.current === triggerKey) return;
    previousKey.current = triggerKey;
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setSweeping(false);
      return;
    }
    setSweeping(true);
    const timer = setTimeout(() => setSweeping(false), 260);
    return () => {
      clearTimeout(timer);
      setSweeping(false);
    };
  }, [mode, triggerKey]);

  const clamped = Math.max(0, Math.min(1, progress));
  const bayerActive = mode === "bayer" && clamped > 0;

  return (
    <div
      className={cx("yg-causal-shutter", className)}
      data-mode={mode}
      data-sweeping={sweeping || undefined}
      data-bayer-active={bayerActive || undefined}
    >
      <div className="yg-causal-shutter-content">{children}</div>
      {mode === "optical" && sweeping && (
        <div className="yg-shutter-veil" aria-hidden="true">
          {OPTICAL_GLYPHS.map((glyph, index) => (
            <span
              key={glyph}
              className="yg-shutter-cell"
              style={cssVars({ "--yg-shutter-index": index })}
            >
              {glyph}
            </span>
          ))}
        </div>
      )}
      {mode === "bayer" && bayerActive && (
        <div className="yg-bayer-grid" aria-hidden="true">
          {BAYER_4X4_CELLS.map((cell) => (
            <span
              key={cell.id}
              className="yg-bayer-cell"
              data-lit={clamped > cell.threshold || undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 3. BinaryGate — Machined Twin-Chamber [ 0 | •1 ] Switch
 * ========================================================================== */

export interface BinaryGateProps {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  offLabel?: string;
  onLabel?: string;
  description?: string;
  className?: string;
}

export function BinaryGate({
  label,
  checked,
  onCheckedChange,
  disabled = false,
  offLabel = "0",
  onLabel = "1",
  description,
  className,
}: BinaryGateProps) {
  const labelId = useId();
  const descriptionId = useId();
  const inlineMode = !description;

  const gateButton = (
    <button
      type="button"
      role="switch"
      className="yg-binary-gate"
      aria-checked={checked}
      aria-labelledby={labelId}
      aria-describedby={description ? descriptionId : undefined}
      disabled={disabled}
      data-armed={checked || undefined}
      onClick={() => {
        if (!disabled) onCheckedChange(!checked);
      }}
    >
      {!disabled && <span className="yg-binary-gate-carriage" aria-hidden="true" />}
      <span className="yg-binary-gate-slot" data-active={!checked || undefined}>
        {offLabel}
      </span>
      <span className="yg-binary-gate-slot" data-active={checked || undefined}>
        <span className="yg-binary-gate-dot" aria-hidden="true" />
        {onLabel}
      </span>
    </button>
  );

  if (inlineMode) {
    return (
      <div className={cx("yg-binary-gate-unit", className)} data-disabled={disabled || undefined}>
        {gateButton}
        <span id={labelId} className="yg-binary-gate-label">
          {label}
        </span>
      </div>
    );
  }

  return (
    <div className={cx("yg-binary-gate-field", className)} data-disabled={disabled || undefined}>
      <div className="yg-binary-gate-copy">
        <span id={labelId} className="yg-binary-gate-label">
          {label}
        </span>
        <span id={descriptionId} className="yg-help">
          {description}
        </span>
      </div>
      {gateButton}
    </div>
  );
}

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
  /** Stretch across the available container width (default false for compact inline channels). */
  fullWidth?: boolean;
  className?: string;
}

function isElementRtl(node: Element | null): boolean {
  return (
    node !== null &&
    typeof window !== "undefined" &&
    typeof window.getComputedStyle === "function" &&
    window.getComputedStyle(node).direction === "rtl"
  );
}

function railKeyStep(key: string, rtl: boolean): "next" | "prev" | "first" | "last" | null {
  if (key === "ArrowDown" || (rtl ? key === "ArrowLeft" : key === "ArrowRight")) return "next";
  if (key === "ArrowUp" || (rtl ? key === "ArrowRight" : key === "ArrowLeft")) return "prev";
  if (key === "Home") return "first";
  if (key === "End") return "last";
  return null;
}

export function CoordinateRail({
  label,
  options,
  value,
  onValueChange,
  fullWidth = false,
  className,
}: CoordinateRailProps) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const selectedIndex = options.findIndex((item) => item.id === value);
  const activeIndex = Math.max(0, selectedIndex);
  const firstEnabledIndex = options.findIndex((item) => !item.disabled);
  const tabStopIndex =
    selectedIndex >= 0 && !options[selectedIndex]?.disabled ? selectedIndex : firstEnabledIndex;

  function moveFocus(startIndex: number, step: number) {
    if (!options.length) return;
    let next = startIndex;
    for (let i = 0; i < options.length; i += 1) {
      next = (next + step + options.length) % options.length;
      const candidate = options[next];
      if (candidate && !candidate.disabled) {
        onValueChange(candidate.id);
        itemRefs.current[next]?.focus();
        return;
      }
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const action = railKeyStep(event.key, isElementRtl(event.currentTarget));
    if (!action) return;
    event.preventDefault();
    if (action === "next") moveFocus(index, 1);
    else if (action === "prev") moveFocus(index, -1);
    else if (action === "first") moveFocus(options.length - 1, 1);
    else moveFocus(0, -1);
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cx("yg-coordinate-rail", className)}
      data-full={fullWidth || undefined}
      style={cssVars({
        "--yg-rail-count": Math.max(1, options.length),
        "--yg-rail-index": activeIndex,
      })}
    >
      <span className="yg-coordinate-rail-carriage" aria-hidden="true" />
      {options.map((option, index) => {
        const selected = option.id === value;
        const code = option.index === undefined ? String(index + 1).padStart(2, "0") : option.index;
        return (
          <button
            key={option.id}
            ref={(node) => {
              itemRefs.current[index] = node;
            }}
            type="button"
            role="tab"
            className="yg-coordinate-rail-item"
            aria-selected={selected}
            disabled={option.disabled}
            tabIndex={index === tabStopIndex ? 0 : -1}
            data-selected={selected || undefined}
            onClick={() => {
              if (!option.disabled) onValueChange(option.id);
            }}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {code && <span className="yg-coordinate-rail-index">{code}</span>}
            <span className="yg-coordinate-rail-label">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * 5. CalibratedVernier — Unboxed Direct-Edit Radio Dial + Single #EB8434 Needle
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

function countDecimalPlaces(num: number): number {
  if (!Number.isFinite(num)) return 0;
  const text = num.toString().toLowerCase();
  if (text.includes("e-")) {
    const [mantissa = "", expPart = "0"] = text.split("e-");
    const frac = mantissa.includes(".") ? (mantissa.split(".")[1]?.length ?? 0) : 0;
    return frac + Number.parseInt(expPart, 10);
  }
  return text.includes(".") ? (text.split(".")[1]?.length ?? 0) : 0;
}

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

  const span = Math.max(step, max - min);
  const clamped = Math.max(min, Math.min(max, value));
  const ratio = (clamped - min) / span;
  const pct = Number((ratio * 100).toFixed(3));
  const numberDisplay = formatValue ? formatValue(clamped) : String(clamped);
  const formatted = formatValue ? numberDisplay : `${clamped}${unit ? ` ${unit}` : ""}`;
  const decimals = Math.min(
    15,
    Math.max(countDecimalPlaces(step), countDecimalPlaces(min), countDecimalPlaces(max)),
  );
  const limitInfo = resolveLimitInfo(limit, min, max, span);
  const limitTickIndex = limitInfo.index;
  const hasLimit = limitTickIndex >= 0;
  const status = resolveVernierStatus(clamped, limit, unit, statusText);

  function quantize(raw: number): number {
    const snapped = min + Math.round((raw - min) / step) * step;
    const rounded = Number(snapped.toFixed(decimals));
    return Math.max(min, Math.min(max, rounded));
  }

  function updateFromClientX(clientX: number) {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const screenNorm = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const norm = isElementRtl(track) ? 1 - screenNorm : screenNorm;
    const next = quantize(min + norm * span);
    if (next !== clamped) onValueChange(next);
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
    const largeStep = Math.max(step, quantize(min + span * 0.1) - min);
    const raw = resolveVernierKeyValue(
      event.key,
      clamped,
      min,
      max,
      step,
      largeStep,
      isElementRtl(trackRef.current),
    );
    if (raw === null) return;
    event.preventDefault();
    const next = quantize(raw);
    if (next !== clamped) onValueChange(next);
  }

  function commitDraft() {
    if (!disabled) {
      const parsed = parseVernierDraft(draft, unit);
      if (parsed !== null) {
        const next = quantize(parsed);
        if (next !== clamped) onValueChange(next);
      }
    }
    setEditing(false);
  }

  function stepBy(delta: number) {
    if (disabled) return;
    const next = quantize(clamped + delta);
    if (next !== clamped) onValueChange(next);
  }

  return (
    <div
      className={cx("yg-vernier", className)}
      data-disabled={disabled || undefined}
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
            showUnit={Boolean(unit && !formatValue)}
            inputRef={editInputRef}
            onDraftChange={setDraft}
            onStartEdit={() => {
              if (disabled) return;
              setDraft(String(clamped));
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
                canDecrease={clamped > min}
                canIncrease={clamped < max}
                onDecrease={() => stepBy(-step)}
                onIncrease={() => stepBy(step)}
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
        aria-valuemin={min}
        aria-valuemax={max}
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
              data-passed={tick.ratio <= ratio + 0.001 || undefined}
              data-limit={idx === limitTickIndex || undefined}
            />
          ))}
        </div>
        <span className="yg-vernier-needle" aria-hidden="true" />
      </div>
      <div className="yg-vernier-bounds" aria-hidden="true">
        <span>
          {min}
          {unit}
        </span>
        {hasLimit && (
          <span className="yg-vernier-limit-label">
            {limit}
            {unit} limit
          </span>
        )}
        <span>
          {max}
          {unit}
        </span>
      </div>
    </div>
  );
}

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
  const safeSlots = Math.max(4, Math.min(32, Math.round(slots)));
  const suffix = unit ? ` ${unit}` : "";
  const state = resolveGuardbandState(value, limit, max, safeSlots, suffix);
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
                aria-label={`Decrease ${label}`}
                onClick={() => onValueChange(Math.max(0, value - step))}
              >
                {"\u2212"}
              </button>
              <button
                type="button"
                className="yg-detent-btn"
                aria-label={`Increase ${label}`}
                onClick={() => onValueChange(value + step)}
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
