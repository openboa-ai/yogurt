"use client";
import {
  SegmentedControl as SDKSegmentedControl,
  SegmentedControlItem as SDKSegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  clearCanvas,
  isNodeRtl,
  paintBayerFill,
  prefersReducedMotion,
  runCanvasSweep,
  sampleSurfaces,
} from "../foundation/bayer-shutter.js";
import { cssVars, cx } from "../foundation/foundation.js";
import { watchInkActivity } from "../foundation/ink-arrival.js";
import { playSprings, type Spring, snap, springPreset } from "../foundation/spring-motion.js";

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
 * 2. CausalShutter — 2D Canvas Optical 8-Glyph, 4x4 Bayer Wipe & Progressive Fill
 * ========================================================================== */

export type CausalShutterMode = "optical" | "dither" | "bayer";

export interface CausalShutterProps {
  /** Optical and dither reveal content. Bayer fills reflect deliberate hold progress. */
  mode?: CausalShutterMode;
  /** Increment or change this key to fire a single bounded causal canvas sweep. */
  triggerKey?: string | number;
  /** Normalized progress (0..1) for mode="bayer". At 0 the canvas stays unmounted and quiet. */
  progress?: number;
  /** Opt in only for decorative lettering. Keep labels, values and instructions stable. */
  decodeText?: boolean;
  children?: ReactNode;
  className?: string;
}

function CausalShutterSweepCanvas({
  mode,
  hostRef,
  contentRef,
  changedSurfaces,
  decodeText,
  onComplete,
}: {
  mode: "optical" | "dither";
  hostRef: { current: HTMLDivElement | null };
  contentRef: { current: HTMLDivElement | null };
  changedSurfaces: ReturnType<typeof sampleSurfaces>["changed"];
  decodeText: boolean;
  onComplete: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const doneRef = useRef(onComplete);
  doneRef.current = onComplete;

  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const contentEl = contentRef.current;
    const done = () => doneRef.current();
    const cancel = runCanvasSweep(canvas, mode, done, {
      hostEl: hostRef.current,
      contentEl,
      changedSurfaces,
      decodeText,
    });
    const unsubscribe =
      contentEl && !decodeText
        ? watchInkActivity(contentEl, () => {
            cancel();
            done();
          })
        : undefined;
    return () => {
      unsubscribe?.();
      cancel();
    };
  }, [mode, hostRef, contentRef, changedSurfaces, decodeText]);

  return <canvas ref={ref} className="yg-shutter-veil" />;
}

export function CausalShutter({
  mode = "optical",
  triggerKey = 0,
  progress = 0,
  decodeText = false,
  children,
  className,
}: CausalShutterProps) {
  const [sweepRun, setSweepRun] = useState({ id: 0, active: false });
  const previousKey = useRef(triggerKey);
  const hostRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const bayerCanvasRef = useRef<HTMLCanvasElement>(null);
  const surfaces = useRef<ReturnType<typeof sampleSurfaces>>({ paints: new Map(), changed: [] });
  const isSweepMode = mode === "optical" || mode === "dither";

  useLayoutEffect(() => {
    // Retained routes keep their state while hidden. Only the incoming route owns ink.
    if (hostRef.current?.closest("[hidden]")) {
      previousKey.current = triggerKey;
      setSweepRun((prev) => (prev.active ? { id: prev.id, active: false } : prev));
      return;
    }
    if (mode === "optical" && hostRef.current && !prefersReducedMotion()) {
      surfaces.current = sampleSurfaces(hostRef.current, surfaces.current.paints);
    }
    if (!isSweepMode) {
      previousKey.current = triggerKey;
      setSweepRun((prev) => (prev.active ? { id: prev.id, active: false } : prev));
      return;
    }
    if (previousKey.current === triggerKey) return;
    previousKey.current = triggerKey;
    if (prefersReducedMotion()) {
      setSweepRun((prev) => (prev.active ? { id: prev.id, active: false } : prev));
      return;
    }
    setSweepRun((prev) => ({ id: prev.id + 1, active: true }));
  }, [isSweepMode, triggerKey, mode]);

  const handleSweepComplete = useCallback(() => {
    setSweepRun((prev) => (prev.active ? { id: prev.id, active: false } : prev));
  }, []);

  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const bayerActive = mode === "bayer" && clamped > 0;

  useLayoutEffect(() => {
    const canvas = bayerCanvasRef.current;
    if (!bayerActive || !canvas) {
      clearCanvas(canvas);
      return;
    }
    paintBayerFill(canvas, clamped, "--yg-brand");
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      paintBayerFill(canvas, clamped, "--yg-brand");
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [bayerActive, clamped]);

  return (
    <div
      ref={hostRef}
      className={cx("yg-causal-shutter", className)}
      data-mode={mode}
      data-sweeping={sweepRun.active || undefined}
      data-bayer-active={bayerActive || undefined}
    >
      <div ref={contentRef} className="yg-causal-shutter-content">
        {children}
      </div>
      {isSweepMode && sweepRun.active && (
        <CausalShutterSweepCanvas
          key={sweepRun.id}
          mode={mode}
          hostRef={hostRef}
          contentRef={contentRef}
          changedSurfaces={surfaces.current.changed}
          decodeText={decodeText}
          onComplete={handleSweepComplete}
        />
      )}
      {bayerActive && <canvas ref={bayerCanvasRef} className="yg-bayer-canvas" />}
    </div>
  );
}

function useSpringCssVar(
  nodeRef: { current: HTMLElement | null },
  varName: string,
  target: number,
  disabled = false,
): void {
  const springRef = useRef<Spring | null>(null);

  useLayoutEffect(() => {
    const node = nodeRef.current;
    if (!node) return;
    if (!springRef.current) {
      springRef.current = springPreset(target, "snappy");
      node.style.setProperty(varName, String(target));
      return;
    }
    const state = springRef.current;
    if (disabled) {
      snap(state, target);
      node.style.setProperty(varName, String(target));
      return;
    }
    state.target = target;
    return playSprings([state], () => {
      node.style.setProperty(varName, state.position.toFixed(4));
    });
  }, [nodeRef, varName, target, disabled]);
}

/* ============================================================================
 * 3. BinaryGate — Machined Twin-Chamber [ 0 | •1 ] Switch
 * ========================================================================== */

export interface BinaryGateProps {
  id?: string;
  label: string;
  name?: string;
  value?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  offLabel?: string;
  onLabel?: string;
  description?: string;
  onFocus?: React.FocusEventHandler<HTMLButtonElement>;
  onBlur?: React.FocusEventHandler<HTMLButtonElement>;
  className?: string;
}

function BinaryGateFormInput({
  name,
  value,
  required,
  disabled,
  checked,
  onCheckedChange,
}: {
  name?: string;
  value?: string;
  required?: boolean;
  disabled: boolean;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  if (name === undefined && !required) return null;
  return (
    <input
      type="checkbox"
      className="yg-sr-only"
      tabIndex={-1}
      aria-hidden="true"
      name={name}
      value={value ?? "on"}
      required={required}
      disabled={disabled}
      checked={checked}
      onChange={(event) => {
        if (!disabled) onCheckedChange(event.currentTarget.checked);
      }}
    />
  );
}

export function BinaryGate({
  id,
  label,
  name,
  value,
  checked,
  onCheckedChange,
  disabled = false,
  required,
  invalid,
  offLabel = "0",
  onLabel = "1",
  description,
  onFocus,
  onBlur,
  className,
}: BinaryGateProps) {
  const labelId = useId();
  const descriptionId = useId();
  const gateRef = useRef<HTMLButtonElement>(null);
  const inlineMode = !description;
  useSpringCssVar(gateRef, "--yg-gate-x", checked ? 1 : 0, disabled);

  const formInput = (
    <BinaryGateFormInput
      name={name}
      value={value}
      required={required}
      disabled={disabled}
      checked={checked}
      onCheckedChange={onCheckedChange}
    />
  );

  const gateButton = (
    <button
      ref={gateRef}
      id={id}
      type="button"
      role="switch"
      className="yg-binary-gate"
      aria-checked={checked}
      aria-required={required || undefined}
      aria-invalid={invalid || undefined}
      aria-labelledby={labelId}
      aria-describedby={description ? descriptionId : undefined}
      disabled={disabled}
      data-armed={checked || undefined}
      style={cssVars({ "--yg-gate-target": checked ? 1 : 0 })}
      onFocus={onFocus}
      onBlur={onBlur}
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
      <div
        className={cx("yg-binary-gate-unit", className)}
        data-disabled={disabled || undefined}
        data-invalid={invalid || undefined}
      >
        {formInput}
        {gateButton}
        <span id={labelId} className="yg-binary-gate-label">
          {label}
        </span>
      </div>
    );
  }

  return (
    <div
      className={cx("yg-binary-gate-field", className)}
      data-disabled={disabled || undefined}
      data-invalid={invalid || undefined}
    >
      {formInput}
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
  disabled?: boolean;
  /** Stretch across the available container width (default false for compact inline channels). */
  fullWidth?: boolean;
  className?: string;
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
  disabled = false,
  fullWidth = false,
  className,
}: CoordinateRailProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const selectedIndex = options.findIndex((item) => item.id === value);
  const activeIndex = Math.max(0, selectedIndex);
  const firstEnabledIndex = disabled ? -1 : options.findIndex((item) => !item.disabled);
  const tabStopIndex =
    !disabled && selectedIndex >= 0 && !options[selectedIndex]?.disabled
      ? selectedIndex
      : firstEnabledIndex;
  useSpringCssVar(railRef, "--yg-rail-x", activeIndex);

  function moveFocus(startIndex: number, step: number) {
    if (disabled || !options.length) return;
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
    if (disabled) return;
    const action = railKeyStep(event.key, isNodeRtl(event.currentTarget));
    if (!action) return;
    event.preventDefault();
    if (action === "next") moveFocus(index, 1);
    else if (action === "prev") moveFocus(index, -1);
    else if (action === "first") moveFocus(options.length - 1, 1);
    else moveFocus(0, -1);
  }

  return (
    <SDKSegmentedControl
      ref={railRef}
      aria-label={label}
      value={value}
      disabled={disabled}
      loop
      onValueChange={(next) => {
        if (!disabled && next) onValueChange(next);
      }}
      className={cx("yg-coordinate-rail", className)}
      data-full={fullWidth || undefined}
      data-disabled={disabled || undefined}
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
            render={(itemProps) => (
              <button
                {...itemProps}
                ref={(node) => {
                  itemRefs.current[index] = node;
                }}
                type="button"
                className="yg-coordinate-rail-item"
                disabled={itemDisabled}
                tabIndex={index === tabStopIndex ? 0 : -1}
                data-selected={selected || undefined}
                onClick={() => {
                  if (!itemDisabled) onValueChange(option.id);
                }}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                {code && <span className="yg-coordinate-rail-index">{code}</span>}
                <span className="yg-coordinate-rail-label">{option.label}</span>
              </button>
            )}
          />
        );
      })}
    </SDKSegmentedControl>
  );
}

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

function resolveVernierGeometry(value: number, min: number, max: number, step: number) {
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const span = max > min ? max - min : 1;
  const clamped = Math.max(min, Math.min(max, value));
  const ratio = (clamped - min) / span;
  const pct = Number((ratio * 100).toFixed(3));
  const decimals = Math.min(
    15,
    Math.max(countDecimalPlaces(safeStep), countDecimalPlaces(min), countDecimalPlaces(max)),
  );
  return { safeStep, span, clamped, ratio, pct, decimals };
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

  const { safeStep, span, clamped, ratio, pct, decimals } = resolveVernierGeometry(
    value,
    min,
    max,
    step,
  );
  const numberDisplay = formatValue ? formatValue(clamped) : String(clamped);
  const formatted = formatValue ? numberDisplay : `${clamped}${unit ? ` ${unit}` : ""}`;
  const limitInfo = resolveLimitInfo(limit, min, max, span);
  const limitTickIndex = limitInfo.index;
  const hasLimit = limitTickIndex >= 0;
  const status = resolveVernierStatus(clamped, limit, unit, statusText);

  function quantize(raw: number): number {
    const snapped = min + Math.round((raw - min) / safeStep) * safeStep;
    const rounded = Number(snapped.toFixed(decimals));
    return Math.max(min, Math.min(max, rounded));
  }

  function updateFromClientX(clientX: number) {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const screenNorm = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const norm = isNodeRtl(track) ? 1 - screenNorm : screenNorm;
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
      isNodeRtl(trackRef.current),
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
