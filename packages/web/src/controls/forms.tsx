"use client";
import { CheckboxIndicator, Checkbox as SDKCheckbox } from "@ui-sdk/react/checkbox";
import {
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  createComboboxController,
  Combobox as SDKCombobox,
} from "@ui-sdk/react/combobox";
import {
  Field as SDKField,
  FieldDescription as SDKFieldDescription,
  FieldError as SDKFieldError,
  FieldLabel as SDKFieldLabel,
  FieldLegend as SDKFieldLegend,
  FieldSet as SDKFieldSet,
} from "@ui-sdk/react/field";
import {
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize,
  FileInput as SDKFileInput,
} from "@ui-sdk/react/file-input";
import { Input as SDKInput, InputGroup as SDKInputGroup } from "@ui-sdk/react/input";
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
import { BinaryGate, type BinaryGateProps } from "./atelier.js";

export { BinaryGate, type BinaryGateProps };

import { createInputController, Textarea as SDKTextarea } from "@ui-sdk/react/textarea";
import {
  TokenInput as SDKTokenInput,
  type Token,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove,
} from "@ui-sdk/react/token-input";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { type ControlSize, cssVars, cx, Icon, type Option } from "../foundation/foundation.js";
import { words } from "../foundation/words.js";
import { IconButton } from "./actions.js";

export function Label({ htmlFor, children, className, ...props }: ComponentProps<"label">) {
  return (
    <label {...props} htmlFor={htmlFor} className={cx("yg-label", className)}>
      {children}
    </label>
  );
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
    [help && `${input}-help`, error && `${input}-error`].filter(Boolean).join(" ") || undefined;

  const labelEl = (
    <SDKFieldLabel htmlFor={input} className={cx("yg-label", hiddenLabel && "yg-sr-only")}>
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
        <SDKFieldDescription id={`${input}-help`} className="yg-help">
          {help}
        </SDKFieldDescription>
      )}
      {error && (
        <SDKFieldError id={`${input}-error`} match={true} className="yg-error">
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
      <SDKField
        invalid={Boolean(error)}
        className={cx("yg-field", className)}
        data-layout="horizontal"
      >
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

function cancelImperativeOverflow(
  next: string,
  details: { reason: string; cancel: () => void },
  maxLength?: number,
) {
  if (
    details.reason === "imperative" &&
    maxLength !== undefined &&
    maxLength >= 0 &&
    next.length > maxLength
  ) {
    details.cancel();
  }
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
  motion: _motion,
  busy,
  size = "regular",
  onSelect,
  ...props
}: InputProps) {
  return (
    <Field {...{ id, label, help, error, layout, hiddenLabel }}>
      {(binding) => {
        const ariaBusy = busy || props["aria-busy"];
        const ariaDescribedBy = describedBy(props["aria-describedby"], binding["aria-describedby"]);
        const ariaInvalid = binding["aria-invalid"] ?? props["aria-invalid"];
        return (
          <SDKInputGroup
            className={cx("yg-input", `yg-input-size-${size}`, className)}
            data-busy={busy || undefined}
          >
            <SDKInput
              {...props}
              {...binding}
              aria-busy={ariaBusy}
              aria-describedby={ariaDescribedBy}
              aria-invalid={ariaInvalid}
              render={onSelect ? <input onSelect={onSelect} /> : undefined}
              value={value == null ? undefined : String(value)}
              defaultValue={defaultValue == null ? undefined : String(defaultValue)}
              onValueChange={(next, details) =>
                cancelImperativeOverflow(next, details, props.maxLength)
              }
            />
            {busy && <span className="yg-spinner" aria-hidden="true" />}
          </SDKInputGroup>
        );
      }}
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
        <SDKInputGroup
          className={cx("yg-input", `yg-input-size-${size}`)}
          data-busy={busy || undefined}
        >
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
              label={`Clear ${label.toLowerCase()}`}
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

function toGhostLetters(word: string, offset: number, interval: number, cap: number) {
  const letters: { key: string; letter: string; delay: number }[] = [];
  let pos = offset;
  for (const letter of word) {
    letters.push({ key: `${pos}-${letter}`, letter, delay: Math.min(pos * interval, cap) });
    pos += 1;
  }
  return letters;
}

function SuggestionLetters({
  text,
  interval,
  cap,
}: {
  text: string;
  interval: number;
  cap: number;
}) {
  return Array.from(text.matchAll(/\s+|\S+/gu), (match) => {
    const offset = match.index;
    return /^\s/u.test(match[0]) ? (
      <span key={offset}>{match[0]}</span>
    ) : (
      <span className="yg-ghost-word" key={offset}>
        {toGhostLetters(match[0], offset, interval, cap).map((item) => (
          <span key={item.key} style={cssVars({ "--yg-ghost-delay": `${item.delay}ms` })}>
            {item.letter}
          </span>
        ))}
      </span>
    );
  });
}

function isCaretAtEnd(input: HTMLTextAreaElement) {
  return input.selectionStart === input.value.length && input.selectionEnd === input.value.length;
}

function isCaretIdleOrAtEnd(input: HTMLTextAreaElement) {
  return input.ownerDocument.activeElement !== input || isCaretAtEnd(input);
}

function exceedsMaxLength(length: number, maxLength?: number) {
  return maxLength != null && maxLength >= 0 && length > maxLength;
}

function textareaCountTone(charCount: number, maxLen?: number): "danger" | "warning" | undefined {
  if (maxLen == null || maxLen <= 0) return undefined;
  if (charCount >= maxLen) return "danger";
  if (charCount >= Math.floor(maxLen * 0.85)) return "warning";
  return undefined;
}

function resolveTextareaLabelEnd({
  suggestion,
  available,
  showCount,
  charCount,
  maxLen,
}: {
  suggestion?: string;
  available: boolean;
  showCount: boolean;
  charCount: number;
  maxLen?: number;
}) {
  if (suggestion !== undefined && available) {
    return (
      <span className="yg-ghost-key" aria-hidden="true">
        Tab ↹
      </span>
    );
  }
  if (showCount && maxLen != null && maxLen > 0) {
    return (
      <span
        className="yg-meta yg-textarea-count"
        data-tone={textareaCountTone(charCount, maxLen)}
        aria-live="polite"
      >
        {charCount}/{maxLen}
      </span>
    );
  }
  return undefined;
}

function GhostMirror({
  rolling,
  accepted,
  current,
  available,
  suffix,
}: {
  rolling: boolean;
  accepted: { prefix: string; suffix: string } | null;
  current: string;
  available: boolean;
  suffix: string;
}) {
  return (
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
  );
}

function canAcceptSuggestionKey(
  event: React.KeyboardEvent<HTMLTextAreaElement>,
  input: HTMLTextAreaElement,
  current: string,
  suggestion: string,
  disabled: boolean | undefined,
  readOnly: boolean | undefined,
  maxLength: number | undefined,
): string | null {
  const keySuffix =
    input.value && suggestion.startsWith(input.value) ? suggestion.slice(input.value.length) : "";
  const hasModifier = event.shiftKey || event.altKey || event.ctrlKey || event.metaKey;
  const isAcceptKey = event.key === "Tab" || event.key === "ArrowRight";
  if (
    !keySuffix ||
    disabled ||
    readOnly ||
    exceedsMaxLength(suggestion.length, maxLength) ||
    event.defaultPrevented ||
    event.nativeEvent.isComposing ||
    hasModifier ||
    !isAcceptKey ||
    !isCaretAtEnd(input) ||
    input.value !== current
  ) {
    return null;
  }
  return keySuffix;
}

function useTextareaGhostEffects({
  textarea,
  suggestion,
  formAttr,
  isControlledRef,
  setLocalValue,
  setAtEnd,
  setAccepted,
}: {
  textarea: React.RefObject<HTMLTextAreaElement | null>;
  suggestion?: string;
  formAttr?: string;
  isControlledRef: React.RefObject<boolean>;
  setLocalValue: (value: string) => void;
  setAtEnd: (value: boolean) => void;
  setAccepted: (value: { prefix: string; suffix: string } | null) => void;
}) {
  useLayoutEffect(() => {
    const input = textarea.current;
    if (suggestion === undefined || !input) return;
    if (!isControlledRef.current) setLocalValue(input.value);
    setAtEnd(isCaretIdleOrAtEnd(input));
    setAccepted(null);
  }, [isControlledRef, setAccepted, setAtEnd, setLocalValue, suggestion, textarea]);

  useEffect(() => {
    const input = textarea.current;
    const form = formAttr
      ? (input?.ownerDocument.forms.namedItem(formAttr) ?? input?.form)
      : input?.form;
    if (suggestion === undefined || !input || !form) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const reset = (event: Event) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        if (event.defaultPrevented || textarea.current !== input) return;
        if (!isControlledRef.current) setLocalValue(input.value);
        setAtEnd(isCaretIdleOrAtEnd(input));
        setAccepted(null);
      }, 0);
    };
    form.addEventListener("reset", reset);
    return () => {
      form.removeEventListener("reset", reset);
      if (timer) clearTimeout(timer);
    };
  }, [formAttr, isControlledRef, setAccepted, setAtEnd, setLocalValue, suggestion, textarea]);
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
  const isControlledRef = useRef(value != null);
  isControlledRef.current = value != null;
  const hasSuggestion = suggestion !== undefined;
  const current = value == null ? localValue : String(value);
  const suffix = current && suggestion?.startsWith(current) ? suggestion.slice(current.length) : "";
  const available =
    Boolean(suffix) &&
    atEnd &&
    !props.disabled &&
    !props.readOnly &&
    !exceedsMaxLength(suggestion?.length ?? 0, props.maxLength);
  const rolling = accepted !== null && accepted.prefix + accepted.suffix === current;

  useEffect(() => {
    if (!accepted) return;
    const timer = setTimeout(
      () => setAccepted(null),
      Math.min(400, Array.from(accepted.suffix).length * 16) + 420,
    );
    return () => clearTimeout(timer);
  }, [accepted]);

  useTextareaGhostEffects({
    textarea,
    suggestion,
    formAttr: props.form,
    isControlledRef,
    setLocalValue,
    setAtEnd,
    setAccepted,
  });

  const labelEndNode = resolveTextareaLabelEnd({
    suggestion,
    available,
    showCount,
    charCount: current.length,
    maxLen: props.maxLength,
  });

  function handleSuggestionKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    props.onKeyDown?.(event);
    if (!suggestion) return;
    const input = event.currentTarget;
    const keySuffix = canAcceptSuggestionKey(
      event,
      input,
      current,
      suggestion,
      props.disabled,
      props.readOnly,
      props.maxLength,
    );
    if (!keySuffix) return;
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

  function handleChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
    if (hasSuggestion) {
      if (!accepting.current) setAccepted(null);
      setAtEnd(isCaretAtEnd(event.currentTarget));
    }
    if (value == null) setLocalValue(event.currentTarget.value);
    props.onChange?.(event);
  }

  const handleKeyUp: ComponentProps<"textarea">["onKeyUp"] = hasSuggestion
    ? (event) => {
        setAtEnd(isCaretAtEnd(event.currentTarget));
        props.onKeyUp?.(event);
      }
    : props.onKeyUp;

  const handleMouseUp: ComponentProps<"textarea">["onMouseUp"] = hasSuggestion
    ? (event) => {
        setAtEnd(isCaretAtEnd(event.currentTarget));
        props.onMouseUp?.(event);
      }
    : props.onMouseUp;

  const handleSelect: ComponentProps<"textarea">["onSelect"] = hasSuggestion
    ? (event) => {
        setAtEnd(isCaretAtEnd(event.currentTarget));
        onSelect?.(event);
      }
    : onSelect;

  const groupClassName = cx("yg-input yg-textarea", hasSuggestion && "yg-ghost-input", className);
  const ariaBusy = busy || props["aria-busy"];
  const textareaValue = value == null ? undefined : String(value);
  const textareaDefaultValue = defaultValue == null ? undefined : String(defaultValue);
  const textareaKeyDown = hasSuggestion ? handleSuggestionKeyDown : props.onKeyDown;

  return (
    <Field {...{ id, label, help, error, layout, hiddenLabel }} labelEnd={labelEndNode}>
      {(binding) => (
        <>
          <SDKInputGroup className={groupClassName} data-busy={busy || undefined}>
            {hasSuggestion && (
              <GhostMirror
                rolling={rolling}
                accepted={accepted}
                current={current}
                available={available}
                suffix={suffix}
              />
            )}
            <SDKTextarea
              {...props}
              {...binding}
              rows={rows}
              aria-busy={ariaBusy}
              controller={hasSuggestion ? completionController : undefined}
              aria-describedby={describedBy(
                props["aria-describedby"],
                binding["aria-describedby"],
                available && `${binding.id}-suggestion`,
              )}
              aria-invalid={binding["aria-invalid"] ?? props["aria-invalid"]}
              data-accepted={rolling || undefined}
              value={textareaValue}
              defaultValue={textareaDefaultValue}
              onChange={handleChange}
              onKeyUp={handleKeyUp}
              onMouseUp={handleMouseUp}
              onKeyDown={textareaKeyDown}
              onValueChange={(next, details) =>
                cancelImperativeOverflow(next, details, props.maxLength)
              }
              render={<textarea ref={textarea} onSubmit={onSubmit} onSelect={handleSelect} />}
            />
          </SDKInputGroup>
          {hasSuggestion && (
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
  autoComplete: _autoComplete,
  form: _form,
  multiple: _multiple,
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
  const describedBy = [helpId, errorId].filter(Boolean).join(" ") || undefined;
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
        aria-describedby={describedBy}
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
  const describedBy = [helpId, errorId].filter(Boolean).join(" ") || undefined;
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
        style={
          columns === undefined
            ? undefined
            : { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }
        }
        aria-label={label}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy}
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
              className={cx("yg-standalone yg-combobox-input", `yg-input-size-${size}`, className)}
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
        ? `${rule.split("/")[0]} files`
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
                  <circle
                    cx="36"
                    cy="36"
                    r="33"
                    pathLength="100"
                    style={cssVars({ "--yg-file-progress-offset": 100 - percent })}
                  />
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
          <FileInputTrigger
            className="yg-button yg-file-drop-trigger"
            data-emphasis="soft"
            data-control-size="compact"
          >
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
                <FileInputItemRemove
                  className="yg-button yg-icon-button"
                  data-emphasis="quiet"
                  data-control-size="compact"
                  aria-label={`Remove ${file.name}`}
                >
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

function collectUniqueTokens(pieces: string[], existing: readonly string[]) {
  const seen = new Set(existing);
  const added: string[] = [];
  for (const part of pieces) {
    const cleaned = part.trim();
    if (cleaned.length > 0 && !seen.has(cleaned)) {
      seen.add(cleaned);
      added.push(cleaned);
    }
  }
  return added;
}

function parseTokenSegments(segments: (string | Token)[], values: readonly string[]) {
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
    const added = collectUniqueTokens(pieces, nextTokens);
    return { nextDraft: trailing, nextValues: [...nextTokens, ...added] };
  }
  const changed =
    nextTokens.length !== values.length || nextTokens.some((v, idx) => v !== values[idx]);
  return { nextDraft: joined, nextValues: changed ? nextTokens : undefined };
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
    const additions = collectUniqueTokens(raw.split(","), values);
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
              const { nextDraft, nextValues } = parseTokenSegments(segments, values);
              setDraft(nextDraft);
              if (nextValues) onValuesChange(nextValues);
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
