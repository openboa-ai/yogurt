"use client";
import {
  IconButton
} from "./chunk-OUHUHBEN.js";
import {
  KineticGlyph
} from "./chunk-HWSDHSF2.js";
import {
  Icon,
  cssVars,
  cx
} from "./chunk-FLBH3ER4.js";

// packages/web/src/controls/forms.tsx
import {
  Field as SDKField,
  FieldDescription as SDKFieldDescription,
  FieldError as SDKFieldError,
  FieldLabel as SDKFieldLabel,
  FieldLegend as SDKFieldLegend,
  FieldSet as SDKFieldSet
} from "@ui-sdk/react/field";
import { Input as SDKInput, InputGroup as SDKInputGroup } from "@ui-sdk/react/input";
import { createInputController, Textarea as SDKTextarea } from "@ui-sdk/react/textarea";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState
} from "react";

// packages/web/src/controls/form-helpers.ts
function describedBy(...values) {
  const ids = values.flatMap(
    (value) => typeof value === "string" ? value.trim().split(/\s+/).filter(Boolean) : []
  );
  return [...new Set(ids)].join(" ") || void 0;
}

// packages/web/src/controls/forms.tsx
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function Label({ htmlFor, children, className, ...props }) {
  return /* @__PURE__ */ jsx("label", { ...props, htmlFor, className: cx("yg-label", className), children });
}
function HelpText(props) {
  return /* @__PURE__ */ jsx("p", { ...props, className: cx("yg-help", props.className) });
}
function FieldError(props) {
  return /* @__PURE__ */ jsx("p", { ...props, className: cx("yg-error", props.className) });
}
function Field({
  id,
  label,
  help,
  error,
  layout = "vertical",
  hiddenLabel = false,
  labelEnd,
  className,
  children
}) {
  const fallback = useId();
  const input = id ?? fallback;
  const description = [help && `${input}-help`, error && `${input}-error`].filter(Boolean).join(" ") || void 0;
  const labelEl = /* @__PURE__ */ jsx(SDKFieldLabel, { htmlFor: input, className: cx("yg-label", hiddenLabel && "yg-sr-only"), children: label });
  const labelNode = labelEnd ? /* @__PURE__ */ jsxs("div", { className: "yg-ghost-head", children: [
    labelEl,
    labelEnd
  ] }) : labelEl;
  const controlNode = children({
    id: input,
    "aria-describedby": description,
    "aria-invalid": error ? true : void 0
  });
  const feedbackNode = /* @__PURE__ */ jsxs(Fragment, { children: [
    help && /* @__PURE__ */ jsx(SDKFieldDescription, { id: `${input}-help`, className: "yg-help", children: help }),
    error && /* @__PURE__ */ jsx(SDKFieldError, { id: `${input}-error`, match: true, className: "yg-error", children: error })
  ] });
  if (layout === "responsive") {
    return /* @__PURE__ */ jsx("div", { className: cx("yg-field-responsive", className), children: /* @__PURE__ */ jsxs(SDKField, { invalid: Boolean(error), className: "yg-field", "data-layout": "responsive", children: [
      /* @__PURE__ */ jsx("div", { className: "yg-field-label-col", children: labelNode }),
      /* @__PURE__ */ jsxs("div", { className: "yg-field-control-col", children: [
        controlNode,
        feedbackNode
      ] })
    ] }) });
  }
  if (layout === "horizontal") {
    return /* @__PURE__ */ jsxs(
      SDKField,
      {
        invalid: Boolean(error),
        className: cx("yg-field", className),
        "data-layout": "horizontal",
        children: [
          /* @__PURE__ */ jsx("div", { className: "yg-field-label-col", children: labelNode }),
          /* @__PURE__ */ jsxs("div", { className: "yg-field-control-col", children: [
            controlNode,
            feedbackNode
          ] })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxs(SDKField, { invalid: Boolean(error), className: cx("yg-field", className), "data-layout": "vertical", children: [
    labelNode,
    controlNode,
    feedbackNode
  ] });
}
function FieldGroup({
  legend,
  description,
  className,
  children,
  ...props
}) {
  return /* @__PURE__ */ jsxs(SDKFieldSet, { ...props, className: cx("yg-fieldset yg-field-group", className), children: [
    legend && /* @__PURE__ */ jsx(SDKFieldLegend, { className: "yg-field-group-legend", children: legend }),
    description && /* @__PURE__ */ jsx("p", { className: "yg-help yg-field-group-description", children: description }),
    /* @__PURE__ */ jsx("div", { className: "yg-field-group-fields", children })
  ] });
}
function FormRow({
  align = "end",
  className,
  children,
  ...props
}) {
  return /* @__PURE__ */ jsx("div", { ...props, className: cx("yg-form-row", className), "data-align": align, children });
}
function cancelImperativeOverflow(next, details, maxLength) {
  if (details.reason === "imperative" && maxLength !== void 0 && maxLength >= 0 && next.length > maxLength) {
    details.cancel();
  }
}
function TextField({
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
}) {
  return /* @__PURE__ */ jsx(Field, { ...{ id, label, help, error, layout, hiddenLabel }, children: (binding) => {
    const ariaBusy = busy || props["aria-busy"];
    const ariaDescribedBy = describedBy(props["aria-describedby"], binding["aria-describedby"]);
    const ariaInvalid = binding["aria-invalid"] ?? props["aria-invalid"];
    return /* @__PURE__ */ jsxs(
      SDKInputGroup,
      {
        className: cx(
          "yg-input",
          `yg-input-size-${size}`,
          busy !== void 0 && "yg-input-async",
          className
        ),
        "data-busy": busy || void 0,
        children: [
          /* @__PURE__ */ jsx(
            SDKInput,
            {
              ...props,
              ...binding,
              "aria-busy": ariaBusy,
              "aria-describedby": ariaDescribedBy,
              "aria-invalid": ariaInvalid,
              render: onSelect ? /* @__PURE__ */ jsx("input", { onSelect }) : void 0,
              value: value == null ? void 0 : String(value),
              defaultValue: defaultValue == null ? void 0 : String(defaultValue),
              onValueChange: (next, details) => cancelImperativeOverflow(next, details, props.maxLength)
            }
          ),
          busy && /* @__PURE__ */ jsx(KineticGlyph, { variant: "asterisk", className: "yg-spinner" })
        ]
      }
    );
  } });
}
function SearchField({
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
  size = "regular"
}) {
  const ref = useRef(null);
  return /* @__PURE__ */ jsx(Field, { ...{ id, label, help, error, layout, hiddenLabel }, children: (binding) => /* @__PURE__ */ jsxs(
    SDKInputGroup,
    {
      className: cx("yg-input", `yg-input-size-${size}`),
      "data-busy": busy || void 0,
      children: [
        busy ? /* @__PURE__ */ jsx(KineticGlyph, { variant: "asterisk", className: "yg-icon yg-spinner" }) : /* @__PURE__ */ jsx(Icon, { name: "search", size: size === "compact" ? 14 : 16 }),
        /* @__PURE__ */ jsx(
          SDKInput,
          {
            ...binding,
            name,
            ref,
            type: "search",
            value,
            disabled,
            "aria-busy": busy || void 0,
            placeholder,
            onChange: (e) => onValueChange(e.target.value),
            onKeyDown
          }
        ),
        value && !disabled ? /* @__PURE__ */ jsx(
          IconButton,
          {
            label: `Clear ${label.toLowerCase()}`,
            icon: "close",
            size: size === "compact" ? "compact" : "regular",
            onClick: () => {
              onValueChange("");
              ref.current?.focus();
            }
          }
        ) : void 0
      ]
    }
  ) });
}
function toGhostLetters(word, offset, interval, cap) {
  const letters = [];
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
  cap
}) {
  return Array.from(text.matchAll(/\s+|\S+/gu), (match) => {
    const offset = match.index;
    return /^\s/u.test(match[0]) ? /* @__PURE__ */ jsx("span", { children: match[0] }, offset) : /* @__PURE__ */ jsx("span", { className: "yg-ghost-word", children: toGhostLetters(match[0], offset, interval, cap).map((item) => /* @__PURE__ */ jsx("span", { style: cssVars({ "--yg-ghost-delay": `${item.delay}ms` }), children: item.letter }, item.key)) }, offset);
  });
}
function canShowGhost(input, allowIdle = false) {
  if (input.scrollTop || input.scrollLeft) return false;
  if (allowIdle && input.ownerDocument.activeElement !== input) return true;
  return input.selectionStart === input.value.length && input.selectionEnd === input.value.length;
}
function exceedsMaxLength(length, maxLength) {
  return maxLength != null && maxLength >= 0 && length > maxLength;
}
function textareaCountTone(charCount, maxLen) {
  if (maxLen == null || maxLen <= 0) return void 0;
  if (charCount >= maxLen) return "danger";
  if (charCount >= Math.floor(maxLen * 0.85)) return "warning";
  return void 0;
}
function resolveTextareaLabelEnd({
  suggestion,
  available,
  showCount,
  charCount,
  maxLen
}) {
  if (suggestion !== void 0 && available) {
    return /* @__PURE__ */ jsx("span", { className: "yg-ghost-key", "aria-hidden": "true", children: "Tab \u21B9" });
  }
  if (showCount && maxLen != null && maxLen > 0) {
    return /* @__PURE__ */ jsxs(
      "span",
      {
        className: "yg-meta yg-textarea-count",
        "data-tone": textareaCountTone(charCount, maxLen),
        "aria-live": "polite",
        children: [
          charCount,
          "/",
          maxLen
        ]
      }
    );
  }
  return void 0;
}
function GhostMirror({
  current,
  available,
  suffix
}) {
  return /* @__PURE__ */ jsxs("div", { className: "yg-ghost-mirror", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("span", { children: current }),
    available && /* @__PURE__ */ jsx("span", { className: "yg-ghost-suffix", children: /* @__PURE__ */ jsx(SuggestionLetters, { text: suffix, interval: 8, cap: 200 }) })
  ] });
}
function canAcceptSuggestionKey(event, input, current, suggestion, disabled, readOnly, maxLength) {
  const hasModifier = event.shiftKey || event.altKey || event.ctrlKey || event.metaKey;
  const isAcceptKey = event.key === "Tab" || event.key === "ArrowRight";
  return isAcceptKey && !hasModifier && !event.defaultPrevented && !event.nativeEvent.isComposing && !disabled && !readOnly && !exceedsMaxLength(suggestion.length, maxLength) && current.length > 0 && input.value === current && suggestion.length > current.length && suggestion.startsWith(current) && canShowGhost(input);
}
function useTextareaGhostEffects({
  textarea,
  suggestion,
  formAttr,
  isControlledRef,
  setLocalValue,
  setAtEnd
}) {
  useLayoutEffect(() => {
    const input = textarea.current;
    if (suggestion === void 0 || !input) return;
    if (!isControlledRef.current) setLocalValue(input.value);
    const syncCaret = () => setAtEnd(canShowGhost(input, true));
    syncCaret();
    input.addEventListener("scroll", syncCaret);
    return () => input.removeEventListener("scroll", syncCaret);
  }, [isControlledRef, setAtEnd, setLocalValue, suggestion, textarea]);
  useEffect(() => {
    const input = textarea.current;
    const form = formAttr ? input?.ownerDocument.forms.namedItem(formAttr) ?? input?.form : input?.form;
    if (suggestion === void 0 || !input || !form) return;
    let timer;
    const reset = (event) => {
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
function Textarea({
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
}) {
  const [localValue, setLocalValue] = useState(() => String(defaultValue ?? ""));
  const [completionController] = useState(createInputController);
  const [atEnd, setAtEnd] = useState(true);
  const textarea = useRef(null);
  const isControlledRef = useRef(value != null);
  isControlledRef.current = value != null;
  const hasSuggestion = suggestion !== void 0;
  const current = value == null ? localValue : String(value);
  const suffix = current && suggestion?.startsWith(current) ? suggestion.slice(current.length) : "";
  const available = Boolean(suffix) && atEnd && !props.disabled && !props.readOnly && !exceedsMaxLength(suggestion?.length ?? 0, props.maxLength);
  useTextareaGhostEffects({
    textarea,
    suggestion,
    formAttr: props.form,
    isControlledRef,
    setLocalValue,
    setAtEnd
  });
  const labelEndNode = resolveTextareaLabelEnd({
    suggestion,
    available,
    showCount,
    charCount: current.length,
    maxLen: props.maxLength
  });
  function handleSuggestionKeyDown(event) {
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
      props.maxLength
    );
    if (canAccept && completionController.setValue(suggestion)) {
      event.preventDefault();
      if (value == null) setLocalValue(input.value);
    }
  }
  function handleChange(event) {
    if (hasSuggestion) setAtEnd(canShowGhost(event.currentTarget));
    if (value == null) setLocalValue(event.currentTarget.value);
    props.onChange?.(event);
  }
  const handleKeyUp = hasSuggestion ? (event) => {
    setAtEnd(canShowGhost(event.currentTarget));
    props.onKeyUp?.(event);
  } : props.onKeyUp;
  const handleMouseUp = hasSuggestion ? (event) => {
    setAtEnd(canShowGhost(event.currentTarget));
    props.onMouseUp?.(event);
  } : props.onMouseUp;
  const handleSelect = hasSuggestion ? (event) => {
    setAtEnd(canShowGhost(event.currentTarget));
    onSelect?.(event);
  } : onSelect;
  const groupClassName = cx(
    "yg-input yg-textarea",
    hasSuggestion && "yg-ghost-input",
    busy !== void 0 && "yg-input-async",
    className
  );
  const ariaBusy = busy || props["aria-busy"];
  const textareaValue = value == null ? void 0 : String(value);
  const textareaDefaultValue = defaultValue == null ? void 0 : String(defaultValue);
  const textareaKeyDown = hasSuggestion ? handleSuggestionKeyDown : props.onKeyDown;
  return /* @__PURE__ */ jsx(Field, { ...{ id, label, help, error, layout, hiddenLabel }, labelEnd: labelEndNode, children: (binding) => /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(SDKInputGroup, { className: groupClassName, "data-busy": busy || void 0, children: [
      hasSuggestion && /* @__PURE__ */ jsx(GhostMirror, { current, available, suffix }),
      /* @__PURE__ */ jsx(
        SDKTextarea,
        {
          ...props,
          ...binding,
          rows,
          "aria-busy": ariaBusy,
          controller: hasSuggestion ? completionController : void 0,
          "aria-describedby": describedBy(
            props["aria-describedby"],
            binding["aria-describedby"],
            available && `${binding.id}-suggestion`
          ),
          "aria-invalid": binding["aria-invalid"] ?? props["aria-invalid"],
          value: textareaValue,
          defaultValue: textareaDefaultValue,
          onChange: handleChange,
          onKeyUp: handleKeyUp,
          onMouseUp: handleMouseUp,
          onKeyDown: textareaKeyDown,
          onValueChange: (next, details) => cancelImperativeOverflow(next, details, props.maxLength),
          render: /* @__PURE__ */ jsx("textarea", { ref: textarea, onSubmit, onSelect: handleSelect })
        }
      ),
      busy && /* @__PURE__ */ jsx(KineticGlyph, { variant: "asterisk", className: "yg-spinner" })
    ] }),
    hasSuggestion && /* @__PURE__ */ jsx(
      "span",
      {
        className: "yg-ghost-hint yg-sr-only",
        id: `${binding.id}-suggestion`,
        "aria-hidden": !available,
        "data-visible": available,
        children: "Press Tab or right arrow to accept"
      }
    )
  ] }) });
}

export {
  describedBy,
  Label,
  HelpText,
  FieldError,
  Field,
  FieldGroup,
  FormRow,
  TextField,
  SearchField,
  Textarea
};
