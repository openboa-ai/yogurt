"use client";
import { RadioIndicator, RadioGroup as SDKRadio, Radio as SDKRadioItem } from "@ui-sdk/react/radio";
import { useId } from "react";
import { cssVars, cx, type Option } from "../foundation/foundation.js";
export interface Choices {
  label: string;
  options: Option[];
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  help?: string;
  error?: string;
  name?: string;
}

type SwatchOption = Option & { color: string; accessibleLabel: string; column?: number };
type RadioGroupProps = Omit<Choices, "options"> & { hiddenLabel?: boolean } & (
    | { presentation?: "standard" | "cards"; options: Option[]; columns?: never }
    | { presentation: "swatches"; options: SwatchOption[]; columns?: number }
  );

export function RadioGroup({
  label,
  options,
  value,
  onValueChange,
  disabled,
  invalid,
  help,
  error,
  name,
  presentation = "standard",
  columns,
  hiddenLabel,
}: RadioGroupProps) {
  const groupId = useId();
  const helpId = help ? `${groupId}-help` : undefined;
  const errorId = error ? `${groupId}-error` : undefined;
  const describedByIds = [helpId, errorId].filter(Boolean).join(" ") || undefined;
  const isInvalid = Boolean(invalid || error);
  return (
    <fieldset className="yg-fieldset" data-invalid={isInvalid || undefined}>
      <legend className={cx("yg-label", hiddenLabel && "yg-sr-only")}>{label}</legend>
      <SDKRadio
        className={
          presentation === "swatches"
            ? "yg-swatch-list"
            : presentation === "cards"
              ? "yg-radio yg-radio-cards"
              : "yg-radio"
        }
        data-aligned={columns !== undefined || undefined}
        style={columns === undefined ? undefined : cssVars({ "--yg-radio-columns": columns })}
        aria-label={label}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedByIds}
        value={value}
        name={name}
        disabled={disabled}
        onValueChange={(next) => {
          if (next !== null) onValueChange(next);
        }}
      >
        {options.map((option) =>
          presentation === "swatches" && "color" in option ? (
            <div
              className="yg-swatch-choice"
              key={option.id}
              style={
                option.column !== undefined
                  ? cssVars({ "--yg-swatch-column": option.column })
                  : undefined
              }
            >
              <SDKRadioItem
                value={option.id}
                disabled={option.disabled}
                aria-label={option.accessibleLabel}
                style={cssVars({ "--yg-swatch-color": option.color })}
              />
              <span className="yg-meta" aria-hidden="true">
                {option.label}
              </span>
            </div>
          ) : (
            <div key={option.id}>
              <label
                htmlFor={`${groupId}-${option.id}`}
                data-disabled={disabled || option.disabled ? "" : undefined}
              >
                <div>
                  <SDKRadioItem
                    id={`${groupId}-${option.id}`}
                    value={option.id}
                    disabled={option.disabled}
                  >
                    <RadioIndicator />
                  </SDKRadioItem>
                </div>
                <span className="yg-radio-copy">
                  <span>{option.label}</span>
                  {option.description && <span className="yg-help">{option.description}</span>}
                </span>
              </label>
            </div>
          ),
        )}
      </SDKRadio>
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
    </fieldset>
  );
}
