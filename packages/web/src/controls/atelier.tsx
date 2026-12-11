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
  | "equals"
  | "asterisk"
  | "dot"
  | "one"
  | "zero";

export interface KineticGlyphProps {
  variant: KineticGlyphVariant;
  /** Optional active/focus-lock state (rotates datum `+` by 90°). */
  active?: boolean;
  /** Square glyph size in pixels (default 14). */
  size?: number;
  tone?: "neutral" | "brand" | "danger" | "warning" | "success";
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
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      className={cx("yg-kinetic-glyph", className)}
      data-variant={variant}
      data-active={active || undefined}
      data-tone={tone !== "neutral" ? tone : undefined}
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
      {variant === "dot" && <circle cx="8" cy="8" r="2.4" fill="currentColor" />}
      {variant === "one" && (
        <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="butt">
          <line x1="8" y1="3" x2="8" y2="13" />
          <line x1="5.6" y1="5.2" x2="8" y2="3.4" />
          <line x1="5.5" y1="13" x2="10.5" y2="13" />
        </g>
      )}
      {variant === "zero" && (
        <rect
          x="4.5"
          y="3.2"
          width="7"
          height="9.6"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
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
 * 3. BinaryGate — [ 0 | •1 ] Physical Matte Gate Switch
 * ========================================================================== */

export interface BinaryGateProps {
  label: string;
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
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
  const descId = useId();
  return (
    <div className={cx("yg-binary-gate-row", className)} data-disabled={disabled || undefined}>
      <div className="yg-binary-gate-copy">
        <span className="yg-binary-gate-label">{label}</span>
        {description && (
          <span id={descId} className="yg-help">
            {description}
          </span>
        )}
      </div>
      <button
        type="button"
        role="switch"
        className="yg-binary-gate"
        aria-checked={checked}
        aria-label={label}
        aria-describedby={description ? descId : undefined}
        disabled={disabled}
        data-armed={checked || undefined}
        onClick={() => {
          if (!disabled) onCheckedChange(!checked);
        }}
      >
        <span className="yg-binary-gate-carriage" aria-hidden="true" />
        <span className="yg-binary-gate-slot" data-active={!checked || undefined}>
          {offLabel}
        </span>
        <span className="yg-binary-gate-slot" data-active={checked || undefined}>
          <span className="yg-binary-gate-dot" aria-hidden="true" />
          {onLabel}
        </span>
      </button>
    </div>
  );
}

/* ============================================================================
 * 4. CoordinateRail — 01 / 02 / 03 Hairline-Indexed Spring-Carriage Selector
 * ========================================================================== */

export interface CoordinateRailOption {
  readonly id: string;
  readonly label: string;
  readonly index?: string;
  readonly disabled?: boolean;
}

export interface CoordinateRailProps {
  label: string;
  options: readonly CoordinateRailOption[];
  value: string;
  onValueChange: (next: string) => void;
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
      style={cssVars({
        "--yg-rail-count": Math.max(1, options.length),
        "--yg-rail-index": activeIndex,
      })}
    >
      <span className="yg-coordinate-rail-carriage" aria-hidden="true" />
      {options.map((option, index) => {
        const selected = option.id === value;
        const code = option.index ?? String(index + 1).padStart(2, "0");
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
            <span className="yg-coordinate-rail-index">{code}</span>
            <span className="yg-coordinate-rail-label">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * 5. CalibratedVernier — Direct Edit + Monochrome Ruler + Single #EB8434 Needle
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
  disabled?: boolean;
  onValueChange: (next: number) => void;
  /** Emits normalized gaze (-1..1) while dragging, and null on release. */
  onGazeChange?: (norm: number | null) => void;
  formatValue?: (value: number) => string;
  className?: string;
}

export function CalibratedVernier({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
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
  const formatted = formatValue ? formatValue(clamped) : `${clamped}${unit ? ` ${unit}` : ""}`;

  const decimals = Math.min(
    15,
    Math.max(countDecimalPlaces(step), countDecimalPlaces(min), countDecimalPlaces(max)),
  );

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

  return (
    <div
      className={cx("yg-vernier", className)}
      data-disabled={disabled || undefined}
      style={cssVars({ "--yg-vernier-pct": `${pct}%` })}
    >
      <div className="yg-vernier-head">
        <span id={labelId} className="yg-vernier-label">
          {label}
        </span>
        {editing && !disabled ? (
          <input
            ref={editInputRef}
            type="text"
            inputMode="decimal"
            className="yg-vernier-input"
            aria-label={`Edit ${label}`}
            disabled={disabled}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commitDraft}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                commitDraft();
              } else if (event.key === "Escape") {
                event.preventDefault();
                setEditing(false);
              }
            }}
          />
        ) : (
          <button
            type="button"
            className="yg-vernier-readout"
            disabled={disabled}
            aria-label={`Edit ${label}, current value ${formatted}`}
            onClick={() => {
              if (disabled) return;
              setDraft(String(clamped));
              setEditing(true);
            }}
          >
            {formatted}
          </button>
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
          {VERNIER_TICKS.map((tick) => (
            <span
              key={tick.id}
              className="yg-vernier-tick"
              data-major={tick.major || undefined}
              data-passed={tick.ratio <= ratio + 0.001 || undefined}
            />
          ))}
        </div>
        <span className="yg-vernier-needle" aria-hidden="true" />
      </div>
      <div className="yg-vernier-bounds" aria-hidden="true">
        <span>
          {min}
          {unit ? ` ${unit}` : ""}
        </span>
        <span>
          {max}
          {unit ? ` ${unit}` : ""}
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. GuardbandTray — 16-Dot Threshold Bar + × Breach Markers (Zero Colored Borders)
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
        <span className="yg-guardband-label">{label}</span>
        <span className="yg-guardband-reading">{state.readingText}</span>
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
      <div className="yg-guardband-foot">
        <span
          className="yg-guardband-status"
          data-breached={state.breached || undefined}
          data-unavailable={state.unavailable || undefined}
        >
          {state.statusText}
        </span>
        {detail && <span className="yg-meta">{detail}</span>}
      </div>
    </section>
  );
}
