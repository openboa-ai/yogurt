"use client";
import { words } from "../foundation/words.js";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import {
  Field as SDKField,
  FieldDescription as SDKFieldDescription,
  FieldError as SDKFieldError,
  FieldLabel as SDKFieldLabel,
  FieldLegend as SDKFieldLegend,
  FieldSet as SDKFieldSet,
} from "@ui-sdk/react/field";
import { Input as SDKInput, InputGroup as SDKInputGroup } from "@ui-sdk/react/input";
import { Textarea as SDKTextarea, createInputController } from "@ui-sdk/react/textarea";
import {
  Select as SDKSelect,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";
import {
  Combobox as SDKCombobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  createComboboxController,
} from "@ui-sdk/react/combobox";
import { Switch as SDKSwitch, SwitchThumb } from "@ui-sdk/react/switch";
import { Checkbox as SDKCheckbox, CheckboxIndicator } from "@ui-sdk/react/checkbox";
import { RadioGroup as SDKRadio, Radio as SDKRadioItem, RadioIndicator } from "@ui-sdk/react/radio";
import {
  FileInput as SDKFileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize,
} from "@ui-sdk/react/file-input";
import {
  TokenInput as SDKTokenInput,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove,
  type Token,
} from "@ui-sdk/react/token-input";
import { Icon, type ControlSize, type Option, cx } from "../foundation/foundation.js";
import { IconButton } from "./actions.js";

export function Label(props: ComponentProps<"label">) {
  return <label {...props} className={cx("yg-label", props.className)} />;
}

export function HelpText(props: ComponentProps<"p">) {
  return <p {...props} className={cx("yg-help", props.className)} />;
}

export function FieldError(props: ComponentProps<"p">) {
  return <p {...props} className={cx("yg-error", props.className)} />;
}

export type FieldLayout = "vertical" | "horizontal" | "responsive";

interface FieldInfo {
  id?: string;
  label: string;
  help?: string;
  error?: string;
  layout?: FieldLayout;
  hiddenLabel?: boolean;
}

interface FieldAttributes {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
}

function describedBy(...values: (string | undefined | false)[]) {
  const ids = values.flatMap((value) =>
    typeof value === "string" ? value.trim().split(/\s+/).filter(Boolean) : [],
  );
  return [...new Set(ids)].join(" ") || undefined;
}

export function Field({
  id,
  label,
  help,
  error,
  layout = "vertical",
  hiddenLabel = false,
  labelEnd,
  className,
  children,
}: FieldInfo & {
  labelEnd?: ReactNode;
  className?: string;
  children: (props: FieldAttributes) => ReactNode;
}) {
  const fallback = useId();
  const input = id ?? fallback;
  const description =
    [help && input + "-help", error && input + "-error"].filter(Boolean).join(" ") || undefined;

  const labelEl = (
    <SDKFieldLabel
      htmlFor={input}
      className={cx("yg-label", hiddenLabel && "yg-sr-only")}
    >
      {label}
    </SDKFieldLabel>
  );

  const labelNode = labelEnd ? (
    <div className="yg-ghost-head">
      {labelEl}
      {labelEnd}
    </div>
  ) : (
    labelEl
  );

  const controlNode = children({
    id: input,
    "aria-describedby": description,
    "aria-invalid": error ? true : undefined,
  });

  const feedbackNode = (
    <>
      {help && (
        <SDKFieldDescription id={input + "-help"} className="yg-help">
          {help}
        </SDKFieldDescription>
      )}
      {error && (
        <SDKFieldError id={input + "-error"} match={true} className="yg-error">
          {error}
        </SDKFieldError>
      )}
    </>
  );

  if (layout === "responsive") {
    return (
      <div className={cx("yg-field-responsive", className)}>
        <SDKField invalid={Boolean(error)} className="yg-field" data-layout="responsive">
          <div className="yg-field-label-col">{labelNode}</div>
          <div className="yg-field-control-col">
            {controlNode}
            {feedbackNode}
          </div>
        </SDKField>
      </div>
    );
  }

  if (layout === "horizontal") {
    return (
      <SDKField invalid={Boolean(error)} className={cx("yg-field", className)} data-layout="horizontal">
        <div className="yg-field-label-col">{labelNode}</div>
        <div className="yg-field-control-col">
          {controlNode}
          {feedbackNode}
        </div>
      </SDKField>
    );
  }

  return (
    <SDKField invalid={Boolean(error)} className={cx("yg-field", className)} data-layout="vertical">
      {labelNode}
      {controlNode}
      {feedbackNode}
    </SDKField>
  );
}

export function FieldGroup({
  legend,
  description,
  className,
  children,
  ...props
}: ComponentProps<"fieldset"> & {
  legend?: string;
  description?: string;
}) {
  return (
    <SDKFieldSet {...props} className={cx("yg-fieldset yg-field-group", className)}>
      {legend && <SDKFieldLegend className="yg-field-group-legend">{legend}</SDKFieldLegend>}
      {description && <p className="yg-help yg-field-group-description">{description}</p>}
      <div className="yg-field-group-fields">{children}</div>
    </SDKFieldSet>
  );
}

export function FormRow({
  align = "end",
  className,
  children,
  ...props
}: ComponentProps<"div"> & {
  align?: "start" | "center" | "end" | "stretch";
}) {
  return (
    <div {...props} className={cx("yg-form-row", className)} data-align={align}>
      {children}
    </div>
  );
}

type InputProps = Omit<ComponentProps<"input">, "size"> &
  FieldInfo & { size?: ControlSize; motion?: "spring"; busy?: boolean };

export function SpringTextInput({
  value,
  defaultValue,
  onSelect,
  ...props
}: Omit<ComponentProps<"input">, "size">) {
  return (
    <SDKInput
      {...props}
      value={value == null ? undefined : String(value)}
      defaultValue={defaultValue == null ? undefined : String(defaultValue)}
      render={onSelect ? <input onSelect={onSelect} /> : undefined}
      onValueChange={(next, details) => {
        if (
          details.reason === "imperative" &&
          props.maxLength !== undefined &&
          props.maxLength >= 0 &&
          next.length > props.maxLength
        ) {
          details.cancel();
        }
      }}
    />
  );
}

export function TextField({
  id,
  label,
  help,
  error,
  layout,
  hiddenLabel,
  className,
  value,
  defaultValue,
  motion,
  busy,
  size = "regular",
  ...props
}: InputProps) {
  return (
    <Field {...{ id, label, help, error, layout, hiddenLabel }}>
      {(binding) => (
        <SDKInputGroup
          className={cx("yg-input", `yg-input-size-${size}`, className)}
          data-busy={busy || undefined}
        >
          {motion === "spring" &&
          (props.type ?? "text") === "text" &&
          !Array.isArray(value) &&
          !Array.isArray(defaultValue) ? (
            <SpringTextInput
              {...props}
              {...binding}
              aria-busy={busy || props["aria-busy"]}
              aria-describedby={describedBy(props["aria-describedby"], binding["aria-describedby"])}
              aria-invalid={binding["aria-invalid"] ?? props["aria-invalid"]}
              value={value}
              defaultValue={defaultValue}
            />
          ) : (
            <SDKInput
              {...props}
              {...binding}
              aria-busy={busy || props["aria-busy"]}
              aria-describedby={describedBy(props["aria-describedby"], binding["aria-describedby"])}
              aria-invalid={binding["aria-invalid"] ?? props["aria-invalid"]}
              value={value == null ? undefined : String(value)}
              defaultValue={defaultValue == null ? undefined : String(defaultValue)}
              onValueChange={(next, details) => {
                if (
                  details.reason === "imperative" &&
                  props.maxLength !== undefined &&
                  props.maxLength >= 0 &&
                  next.length > props.maxLength
                ) {
                  details.cancel();
                }
              }}
            />
          )}
          {busy && <span className="yg-spinner" aria-hidden="true" />}
        </SDKInputGroup>
      )}
    </Field>
  );
}

export function SearchField({
  id,
  label,
  help,
  error,
  layout,
  hiddenLabel,
  value,
  onValueChange,
  placeholder,
  disabled,
  busy,
  name,
  onKeyDown,
  size = "regular",
}: FieldInfo & {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  busy?: boolean;
  name?: string;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  size?: ControlSize;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <Field {...{ id, label, help, error, layout, hiddenLabel }}>
      {(binding) => (
        <SDKInputGroup className={cx("yg-input", `yg-input-size-${size}`)} data-busy={busy || undefined}>
          <Icon name="search" size={size === "compact" ? 14 : 16} />
          <SDKInput
            {...binding}
            name={name}
            ref={ref}
            type="search"
            value={value}
            disabled={disabled}
            aria-busy={busy || undefined}
            placeholder={placeholder}
            onChange={(e) => onValueChange(e.target.value)}
            onKeyDown={onKeyDown}
          />
          {busy ? (
            <span className="yg-spinner" aria-hidden="true" />
          ) : value && !disabled ? (
            <IconButton
              label={"Clear " + label.toLowerCase()}
              icon="close"
              size={size === "compact" ? "compact" : "regular"}
              onClick={() => {
                onValueChange("");
                ref.current?.focus();
              }}
            />
          ) : undefined}
        </SDKInputGroup>
      )}
    </Field>
  );
}

function SuggestionLetters({ text, interval, cap }: { text: string; interval: number; cap: number }) {
  return Array.from(text.matchAll(/\s+|\S+/gu), (match) => {
    const offset = match.index;
    return /^\s/u.test(match[0]) ? (
      <span key={offset}>{match[0]}</span>
    ) : (
      <span className="yg-ghost-word" key={offset}>
        {Array.from(match[0], (letter, i) => (
          <span key={i} style={{ animationDelay: `${Math.min((offset + i) * interval, cap)}ms` }}>
            {letter}
          </span>
        ))}
      </span>
    );
  });
}

export function Textarea({
  id,
  label,
  help,
  error,
  layout,
  hiddenLabel,
  className,
  value,
  defaultValue,
  onSubmit,
  onSelect,
  suggestion,
  showCount = false,
  busy = false,
  rows = 3,
  ...props
}: FieldInfo &
  ComponentProps<"textarea"> & {
    suggestion?: string;
    showCount?: boolean;
    busy?: boolean;
  }) {
  const [localValue, setLocalValue] = useState(() => String(defaultValue ?? ""));
  const [completionController] = useState(createInputController);
  const [atEnd, setAtEnd] = useState(true);
  const [accepted, setAccepted] = useState<{ prefix: string; suffix: string } | null>(null);
  const accepting = useRef(false);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const current = value == null ? localValue : String(value);
  const suffix = current && suggestion?.startsWith(current) ? suggestion.slice(current.length) : "";
  const available =
    !!suffix &&
    atEnd &&
    !props.disabled &&
    !props.readOnly &&
    (props.maxLength == null || props.maxLength < 0 || (suggestion?.length ?? 0) <= props.maxLength);
  const rolling = !!accepted && accepted.prefix + accepted.suffix === current;

  useEffect(() => {
    if (!accepted) return;
    const timer = setTimeout(
      () => setAccepted(null),
      Math.min(400, Array.from(accepted.suffix).length * 16) + 420,
    );
    return () => clearTimeout(timer);
  }, [accepted]);

  useLayoutEffect(() => {
    const input = textarea.current;
    if (suggestion === undefined || !input) return;
    if (value == null) setLocalValue(input.value);
    setAtEnd(
      input.ownerDocument.activeElement !== input ||
        (input.selectionStart === input.value.length && input.selectionEnd === input.value.length),
    );
    setAccepted(null);
  }, [suggestion]);

  useEffect(() => {
    const input = textarea.current;
    const form = input?.form;
    if (suggestion === undefined || !input || !form) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const reset = (event: Event) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        if (event.defaultPrevented || textarea.current !== input) return;
        if (value == null) setLocalValue(input.value);
        setAtEnd(
          input.ownerDocument.activeElement !== input ||
            (input.selectionStart === input.value.length &&
              input.selectionEnd === input.value.length),
        );
        setAccepted(null);
      }, 0);
    };
    form.addEventListener("reset", reset);
    return () => {
      form.removeEventListener("reset", reset);
      if (timer) clearTimeout(timer);
    };
  }, [suggestion, value, props.form]);

  const charCount = current.length;
  const maxLen = props.maxLength;
  const countTone =
    maxLen != null && maxLen > 0
      ? charCount >= maxLen
        ? "danger"
        : charCount >= Math.floor(maxLen * 0.85)
          ? "warning"
          : undefined
      : undefined;

  const labelEndNode =
    suggestion !== undefined && available ? (
      <span className="yg-ghost-key" aria-hidden="true">
        Tab ↹
      </span>
    ) : showCount && maxLen != null && maxLen > 0 ? (
      <span className="yg-meta yg-textarea-count" data-tone={countTone} aria-live="polite">
        {charCount}/{maxLen}
      </span>
    ) : undefined;

  return (
    <Field {...{ id, label, help, error, layout, hiddenLabel }} labelEnd={labelEndNode}>
      {(binding) => (
        <>
          <SDKInputGroup
            className={cx(
              "yg-input yg-textarea",
              suggestion !== undefined && "yg-ghost-input",
              className,
            )}
            data-busy={busy || undefined}
          >
            {suggestion !== undefined && (
              <div className="yg-ghost-mirror" aria-hidden="true" data-accepted={rolling || undefined}>
                <span>{rolling ? accepted?.prefix : current}</span>
                {available && (
                  <span className="yg-ghost-suffix">
                    <SuggestionLetters text={suffix} interval={8} cap={200} />
                  </span>
                )}
                {rolling && accepted && (
                  <span className="yg-ghost-accepted">
                    <SuggestionLetters text={accepted.suffix} interval={16} cap={400} />
                  </span>
                )}
              </div>
            )}
            <SDKTextarea
              {...props}
              {...binding}
              rows={rows}
              aria-busy={busy || props["aria-busy"]}
              controller={suggestion !== undefined ? completionController : undefined}
              aria-describedby={describedBy(
                props["aria-describedby"],
                binding["aria-describedby"],
                available && `${binding.id}-suggestion`,
              )}
              aria-invalid={binding["aria-invalid"] ?? props["aria-invalid"]}
              data-accepted={rolling || undefined}
              value={value == null ? undefined : String(value)}
              defaultValue={defaultValue == null ? undefined : String(defaultValue)}
              onChange={(event) => {
                if (suggestion !== undefined) {
                  if (!accepting.current) setAccepted(null);
                  setAtEnd(
                    event.currentTarget.selectionStart === event.currentTarget.value.length &&
                      event.currentTarget.selectionEnd === event.currentTarget.value.length,
                  );
                }
                if (value == null) setLocalValue(event.currentTarget.value);
                props.onChange?.(event);
              }}
              onKeyUp={
                suggestion === undefined
                  ? props.onKeyUp
                  : (event) => {
                      setAtEnd(
                        event.currentTarget.selectionStart === event.currentTarget.value.length &&
                          event.currentTarget.selectionEnd === event.currentTarget.value.length,
                      );
                      props.onKeyUp?.(event);
                    }
              }
              onMouseUp={
                suggestion === undefined
                  ? props.onMouseUp
                  : (event) => {
                      setAtEnd(
                        event.currentTarget.selectionStart === event.currentTarget.value.length &&
                          event.currentTarget.selectionEnd === event.currentTarget.value.length,
                      );
                      props.onMouseUp?.(event);
                    }
              }
              onKeyDown={
                suggestion === undefined
                  ? props.onKeyDown
                  : (event) => {
                      props.onKeyDown?.(event);
                      const input = event.currentTarget;
                      const keySuffix =
                        input.value && suggestion?.startsWith(input.value)
                          ? suggestion.slice(input.value.length)
                          : "";
                      if (
                        !keySuffix ||
                        !suggestion ||
                        props.disabled ||
                        props.readOnly ||
                        (props.maxLength != null &&
                          props.maxLength >= 0 &&
                          suggestion.length > props.maxLength) ||
                        event.defaultPrevented ||
                        event.nativeEvent.isComposing ||
                        event.shiftKey ||
                        event.altKey ||
                        event.ctrlKey ||
                        event.metaKey ||
                        (event.key !== "Tab" && event.key !== "ArrowRight") ||
                        input.selectionStart !== input.value.length ||
                        input.selectionEnd !== input.value.length ||
                        input.value !== current
                      ) {
                        return;
                      }
                      accepting.current = true;
                      try {
                        const prefix = input.value;
                        if (completionController.setValue(suggestion)) {
                          event.preventDefault();
                          setAccepted({ prefix, suffix: keySuffix });
                          if (value == null) setLocalValue(input.value);
                        }
                      } finally {
                        accepting.current = false;
                      }
                    }
              }
              onValueChange={(next, details) => {
                if (
                  details.reason === "imperative" &&
                  props.maxLength !== undefined &&
                  props.maxLength >= 0 &&
                  next.length > props.maxLength
                ) {
                  details.cancel();
                }
              }}
              render={
                <textarea
                  ref={textarea}
                  onSubmit={onSubmit}
                  onSelect={
                    suggestion === undefined
                      ? onSelect
                      : (event) => {
                          setAtEnd(
                            event.currentTarget.selectionStart === event.currentTarget.value.length &&
                              event.currentTarget.selectionEnd === event.currentTarget.value.length,
                          );
                          onSelect?.(event);
                        }
                  }
                />
              }
            />
          </SDKInputGroup>
          {suggestion !== undefined && (
            <span
              className="yg-ghost-hint"
              id={`${binding.id}-suggestion`}
              aria-hidden={!available}
              data-visible={available}
            >
              Press Tab or right arrow to accept
            </span>
          )}
        </>
      )}
    </Field>
  );
}

type StandardSelectProps = FieldInfo &
  Omit<ComponentProps<"select">, "size" | "value" | "defaultValue" | "onChange"> & {
    options: Option[];
    placeholder?: string;
    size?: ControlSize;
    controlSize?: ControlSize;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    onChange?: React.ChangeEventHandler<HTMLSelectElement>;
  };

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
  autoComplete: _autoComplete,
  form: _form,
  multiple: _multiple,
  ...restProps
}: StandardSelectProps) {
  const triggerRest = restProps as Record<string, unknown>;
  const resolvedSize = size ?? controlSize ?? "regular";
  const hasEmptyOption = options.some((option) => option.id === "");
  const sdkItems = options.map((option) => ({
    value: option.id,
    label: option.label,
    disabled: option.disabled,
  }));
  const controlled = value !== undefined;
  const resolvedValue = controlled
    ? value === "" && !hasEmptyOption
      ? null
      : String(value)
    : undefined;
  const resolvedDefault = controlled
    ? undefined
    : defaultValue !== undefined
      ? defaultValue === "" && !hasEmptyOption
        ? null
        : String(defaultValue)
      : placeholder
        ? null
        : (options.find((option) => !option.disabled)?.id ?? null);

  return (
    <Field {...{ id, label, help, error, layout, hiddenLabel }}>
      {(binding) => (
        <SDKSelect
          items={sdkItems}
          value={resolvedValue}
          defaultValue={resolvedDefault}
          name={name}
          disabled={disabled}
          required={required}
          onValueChange={(next) => {
            const normalized = next ?? "";
            onValueChange?.(normalized);
            if (onChange) {
              const target = { value: normalized, name: name ?? "" };
              onChange({
                target,
                currentTarget: target,
              } as unknown as React.ChangeEvent<HTMLSelectElement>);
            }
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

export function Switch({
  label,
  help,
  id,
  className,
  disabled,
  invalid,
  presentation = "row",
  onCheckedChange,
  ...props
}: Checkable & {
  help?: string;
  presentation?: "row" | "inset";
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (value: boolean) => void;
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const labelId = inputId + "-label";
  const helpId = help ? inputId + "-help" : undefined;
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
  id,
  className,
  disabled,
  invalid,
  ...props
}: Checkable & {
  checked?: boolean | "indeterminate";
  defaultChecked?: boolean | "indeterminate";
  onCheckedChange?: (value: boolean | "indeterminate") => void;
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return (
    <div
      className={cx("yg-choice yg-checkbox", className)}
      data-disabled={disabled || undefined}
      data-invalid={invalid || undefined}
    >
      <SDKCheckbox {...props} id={inputId} disabled={disabled} aria-invalid={invalid || undefined}>
        <CheckboxIndicator keepMounted>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path className="yg-checkbox-check" d="M6.24 12.96 10.32 16.8 18.24 7.68" />
            <path className="yg-checkbox-mixed" d="M7 12h10" />
          </svg>
        </CheckboxIndicator>
      </SDKCheckbox>
      <label htmlFor={inputId}>
        <span>{label}</span>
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
  name,
  presentation = "standard",
  columns,
}: RadioGroupProps) {
  return (
    <fieldset className="yg-fieldset" data-invalid={invalid || undefined}>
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
        style={
          columns === undefined
            ? undefined
            : { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }
        }
        aria-label={label}
        aria-invalid={invalid || undefined}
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
              style={{ gridColumn: option.column }}
            >
              <SDKRadioItem
                value={option.id}
                disabled={option.disabled}
                aria-label={option.accessibleLabel}
                style={{ backgroundColor: option.color }}
              />
              {columns === undefined && (
                <span className="yg-meta" aria-hidden="true">
                  {option.label}
                </span>
              )}
            </div>
          ) : (
            <div key={option.id}>
              <label data-disabled={disabled || option.disabled ? "" : undefined}>
                <div>
                  <SDKRadioItem value={option.id} disabled={option.disabled}>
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
    </fieldset>
  );
}

export function Combobox({
  id,
  label,
  options,
  value,
  onValueChange,
  disabled,
  name,
  help,
  error,
  layout,
  hiddenLabel,
  placeholder,
  size = "regular",
  className,
}: Choices &
  Pick<FieldInfo, "id" | "help" | "error" | "layout" | "hiddenLabel"> & {
    placeholder?: string;
    size?: ControlSize;
    className?: string;
  }) {
  const [controller] = useState(() => createComboboxController<string>());
  return (
    <Field {...{ id, label, help, error, layout, hiddenLabel }}>
      {(binding) => (
        <SDKCombobox
          controller={controller}
          value={value || null}
          name={name}
          disabled={disabled}
          itemToLabel={(id) => options.find((option) => option.id === id)?.label ?? ""}
          onValueChange={(next, details) => {
            if (next === null) {
              details.cancel();
              return;
            }
            onValueChange(next);
          }}
        >
          <span className="yg-combobox-wrap">
            <ComboboxInput
              {...binding}
              className={cx(
                "yg-standalone yg-combobox-input",
                `yg-input-size-${size}`,
                className,
              )}
              placeholder={placeholder}
              autoComplete="off"
              onFocus={(event) => event.currentTarget.select()}
              onClick={(event) => {
                if (event.currentTarget.getAttribute("aria-expanded") === "true") return;
                controller.open();
                controller.setQuery("");
              }}
            />
            <span className="yg-combobox-chevron" aria-hidden="true">
              <Icon name="down" size={14} />
            </span>
          </span>
          <ComboboxContent
            className="yg-popup-menu yg-combobox-popup"
            sideOffset={6}
            align="start"
            collisionPadding={8}
          >
            <ComboboxList aria-label={label}>
              {options.map((option) => (
                <ComboboxItem
                  key={option.id}
                  value={option.id}
                  label={option.label}
                  disabled={option.disabled}
                  className="yg-select-option"
                >
                  <span className="yg-select-option-label">{option.label}</span>
                  <ComboboxItemIndicator className="yg-select-option-check">
                    <Icon name="check" size={14} />
                  </ComboboxItemIndicator>
                </ComboboxItem>
              ))}
            </ComboboxList>
            <ComboboxEmpty className="yg-help">{words["state.no-matches"]}</ComboboxEmpty>
          </ComboboxContent>
        </SDKCombobox>
      )}
    </Field>
  );
}

export function FileDrop({
  label,
  onFiles,
  accept,
  multiple = false,
  disabled = false,
  progress,
  className,
}: {
  label: string;
  onFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  progress?: number;
  className?: string;
}) {
  const id = useId();
  const [selectedCount, setSelectedCount] = useState(0);
  const [message, setMessage] = useState("");
  const percent =
    selectedCount > 0 && progress !== undefined && Number.isFinite(progress)
      ? Math.round(Math.min(1, Math.max(0, progress)) * 100)
      : null;
  const processing = percent !== null && percent < 100;
  const complete = selectedCount > 0 && !processing;
  const formats = accept
    ?.split(",")
    .map((rule) => rule.trim())
    .filter(Boolean)
    .map((rule) =>
      rule.endsWith("/*")
        ? rule.split("/")[0] + " files"
        : (rule.split("/").at(-1) ?? rule).replace(/^\./, "").toUpperCase(),
    )
    .join(", ");

  return (
    <div className={cx("yg-file-drop-wrap", className)}>
      <span className="yg-label" id={`${id}-label`}>
        {label}
      </span>
      <SDKFileInput
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onValueChange={(files) => {
          setSelectedCount(files.length);
          setMessage(
            files.length
              ? `${files.length} ${files.length === 1 ? "file" : "files"} selected.`
              : "",
          );
          onFiles(files);
        }}
        onReject={(rejections) => {
          if (!rejections.length) return;
          setMessage(
            `${rejections.length} ${rejections.length === 1 ? "file was" : "files were"} not added${accept ? ` (accepted: ${accept})` : ""}.`,
          );
        }}
      >
        <FileInputDropzone
          className="yg-file-drop"
          data-processing={processing || undefined}
          data-accepted={complete || undefined}
          aria-labelledby={`${id}-label`}
        >
          <span className="yg-file-drop-core">
            <Icon name="upload" size={20} className="yg-file-drop-mark" />
            <Icon name="check" size={20} className="yg-file-drop-check" />
            {percent !== null && (
              <span
                className="yg-file-drop-progress"
                data-complete={!processing || undefined}
                role="progressbar"
                aria-label="Preparing selected files"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                aria-hidden={!processing || undefined}
              >
                <svg viewBox="0 0 72 72" aria-hidden="true">
                  <circle cx="36" cy="36" r="33" pathLength="100" style={{ strokeDashoffset: 100 - percent }} />
                </svg>
                <span>{percent}%</span>
              </span>
            )}
          </span>
          <div className="yg-file-drop-copy">
            <strong>
              {processing ? "Preparing files" : complete ? "Files selected" : "Drop files here"}
            </strong>
            <span id={`${id}-formats`}>{formats || "Choose a file from your device"}</span>
          </div>
          <FileInputTrigger className="yg-button yg-file-drop-trigger" data-emphasis="soft" data-control-size="compact">
            Browse
          </FileInputTrigger>
        </FileInputDropzone>
        <FileInputList className="yg-file-drop-list" aria-label="Selected files">
          <FileInputItem className="yg-file-drop-item">
            {({ file }) => (
              <>
                <Icon name="file" size={14} />
                <span className="yg-file-drop-item-name">{file.name}</span>
                <span className="yg-meta">{formatFileSize(file.size)}</span>
                <FileInputItemRemove className="yg-button yg-icon-button" data-emphasis="quiet" data-control-size="compact" aria-label={`Remove ${file.name}`}>
                  <Icon name="close" size={14} />
                </FileInputItemRemove>
              </>
            )}
          </FileInputItem>
        </FileInputList>
      </SDKFileInput>
      {message && (
        <span className="yg-file-drop-status" role="status">
          {message}
        </span>
      )}
    </div>
  );
}

export function TokenInput({
  id,
  label,
  help,
  error,
  layout,
  hiddenLabel,
  values,
  onValuesChange,
  placeholder = "Add item and press Enter",
  disabled,
  className,
}: FieldInfo & {
  values: string[];
  onValuesChange: (values: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}) {
  const [draft, setDraft] = useState("");

  function commitTokens(raw: string) {
    const seen = new Set(values);
    const additions: string[] = [];
    for (const part of raw.split(",")) {
      const cleaned = part.trim();
      if (cleaned.length > 0 && !seen.has(cleaned)) {
        seen.add(cleaned);
        additions.push(cleaned);
      }
    }
    if (additions.length) {
      onValuesChange([...values, ...additions]);
    }
    setDraft("");
  }

  const tokens: Token[] = values.map((v) => ({
    id: v,
    type: "tag",
    value: v,
    label: v,
  }));
  const sdkValue: (string | Token)[] = draft ? [...tokens, draft] : tokens;

  return (
    <Field {...{ id, label, help, error, layout, hiddenLabel }}>
      {(binding) => (
        <div
          className={cx("yg-token-input", className)}
          data-disabled={disabled || undefined}
          data-invalid={Boolean(error) || undefined}
        >
          <SDKTokenInput
            disabled={disabled}
            value={sdkValue}
            onValueChange={(segments) => {
              const nextTokens: string[] = [];
              const textParts: string[] = [];
              for (const seg of segments) {
                if (typeof seg === "string") textParts.push(seg);
                else nextTokens.push(seg.value);
              }
              const joined = textParts.join("");
              if (joined.includes(",")) {
                const pieces = joined.split(",");
                const trailing = pieces.pop() ?? "";
                const seen = new Set(nextTokens);
                const added: string[] = [];
                for (const p of pieces) {
                  const cleaned = p.trim();
                  if (cleaned.length > 0 && !seen.has(cleaned)) {
                    seen.add(cleaned);
                    added.push(cleaned);
                  }
                }
                setDraft(trailing);
                onValuesChange([...nextTokens, ...added]);
              } else {
                setDraft(joined);
                if (
                  nextTokens.length !== values.length ||
                  nextTokens.some((v, idx) => v !== values[idx])
                ) {
                  onValuesChange(nextTokens);
                }
              }
            }}
            onSubmit={() => {
              if (draft.trim()) commitTokens(draft);
            }}
            renderToken={(token) => (
              <TokenInputToken className="yg-token-chip">
                <span>{token.label}</span>
                {!disabled && (
                  <TokenInputTokenRemove
                    className="yg-token-chip-remove"
                    aria-label={`Remove ${token.label}`}
                  >
                    <Icon name="close" size={14} />
                  </TokenInputTokenRemove>
                )}
              </TokenInputToken>
            )}
          >
            <TokenInputEditor
              id={binding.id}
              aria-describedby={binding["aria-describedby"]}
              aria-invalid={binding["aria-invalid"]}
              className="yg-token-editor"
              placeholder={values.length === 0 ? placeholder : ""}
              onBlur={() => {
                if (draft.trim()) commitTokens(draft);
              }}
            />
          </SDKTokenInput>
        </div>
      )}
    </Field>
  );
}
