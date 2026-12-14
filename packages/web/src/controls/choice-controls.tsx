"use client";
import { CheckboxIndicator, Checkbox as SDKCheckbox } from "@ui-sdk/react/checkbox";
import { RadioIndicator, RadioGroup as SDKRadio, Radio as SDKRadioItem } from "@ui-sdk/react/radio";
import {
  Select as SDKSelect,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";
import { Switch as SDKSwitch, SwitchThumb } from "@ui-sdk/react/switch";
import { type ComponentProps, useId, useState } from "react";
import { type ControlSize, cssVars, cx, Icon, type Option } from "../foundation/foundation.js";
import { InkArrival } from "../foundation/ink-arrival.js";
import { BinaryGate, type BinaryGateProps } from "./binary-gate.js";
import { describedBy, type FieldInfo } from "./form-helpers.js";
import { Field } from "./forms.js";

export { BinaryGate, type BinaryGateProps };

type StandardSelectProps = FieldInfo &
  Omit<ComponentProps<"select">, "size" | "value" | "defaultValue" | "onChange" | "multiple"> & {
    options: Option[];
    placeholder?: string;
    size?: ControlSize;
    controlSize?: ControlSize;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    onChange?: React.ChangeEventHandler<HTMLSelectElement>;
  };

type SelectTriggerRest = Omit<
  ComponentProps<typeof SelectTrigger>,
  "id" | "aria-describedby" | "aria-invalid" | "className" | "children" | "render"
>;

const SELECT_TRIGGER_FORWARDED_KEYS = new Set([
  "ref",
  "title",
  "tabIndex",
  "style",
  "dir",
  "lang",
  "role",
  "hidden",
  "autoFocus",
  "slot",
  "onFocus",
  "onBlur",
  "onClick",
  "onKeyDown",
  "onKeyUp",
  "onMouseDown",
  "onMouseUp",
  "onMouseEnter",
  "onMouseLeave",
  "onPointerDown",
  "onPointerUp",
  "onPointerEnter",
  "onPointerLeave",
]);

function pickSelectTriggerProps(source: object): SelectTriggerRest {
  const result: SelectTriggerRest = {};
  const entries: [string, unknown][] = [];
  for (const [key, val] of Object.entries(source)) {
    if (val === undefined) continue;
    if (
      key.startsWith("data-") ||
      key.startsWith("aria-") ||
      SELECT_TRIGGER_FORWARDED_KEYS.has(key)
    ) {
      entries.push([key, val]);
    }
  }
  Object.assign(result, Object.fromEntries(entries));
  return result;
}

function createSelectChangeEvent(
  value: string,
  name: string,
): React.ChangeEvent<HTMLSelectElement> {
  const select = document.createElement("select");
  select.name = name;
  const option = document.createElement("option");
  option.value = value;
  option.selected = true;
  select.append(option);
  const nativeEvent = new Event("change", { bubbles: true });
  let propagationStopped = false;
  return {
    nativeEvent,
    currentTarget: select,
    target: select,
    bubbles: nativeEvent.bubbles,
    cancelable: nativeEvent.cancelable,
    defaultPrevented: nativeEvent.defaultPrevented,
    eventPhase: Event.AT_TARGET,
    isTrusted: false,
    preventDefault() {
      nativeEvent.preventDefault();
    },
    isDefaultPrevented() {
      return nativeEvent.defaultPrevented;
    },
    stopPropagation() {
      propagationStopped = true;
      nativeEvent.stopPropagation();
    },
    isPropagationStopped() {
      return propagationStopped;
    },
    persist() {
      /* Synthetic event pooling is a no-op in React 17+. */
    },
    timeStamp: nativeEvent.timeStamp,
    type: "change",
  };
}

function resolveSelectValues({
  options,
  placeholder,
  value,
  defaultValue,
}: {
  options: Option[];
  placeholder?: string;
  value?: string;
  defaultValue?: string;
}) {
  const hasEmptyOption = options.some((option) => option.id === "");
  const normalize = (raw: string) => (raw === "" && !hasEmptyOption ? null : String(raw));
  if (value !== undefined) {
    return { resolvedValue: normalize(value), resolvedDefault: undefined };
  }
  const resolvedDefault =
    defaultValue !== undefined
      ? normalize(defaultValue)
      : placeholder
        ? null
        : (options.find((option) => !option.disabled)?.id ?? null);
  return { resolvedValue: undefined, resolvedDefault };
}

export function Select({
  id,
  label,
  help,
  error,
  layout,
  hiddenLabel,
  options,
  placeholder,
  size,
  controlSize,
  value,
  defaultValue,
  onValueChange,
  onChange,
  name,
  disabled,
  required,
  className,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  autoComplete,
  form,
  ...restProps
}: StandardSelectProps) {
  const triggerRest = pickSelectTriggerProps(restProps);
  const resolvedSize = size ?? controlSize ?? "regular";
  const sdkItems = options.map((option) => ({
    value: option.id,
    label: option.label,
    disabled: option.disabled,
  }));
  const { resolvedValue, resolvedDefault } = resolveSelectValues({
    options,
    placeholder,
    value,
    defaultValue,
  });

  return (
    <Field {...{ id, label, help, error, layout, hiddenLabel }}>
      {(binding) => (
        <SDKSelect
          items={sdkItems}
          value={resolvedValue}
          defaultValue={resolvedDefault}
          name={name}
          form={form}
          autoComplete={autoComplete}
          disabled={disabled}
          required={required}
          onValueChange={(next) => {
            const normalized = next ?? "";
            onValueChange?.(normalized);
            if (onChange) onChange(createSelectChangeEvent(normalized, name ?? ""));
          }}
        >
          <SelectTrigger
            {...triggerRest}
            id={binding.id}
            aria-describedby={describedBy(ariaDescribedBy, binding["aria-describedby"])}
            aria-invalid={binding["aria-invalid"] ?? ariaInvalid}
            className={cx(
              "yg-select",
              "yg-select-trigger",
              `yg-input-size-${resolvedSize}`,
              className,
            )}
          >
            <SelectValue placeholder={placeholder} className="yg-select-value" />
            <Icon name="down" size={14} />
          </SelectTrigger>
          <SelectContent
            className="yg-popup-menu yg-select-popup"
            sideOffset={6}
            align="start"
            collisionPadding={8}
          >
            {({ open }) => (
              <InkArrival active={open}>
                {options.map((option) => (
                  <SelectItem
                    key={option.id}
                    value={option.id}
                    label={option.label}
                    disabled={option.disabled}
                    className="yg-select-option"
                  >
                    <span className="yg-select-option-label">{option.label}</span>
                    <SelectItemIndicator className="yg-select-option-check">
                      <Icon name="check" size={14} />
                    </SelectItemIndicator>
                  </SelectItem>
                ))}
              </InkArrival>
            )}
          </SelectContent>
        </SDKSelect>
      )}
    </Field>
  );
}

interface Checkable {
  id?: string;
  label: string;
  name?: string;
  value?: string;
  className?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  onFocus?: React.FocusEventHandler<HTMLButtonElement>;
  onBlur?: React.FocusEventHandler<HTMLButtonElement>;
}

function SwitchGate({
  id,
  label,
  name,
  value,
  help,
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled,
  required,
  invalid,
  onFocus,
  onBlur,
  offLabel,
  onLabel,
  className,
}: Checkable & {
  help?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (value: boolean) => void;
  offLabel?: string;
  onLabel?: string;
}) {
  const [uncontrolled, setUncontrolled] = useState(defaultChecked);
  const current = checked ?? uncontrolled;
  return (
    <BinaryGate
      id={id}
      label={label}
      name={name}
      value={value}
      description={help}
      checked={current}
      onCheckedChange={(next) => {
        if (checked === undefined) setUncontrolled(next);
        onCheckedChange?.(next);
      }}
      disabled={disabled}
      required={required}
      invalid={invalid}
      onFocus={onFocus}
      onBlur={onBlur}
      offLabel={offLabel}
      onLabel={onLabel}
      className={className}
    />
  );
}

export function Switch({
  label,
  help,
  id,
  className,
  disabled,
  invalid,
  presentation = "row",
  variant = "default",
  offLabel,
  onLabel,
  checked,
  defaultChecked,
  onCheckedChange,
  ...props
}: Checkable & {
  help?: string;
  presentation?: "row" | "inset";
  variant?: "default" | "gate";
  offLabel?: string;
  onLabel?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (value: boolean) => void;
}) {
  const generatedId = useId();
  if (variant === "gate") {
    return (
      <SwitchGate
        {...props}
        id={id}
        label={label}
        help={help}
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        invalid={invalid}
        offLabel={offLabel}
        onLabel={onLabel}
        className={className}
      />
    );
  }
  const inputId = id ?? generatedId;
  const labelId = `${inputId}-label`;
  const helpId = help ? `${inputId}-help` : undefined;
  return (
    <div
      className={cx("yg-choice yg-switch", className)}
      data-presentation={presentation}
      data-disabled={disabled || undefined}
      data-invalid={invalid || undefined}
    >
      <SDKSwitch
        {...props}
        id={inputId}
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-labelledby={labelId}
        aria-describedby={helpId}
        onCheckedChange={onCheckedChange}
      >
        <SwitchThumb />
      </SDKSwitch>
      <label htmlFor={inputId}>
        <span>
          <span id={labelId}>{label}</span>
          {help && (
            <span id={helpId} className="yg-help">
              {help}
            </span>
          )}
        </span>
      </label>
    </div>
  );
}

export function Checkbox({
  label,
  help,
  error,
  id,
  className,
  disabled,
  invalid,
  ...props
}: Checkable & {
  help?: string;
  error?: string;
  checked?: boolean | "indeterminate";
  defaultChecked?: boolean | "indeterminate";
  onCheckedChange?: (value: boolean | "indeterminate") => void;
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const labelId = `${inputId}-label`;
  const helpId = help ? `${inputId}-help` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedByIds = [helpId, errorId].filter(Boolean).join(" ") || undefined;
  const isInvalid = Boolean(invalid || error);
  return (
    <div
      className={cx("yg-choice yg-checkbox", className)}
      data-disabled={disabled || undefined}
      data-invalid={isInvalid || undefined}
    >
      <SDKCheckbox
        {...props}
        id={inputId}
        disabled={disabled}
        aria-invalid={isInvalid || undefined}
        aria-labelledby={labelId}
        aria-describedby={describedByIds}
      >
        <CheckboxIndicator keepMounted>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path className="yg-checkbox-check" d="M6.24 12.96 10.32 16.8 18.24 7.68" />
            <path className="yg-checkbox-mixed" d="M7 12h10" />
          </svg>
        </CheckboxIndicator>
      </SDKCheckbox>
      <label htmlFor={inputId}>
        <span>
          <span id={labelId}>{label}</span>
          {help && (
            <span id={helpId} className="yg-help">
              {help}
            </span>
          )}
          {error && (
            <span id={errorId} className="yg-error" role="alert">
              {error}
            </span>
          )}
        </span>
      </label>
    </div>
  );
}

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
type RadioGroupProps = Omit<Choices, "options"> &
  (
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
}: RadioGroupProps) {
  const groupId = useId();
  const helpId = help ? `${groupId}-help` : undefined;
  const errorId = error ? `${groupId}-error` : undefined;
  const describedByIds = [helpId, errorId].filter(Boolean).join(" ") || undefined;
  const isInvalid = Boolean(invalid || error);
  return (
    <fieldset className="yg-fieldset" data-invalid={isInvalid || undefined}>
      <legend className="yg-label">{label}</legend>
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
              data-step={option.label}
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
              {columns === undefined && (
                <span className="yg-meta" aria-hidden="true">
                  {option.label}
                </span>
              )}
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
