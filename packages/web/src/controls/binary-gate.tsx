"use client";
import { useId, useRef } from "react";
import { cssVars, cx } from "../foundation/foundation.js";
import { useSpringCssVar } from "./atelier-shared.js";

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
