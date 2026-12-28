"use client";
import {
  Field as SDKField,
  FieldDescription as SDKFieldDescription,
  FieldError as SDKFieldError,
  FieldLabel as SDKFieldLabel,
  FieldLegend as SDKFieldLegend,
  FieldSet as SDKFieldSet,
} from "@ui-sdk/react/field";
import { Input as SDKInput, InputGroup as SDKInputGroup } from "@ui-sdk/react/input";
import { createInputController, Textarea as SDKTextarea } from "@ui-sdk/react/textarea";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { type ControlSize, cssVars, cx, Icon, Inline, Stack } from "../foundation/foundation.js";
import { IconButton } from "./actions.js";
import {
  describedBy,
  type FieldAttributes,
  type FieldInfo,
  type FieldLayout,
} from "./form-helpers.js";
import { KineticGlyph } from "./kinetic-glyph.js";

export type { FieldLayout };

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
      <Stack className="yg-field-group-fields">{children}</Stack>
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
    <Inline {...props} className={cx("yg-form-row", className)} align={align}>
      {children}
    </Inline>
  );
}

type InputProps = Omit<ComponentProps<"input">, "size"> &
  FieldInfo & {
    size?: ControlSize;
    /** @deprecated Focus motion is built into Yogurt input CSS tokens; this compatibility prop is a no-op. */
    motion?: "spring";
    busy?: boolean;
  };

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
            className={cx(
              "yg-input",
              `yg-input-size-${size}`,
              busy !== undefined && "yg-input-async",
              className,
            )}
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
            {busy && <KineticGlyph variant="asterisk" className="yg-spinner" />}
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
          {busy ? (
            <KineticGlyph variant="asterisk" className="yg-icon yg-spinner" />
          ) : (
            <Icon name="search" size={size === "compact" ? 14 : 16} />
          )}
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
          {value && !disabled ? (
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

function canShowGhost(input: HTMLTextAreaElement, allowIdle = false) {
  if (input.scrollTop || input.scrollLeft) return false;
  if (allowIdle && input.ownerDocument.activeElement !== input) return true;
  return input.selectionStart === input.value.length && input.selectionEnd === input.value.length;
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
  current,
  available,
  suffix,
}: {
  current: string;
  available: boolean;
  suffix: string;
}) {
  return (
    <div className="yg-ghost-mirror" aria-hidden="true">
      <span>{current}</span>
      {available && (
        <span className="yg-ghost-suffix">
          <SuggestionLetters text={suffix} interval={8} cap={200} />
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
): boolean {
  const hasModifier = event.shiftKey || event.altKey || event.ctrlKey || event.metaKey;
  const isAcceptKey = event.key === "Tab" || event.key === "ArrowRight";
  return (
    isAcceptKey &&
    !hasModifier &&
    !event.defaultPrevented &&
    !event.nativeEvent.isComposing &&
    !disabled &&
    !readOnly &&
    !exceedsMaxLength(suggestion.length, maxLength) &&
    current.length > 0 &&
    input.value === current &&
    suggestion.length > current.length &&
    suggestion.startsWith(current) &&
    canShowGhost(input)
  );
}

function useTextareaGhostEffects({
  textarea,
  suggestion,
  formAttr,
  isControlledRef,
  setLocalValue,
  setAtEnd,
}: {
  textarea: React.RefObject<HTMLTextAreaElement | null>;
  suggestion?: string;
  formAttr?: string;
  isControlledRef: React.RefObject<boolean>;
  setLocalValue: (value: string) => void;
  setAtEnd: (value: boolean) => void;
}) {
  useLayoutEffect(() => {
    const input = textarea.current;
    if (suggestion === undefined || !input) return;
    if (!isControlledRef.current) setLocalValue(input.value);
    const syncCaret = () => setAtEnd(canShowGhost(input, true));
    syncCaret();
    input.addEventListener("scroll", syncCaret);
    return () => input.removeEventListener("scroll", syncCaret);
  }, [isControlledRef, setAtEnd, setLocalValue, suggestion, textarea]);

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
        setAtEnd(canShowGhost(input, true));
      }, 0);
    };
    form.addEventListener("reset", reset);
    return () => {
      form.removeEventListener("reset", reset);
      if (timer) clearTimeout(timer);
    };
  }, [formAttr, isControlledRef, setAtEnd, setLocalValue, suggestion, textarea]);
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
  busy,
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

  useTextareaGhostEffects({
    textarea,
    suggestion,
    formAttr: props.form,
    isControlledRef,
    setLocalValue,
    setAtEnd,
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
    const canAccept = canAcceptSuggestionKey(
      event,
      input,
      current,
      suggestion,
      props.disabled,
      props.readOnly,
      props.maxLength,
    );
    if (canAccept && completionController.setValue(suggestion)) {
      event.preventDefault();
      if (value == null) setLocalValue(input.value);
    }
  }

  function handleChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
    if (hasSuggestion) setAtEnd(canShowGhost(event.currentTarget));
    if (value == null) setLocalValue(event.currentTarget.value);
    props.onChange?.(event);
  }

  const handleKeyUp: ComponentProps<"textarea">["onKeyUp"] = hasSuggestion
    ? (event) => {
        setAtEnd(canShowGhost(event.currentTarget));
        props.onKeyUp?.(event);
      }
    : props.onKeyUp;

  const handleMouseUp: ComponentProps<"textarea">["onMouseUp"] = hasSuggestion
    ? (event) => {
        setAtEnd(canShowGhost(event.currentTarget));
        props.onMouseUp?.(event);
      }
    : props.onMouseUp;

  const handleSelect: ComponentProps<"textarea">["onSelect"] = hasSuggestion
    ? (event) => {
        setAtEnd(canShowGhost(event.currentTarget));
        onSelect?.(event);
      }
    : onSelect;

  const groupClassName = cx(
    "yg-input yg-textarea",
    hasSuggestion && "yg-ghost-input",
    busy !== undefined && "yg-input-async",
    className,
  );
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
              <GhostMirror current={current} available={available} suffix={suffix} />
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
            {busy && <KineticGlyph variant="asterisk" className="yg-spinner" />}
          </SDKInputGroup>
          {hasSuggestion && (
            <span
              className="yg-ghost-hint yg-sr-only"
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
