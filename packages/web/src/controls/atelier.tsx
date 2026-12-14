"use client";
import {
  SegmentedControl as SDKSegmentedControl,
  SegmentedControlItem as SDKSegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { isNodeRtl } from "../foundation/bayer-shutter.js";
import { cssVars, cx } from "../foundation/foundation.js";
import { playSprings, type Spring, snap, springPreset } from "../foundation/spring-motion.js";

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
