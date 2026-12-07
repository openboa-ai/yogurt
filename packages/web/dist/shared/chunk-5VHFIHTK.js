"use client";
import {
  words
} from "./chunk-5GJUJT3P.js";
import {
  IconButton
} from "./chunk-SVMJUATF.js";
import {
  Icon,
  cx
} from "./chunk-JVQ4C7XV.js";

// packages/web/src/controls/forms.tsx
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState
} from "react";
import {
  Field as SDKField,
  FieldDescription as SDKFieldDescription,
  FieldError as SDKFieldError,
  FieldLabel as SDKFieldLabel,
  FieldLegend as SDKFieldLegend,
  FieldSet as SDKFieldSet
} from "@ui-sdk/react/field";
import { Input as SDKInput, InputGroup as SDKInputGroup } from "@ui-sdk/react/input";
import { Textarea as SDKTextarea, createInputController } from "@ui-sdk/react/textarea";
import {
  Select as SDKSelect,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue
} from "@ui-sdk/react/select";
import {
  Combobox as SDKCombobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  createComboboxController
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
  formatFileSize
} from "@ui-sdk/react/file-input";
import {
  TokenInput as SDKTokenInput,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove
} from "@ui-sdk/react/token-input";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function Label(props) {
  return /* @__PURE__ */ jsx("label", { ...props, className: cx("yg-label", props.className) });
}
function HelpText(props) {
  return /* @__PURE__ */ jsx("p", { ...props, className: cx("yg-help", props.className) });
}
function FieldError(props) {
  return /* @__PURE__ */ jsx("p", { ...props, className: cx("yg-error", props.className) });
}
function describedBy(...values) {
  const ids = values.flatMap(
    (value) => typeof value === "string" ? value.trim().split(/\s+/).filter(Boolean) : []
  );
  return [...new Set(ids)].join(" ") || void 0;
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
  const description = [help && input + "-help", error && input + "-error"].filter(Boolean).join(" ") || void 0;
  const labelEl = /* @__PURE__ */ jsx(
    SDKFieldLabel,
    {
      htmlFor: input,
      className: cx("yg-label", hiddenLabel && "yg-sr-only"),
      children: label
    }
  );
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
    help && /* @__PURE__ */ jsx(SDKFieldDescription, { id: input + "-help", className: "yg-help", children: help }),
    error && /* @__PURE__ */ jsx(SDKFieldError, { id: input + "-error", match: true, className: "yg-error", children: error })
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
    return /* @__PURE__ */ jsxs(SDKField, { invalid: Boolean(error), className: cx("yg-field", className), "data-layout": "horizontal", children: [
      /* @__PURE__ */ jsx("div", { className: "yg-field-label-col", children: labelNode }),
      /* @__PURE__ */ jsxs("div", { className: "yg-field-control-col", children: [
        controlNode,
        feedbackNode
      ] })
    ] });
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
function SpringTextInput({
  value,
  defaultValue,
  onSelect,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    SDKInput,
    {
      ...props,
      value: value == null ? void 0 : String(value),
      defaultValue: defaultValue == null ? void 0 : String(defaultValue),
      render: onSelect ? /* @__PURE__ */ jsx("input", { onSelect }) : void 0,
      onValueChange: (next, details) => {
        if (details.reason === "imperative" && props.maxLength !== void 0 && props.maxLength >= 0 && next.length > props.maxLength) {
          details.cancel();
        }
      }
    }
  );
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
  motion,
  busy,
  size = "regular",
  ...props
}) {
  return /* @__PURE__ */ jsx(Field, { ...{ id, label, help, error, layout, hiddenLabel }, children: (binding) => /* @__PURE__ */ jsxs(
    SDKInputGroup,
    {
      className: cx("yg-input", `yg-input-size-${size}`, className),
      "data-busy": busy || void 0,
      children: [
        motion === "spring" && (props.type ?? "text") === "text" && !Array.isArray(value) && !Array.isArray(defaultValue) ? /* @__PURE__ */ jsx(
          SpringTextInput,
          {
            ...props,
            ...binding,
            "aria-busy": busy || props["aria-busy"],
            "aria-describedby": describedBy(props["aria-describedby"], binding["aria-describedby"]),
            "aria-invalid": binding["aria-invalid"] ?? props["aria-invalid"],
            value,
            defaultValue
          }
        ) : /* @__PURE__ */ jsx(
          SDKInput,
          {
            ...props,
            ...binding,
            "aria-busy": busy || props["aria-busy"],
            "aria-describedby": describedBy(props["aria-describedby"], binding["aria-describedby"]),
            "aria-invalid": binding["aria-invalid"] ?? props["aria-invalid"],
            value: value == null ? void 0 : String(value),
            defaultValue: defaultValue == null ? void 0 : String(defaultValue),
            onValueChange: (next, details) => {
              if (details.reason === "imperative" && props.maxLength !== void 0 && props.maxLength >= 0 && next.length > props.maxLength) {
                details.cancel();
              }
            }
          }
        ),
        busy && /* @__PURE__ */ jsx("span", { className: "yg-spinner", "aria-hidden": "true" })
      ]
    }
  ) });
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
  return /* @__PURE__ */ jsx(Field, { ...{ id, label, help, error, layout, hiddenLabel }, children: (binding) => /* @__PURE__ */ jsxs(SDKInputGroup, { className: cx("yg-input", `yg-input-size-${size}`), "data-busy": busy || void 0, children: [
    /* @__PURE__ */ jsx(Icon, { name: "search", size: size === "compact" ? 14 : 16 }),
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
    busy ? /* @__PURE__ */ jsx("span", { className: "yg-spinner", "aria-hidden": "true" }) : value && !disabled ? /* @__PURE__ */ jsx(
      IconButton,
      {
        label: "Clear " + label.toLowerCase(),
        icon: "close",
        size: size === "compact" ? "compact" : "regular",
        onClick: () => {
          onValueChange("");
          ref.current?.focus();
        }
      }
    ) : void 0
  ] }) });
}
function SuggestionLetters({ text, interval, cap }) {
  return Array.from(text.matchAll(/\s+|\S+/gu), (match) => {
    const offset = match.index;
    return /^\s/u.test(match[0]) ? /* @__PURE__ */ jsx("span", { children: match[0] }, offset) : /* @__PURE__ */ jsx("span", { className: "yg-ghost-word", children: Array.from(match[0], (letter, i) => /* @__PURE__ */ jsx("span", { style: { animationDelay: `${Math.min((offset + i) * interval, cap)}ms` }, children: letter }, i)) }, offset);
  });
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
  busy = false,
  rows = 3,
  ...props
}) {
  const [localValue, setLocalValue] = useState(() => String(defaultValue ?? ""));
  const [completionController] = useState(createInputController);
  const [atEnd, setAtEnd] = useState(true);
  const [accepted, setAccepted] = useState(null);
  const accepting = useRef(false);
  const textarea = useRef(null);
  const current = value == null ? localValue : String(value);
  const suffix = current && suggestion?.startsWith(current) ? suggestion.slice(current.length) : "";
  const available = !!suffix && atEnd && !props.disabled && !props.readOnly && (props.maxLength == null || props.maxLength < 0 || (suggestion?.length ?? 0) <= props.maxLength);
  const rolling = !!accepted && accepted.prefix + accepted.suffix === current;
  useEffect(() => {
    if (!accepted) return;
    const timer = setTimeout(
      () => setAccepted(null),
      Math.min(400, Array.from(accepted.suffix).length * 16) + 420
    );
    return () => clearTimeout(timer);
  }, [accepted]);
  useLayoutEffect(() => {
    const input = textarea.current;
    if (suggestion === void 0 || !input) return;
    if (value == null) setLocalValue(input.value);
    setAtEnd(
      input.ownerDocument.activeElement !== input || input.selectionStart === input.value.length && input.selectionEnd === input.value.length
    );
    setAccepted(null);
  }, [suggestion]);
  useEffect(() => {
    const input = textarea.current;
    const form = input?.form;
    if (suggestion === void 0 || !input || !form) return;
    let timer;
    const reset = (event) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        if (event.defaultPrevented || textarea.current !== input) return;
        if (value == null) setLocalValue(input.value);
        setAtEnd(
          input.ownerDocument.activeElement !== input || input.selectionStart === input.value.length && input.selectionEnd === input.value.length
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
  const countTone = maxLen != null && maxLen > 0 ? charCount >= maxLen ? "danger" : charCount >= Math.floor(maxLen * 0.85) ? "warning" : void 0 : void 0;
  const labelEndNode = suggestion !== void 0 && available ? /* @__PURE__ */ jsx("span", { className: "yg-ghost-key", "aria-hidden": "true", children: "Tab \u21B9" }) : showCount && maxLen != null && maxLen > 0 ? /* @__PURE__ */ jsxs("span", { className: "yg-meta yg-textarea-count", "data-tone": countTone, "aria-live": "polite", children: [
    charCount,
    "/",
    maxLen
  ] }) : void 0;
  return /* @__PURE__ */ jsx(Field, { ...{ id, label, help, error, layout, hiddenLabel }, labelEnd: labelEndNode, children: (binding) => /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(
      SDKInputGroup,
      {
        className: cx(
          "yg-input yg-textarea",
          suggestion !== void 0 && "yg-ghost-input",
          className
        ),
        "data-busy": busy || void 0,
        children: [
          suggestion !== void 0 && /* @__PURE__ */ jsxs("div", { className: "yg-ghost-mirror", "aria-hidden": "true", "data-accepted": rolling || void 0, children: [
            /* @__PURE__ */ jsx("span", { children: rolling ? accepted?.prefix : current }),
            available && /* @__PURE__ */ jsx("span", { className: "yg-ghost-suffix", children: /* @__PURE__ */ jsx(SuggestionLetters, { text: suffix, interval: 8, cap: 200 }) }),
            rolling && accepted && /* @__PURE__ */ jsx("span", { className: "yg-ghost-accepted", children: /* @__PURE__ */ jsx(SuggestionLetters, { text: accepted.suffix, interval: 16, cap: 400 }) })
          ] }),
          /* @__PURE__ */ jsx(
            SDKTextarea,
            {
              ...props,
              ...binding,
              rows,
              "aria-busy": busy || props["aria-busy"],
              controller: suggestion !== void 0 ? completionController : void 0,
              "aria-describedby": describedBy(
                props["aria-describedby"],
                binding["aria-describedby"],
                available && `${binding.id}-suggestion`
              ),
              "aria-invalid": binding["aria-invalid"] ?? props["aria-invalid"],
              "data-accepted": rolling || void 0,
              value: value == null ? void 0 : String(value),
              defaultValue: defaultValue == null ? void 0 : String(defaultValue),
              onChange: (event) => {
                if (suggestion !== void 0) {
                  if (!accepting.current) setAccepted(null);
                  setAtEnd(
                    event.currentTarget.selectionStart === event.currentTarget.value.length && event.currentTarget.selectionEnd === event.currentTarget.value.length
                  );
                }
                if (value == null) setLocalValue(event.currentTarget.value);
                props.onChange?.(event);
              },
              onKeyUp: suggestion === void 0 ? props.onKeyUp : (event) => {
                setAtEnd(
                  event.currentTarget.selectionStart === event.currentTarget.value.length && event.currentTarget.selectionEnd === event.currentTarget.value.length
                );
                props.onKeyUp?.(event);
              },
              onMouseUp: suggestion === void 0 ? props.onMouseUp : (event) => {
                setAtEnd(
                  event.currentTarget.selectionStart === event.currentTarget.value.length && event.currentTarget.selectionEnd === event.currentTarget.value.length
                );
                props.onMouseUp?.(event);
              },
              onKeyDown: suggestion === void 0 ? props.onKeyDown : (event) => {
                props.onKeyDown?.(event);
                const input = event.currentTarget;
                const keySuffix = input.value && suggestion?.startsWith(input.value) ? suggestion.slice(input.value.length) : "";
                if (!keySuffix || !suggestion || props.disabled || props.readOnly || props.maxLength != null && props.maxLength >= 0 && suggestion.length > props.maxLength || event.defaultPrevented || event.nativeEvent.isComposing || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey || event.key !== "Tab" && event.key !== "ArrowRight" || input.selectionStart !== input.value.length || input.selectionEnd !== input.value.length || input.value !== current) {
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
              },
              onValueChange: (next, details) => {
                if (details.reason === "imperative" && props.maxLength !== void 0 && props.maxLength >= 0 && next.length > props.maxLength) {
                  details.cancel();
                }
              },
              render: /* @__PURE__ */ jsx(
                "textarea",
                {
                  ref: textarea,
                  onSubmit,
                  onSelect: suggestion === void 0 ? onSelect : (event) => {
                    setAtEnd(
                      event.currentTarget.selectionStart === event.currentTarget.value.length && event.currentTarget.selectionEnd === event.currentTarget.value.length
                    );
                    onSelect?.(event);
                  }
                }
              )
            }
          )
        ]
      }
    ),
    suggestion !== void 0 && /* @__PURE__ */ jsx(
      "span",
      {
        className: "yg-ghost-hint",
        id: `${binding.id}-suggestion`,
        "aria-hidden": !available,
        "data-visible": available,
        children: "Press Tab or right arrow to accept"
      }
    )
  ] }) });
}
function Select({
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
}) {
  const triggerRest = restProps;
  const resolvedSize = size ?? controlSize ?? "regular";
  const hasEmptyOption = options.some((option) => option.id === "");
  const sdkItems = options.map((option) => ({
    value: option.id,
    label: option.label,
    disabled: option.disabled
  }));
  const controlled = value !== void 0;
  const resolvedValue = controlled ? value === "" && !hasEmptyOption ? null : String(value) : void 0;
  const resolvedDefault = controlled ? void 0 : defaultValue !== void 0 ? defaultValue === "" && !hasEmptyOption ? null : String(defaultValue) : placeholder ? null : options.find((option) => !option.disabled)?.id ?? null;
  return /* @__PURE__ */ jsx(Field, { ...{ id, label, help, error, layout, hiddenLabel }, children: (binding) => /* @__PURE__ */ jsxs(
    SDKSelect,
    {
      items: sdkItems,
      value: resolvedValue,
      defaultValue: resolvedDefault,
      name,
      disabled,
      required,
      onValueChange: (next) => {
        const normalized = next ?? "";
        onValueChange?.(normalized);
        if (onChange) {
          const target = { value: normalized, name: name ?? "" };
          onChange({
            target,
            currentTarget: target
          });
        }
      },
      children: [
        /* @__PURE__ */ jsxs(
          SelectTrigger,
          {
            ...triggerRest,
            id: binding.id,
            "aria-describedby": describedBy(ariaDescribedBy, binding["aria-describedby"]),
            "aria-invalid": binding["aria-invalid"] ?? ariaInvalid,
            className: cx(
              "yg-select",
              "yg-select-trigger",
              `yg-input-size-${resolvedSize}`,
              className
            ),
            children: [
              /* @__PURE__ */ jsx(SelectValue, { placeholder, className: "yg-select-value" }),
              /* @__PURE__ */ jsx(Icon, { name: "down", size: 14 })
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          SelectContent,
          {
            className: "yg-popup-menu yg-select-popup",
            sideOffset: 6,
            align: "start",
            collisionPadding: 8,
            children: options.map((option) => /* @__PURE__ */ jsxs(
              SelectItem,
              {
                value: option.id,
                label: option.label,
                disabled: option.disabled,
                className: "yg-select-option",
                children: [
                  /* @__PURE__ */ jsx("span", { className: "yg-select-option-label", children: option.label }),
                  /* @__PURE__ */ jsx(SelectItemIndicator, { className: "yg-select-option-check", children: /* @__PURE__ */ jsx(Icon, { name: "check", size: 14 }) })
                ]
              },
              option.id
            ))
          }
        )
      ]
    }
  ) });
}
function Switch({
  label,
  help,
  id,
  className,
  disabled,
  invalid,
  presentation = "row",
  onCheckedChange,
  ...props
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const labelId = inputId + "-label";
  const helpId = help ? inputId + "-help" : void 0;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cx("yg-choice yg-switch", className),
      "data-presentation": presentation,
      "data-disabled": disabled || void 0,
      "data-invalid": invalid || void 0,
      children: [
        /* @__PURE__ */ jsx(
          SDKSwitch,
          {
            ...props,
            id: inputId,
            disabled,
            "aria-invalid": invalid || void 0,
            "aria-labelledby": labelId,
            "aria-describedby": helpId,
            onCheckedChange,
            children: /* @__PURE__ */ jsx(SwitchThumb, {})
          }
        ),
        /* @__PURE__ */ jsx("label", { htmlFor: inputId, children: /* @__PURE__ */ jsxs("span", { children: [
          /* @__PURE__ */ jsx("span", { id: labelId, children: label }),
          help && /* @__PURE__ */ jsx("span", { id: helpId, className: "yg-help", children: help })
        ] }) })
      ]
    }
  );
}
function Checkbox({
  label,
  id,
  className,
  disabled,
  invalid,
  ...props
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cx("yg-choice yg-checkbox", className),
      "data-disabled": disabled || void 0,
      "data-invalid": invalid || void 0,
      children: [
        /* @__PURE__ */ jsx(SDKCheckbox, { ...props, id: inputId, disabled, "aria-invalid": invalid || void 0, children: /* @__PURE__ */ jsx(CheckboxIndicator, { keepMounted: true, children: /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsx("path", { className: "yg-checkbox-check", d: "M6.24 12.96 10.32 16.8 18.24 7.68" }),
          /* @__PURE__ */ jsx("path", { className: "yg-checkbox-mixed", d: "M7 12h10" })
        ] }) }) }),
        /* @__PURE__ */ jsx("label", { htmlFor: inputId, children: /* @__PURE__ */ jsx("span", { children: label }) })
      ]
    }
  );
}
function RadioGroup({
  label,
  options,
  value,
  onValueChange,
  disabled,
  invalid,
  name,
  presentation = "standard",
  columns
}) {
  return /* @__PURE__ */ jsxs("fieldset", { className: "yg-fieldset", "data-invalid": invalid || void 0, children: [
    /* @__PURE__ */ jsx("legend", { className: "yg-label", children: label }),
    /* @__PURE__ */ jsx(
      SDKRadio,
      {
        className: presentation === "swatches" ? "yg-swatch-list" : presentation === "cards" ? "yg-radio yg-radio-cards" : "yg-radio",
        "data-aligned": columns !== void 0 || void 0,
        style: columns === void 0 ? void 0 : { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` },
        "aria-label": label,
        "aria-invalid": invalid || void 0,
        value,
        name,
        disabled,
        onValueChange: (next) => {
          if (next !== null) onValueChange(next);
        },
        children: options.map(
          (option) => presentation === "swatches" && "color" in option ? /* @__PURE__ */ jsxs(
            "div",
            {
              className: "yg-swatch-choice",
              "data-step": option.label,
              style: { gridColumn: option.column },
              children: [
                /* @__PURE__ */ jsx(
                  SDKRadioItem,
                  {
                    value: option.id,
                    disabled: option.disabled,
                    "aria-label": option.accessibleLabel,
                    style: { backgroundColor: option.color }
                  }
                ),
                columns === void 0 && /* @__PURE__ */ jsx("span", { className: "yg-meta", "aria-hidden": "true", children: option.label })
              ]
            },
            option.id
          ) : /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsxs("label", { "data-disabled": disabled || option.disabled ? "" : void 0, children: [
            /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(SDKRadioItem, { value: option.id, disabled: option.disabled, children: /* @__PURE__ */ jsx(RadioIndicator, {}) }) }),
            /* @__PURE__ */ jsxs("span", { className: "yg-radio-copy", children: [
              /* @__PURE__ */ jsx("span", { children: option.label }),
              option.description && /* @__PURE__ */ jsx("span", { className: "yg-help", children: option.description })
            ] })
          ] }) }, option.id)
        )
      }
    )
  ] });
}
function Combobox({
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
  className
}) {
  const [controller] = useState(() => createComboboxController());
  return /* @__PURE__ */ jsx(Field, { ...{ id, label, help, error, layout, hiddenLabel }, children: (binding) => /* @__PURE__ */ jsxs(
    SDKCombobox,
    {
      controller,
      value: value || null,
      name,
      disabled,
      itemToLabel: (id2) => options.find((option) => option.id === id2)?.label ?? "",
      onValueChange: (next, details) => {
        if (next === null) {
          details.cancel();
          return;
        }
        onValueChange(next);
      },
      children: [
        /* @__PURE__ */ jsxs("span", { className: "yg-combobox-wrap", children: [
          /* @__PURE__ */ jsx(
            ComboboxInput,
            {
              ...binding,
              className: cx(
                "yg-standalone yg-combobox-input",
                `yg-input-size-${size}`,
                className
              ),
              placeholder,
              autoComplete: "off",
              onFocus: (event) => event.currentTarget.select(),
              onClick: (event) => {
                if (event.currentTarget.getAttribute("aria-expanded") === "true") return;
                controller.open();
                controller.setQuery("");
              }
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "yg-combobox-chevron", "aria-hidden": "true", children: /* @__PURE__ */ jsx(Icon, { name: "down", size: 14 }) })
        ] }),
        /* @__PURE__ */ jsxs(
          ComboboxContent,
          {
            className: "yg-popup-menu yg-combobox-popup",
            sideOffset: 6,
            align: "start",
            collisionPadding: 8,
            children: [
              /* @__PURE__ */ jsx(ComboboxList, { "aria-label": label, children: options.map((option) => /* @__PURE__ */ jsxs(
                ComboboxItem,
                {
                  value: option.id,
                  label: option.label,
                  disabled: option.disabled,
                  className: "yg-select-option",
                  children: [
                    /* @__PURE__ */ jsx("span", { className: "yg-select-option-label", children: option.label }),
                    /* @__PURE__ */ jsx(ComboboxItemIndicator, { className: "yg-select-option-check", children: /* @__PURE__ */ jsx(Icon, { name: "check", size: 14 }) })
                  ]
                },
                option.id
              )) }),
              /* @__PURE__ */ jsx(ComboboxEmpty, { className: "yg-help", children: words["state.no-matches"] })
            ]
          }
        )
      ]
    }
  ) });
}
function FileDrop({
  label,
  onFiles,
  accept,
  multiple = false,
  disabled = false,
  progress,
  className
}) {
  const id = useId();
  const [selectedCount, setSelectedCount] = useState(0);
  const [message, setMessage] = useState("");
  const percent = selectedCount > 0 && progress !== void 0 && Number.isFinite(progress) ? Math.round(Math.min(1, Math.max(0, progress)) * 100) : null;
  const processing = percent !== null && percent < 100;
  const complete = selectedCount > 0 && !processing;
  const formats = accept?.split(",").map((rule) => rule.trim()).filter(Boolean).map(
    (rule) => rule.endsWith("/*") ? rule.split("/")[0] + " files" : (rule.split("/").at(-1) ?? rule).replace(/^\./, "").toUpperCase()
  ).join(", ");
  return /* @__PURE__ */ jsxs("div", { className: cx("yg-file-drop-wrap", className), children: [
    /* @__PURE__ */ jsx("span", { className: "yg-label", id: `${id}-label`, children: label }),
    /* @__PURE__ */ jsxs(
      SDKFileInput,
      {
        accept,
        multiple,
        disabled,
        onValueChange: (files) => {
          setSelectedCount(files.length);
          setMessage(
            files.length ? `${files.length} ${files.length === 1 ? "file" : "files"} selected.` : ""
          );
          onFiles(files);
        },
        onReject: (rejections) => {
          if (!rejections.length) return;
          setMessage(
            `${rejections.length} ${rejections.length === 1 ? "file was" : "files were"} not added${accept ? ` (accepted: ${accept})` : ""}.`
          );
        },
        children: [
          /* @__PURE__ */ jsxs(
            FileInputDropzone,
            {
              className: "yg-file-drop",
              "data-processing": processing || void 0,
              "data-accepted": complete || void 0,
              "aria-labelledby": `${id}-label`,
              children: [
                /* @__PURE__ */ jsxs("span", { className: "yg-file-drop-core", children: [
                  /* @__PURE__ */ jsx(Icon, { name: "upload", size: 20, className: "yg-file-drop-mark" }),
                  /* @__PURE__ */ jsx(Icon, { name: "check", size: 20, className: "yg-file-drop-check" }),
                  percent !== null && /* @__PURE__ */ jsxs(
                    "span",
                    {
                      className: "yg-file-drop-progress",
                      "data-complete": !processing || void 0,
                      role: "progressbar",
                      "aria-label": "Preparing selected files",
                      "aria-valuemin": 0,
                      "aria-valuemax": 100,
                      "aria-valuenow": percent,
                      "aria-hidden": !processing || void 0,
                      children: [
                        /* @__PURE__ */ jsx("svg", { viewBox: "0 0 72 72", "aria-hidden": "true", children: /* @__PURE__ */ jsx("circle", { cx: "36", cy: "36", r: "33", pathLength: "100", style: { strokeDashoffset: 100 - percent } }) }),
                        /* @__PURE__ */ jsxs("span", { children: [
                          percent,
                          "%"
                        ] })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "yg-file-drop-copy", children: [
                  /* @__PURE__ */ jsx("strong", { children: processing ? "Preparing files" : complete ? "Files selected" : "Drop files here" }),
                  /* @__PURE__ */ jsx("span", { id: `${id}-formats`, children: formats || "Choose a file from your device" })
                ] }),
                /* @__PURE__ */ jsx(FileInputTrigger, { className: "yg-button yg-file-drop-trigger", "data-emphasis": "soft", "data-control-size": "compact", children: "Browse" })
              ]
            }
          ),
          /* @__PURE__ */ jsx(FileInputList, { className: "yg-file-drop-list", "aria-label": "Selected files", children: /* @__PURE__ */ jsx(FileInputItem, { className: "yg-file-drop-item", children: ({ file }) => /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx(Icon, { name: "file", size: 14 }),
            /* @__PURE__ */ jsx("span", { className: "yg-file-drop-item-name", children: file.name }),
            /* @__PURE__ */ jsx("span", { className: "yg-meta", children: formatFileSize(file.size) }),
            /* @__PURE__ */ jsx(FileInputItemRemove, { className: "yg-button yg-icon-button", "data-emphasis": "quiet", "data-control-size": "compact", "aria-label": `Remove ${file.name}`, children: /* @__PURE__ */ jsx(Icon, { name: "close", size: 14 }) })
          ] }) }) })
        ]
      }
    ),
    message && /* @__PURE__ */ jsx("span", { className: "yg-file-drop-status", role: "status", children: message })
  ] });
}
function TokenInput({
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
  className
}) {
  const [draft, setDraft] = useState("");
  function commitTokens(raw) {
    const seen = new Set(values);
    const additions = [];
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
  const tokens = values.map((v) => ({
    id: v,
    type: "tag",
    value: v,
    label: v
  }));
  const sdkValue = draft ? [...tokens, draft] : tokens;
  return /* @__PURE__ */ jsx(Field, { ...{ id, label, help, error, layout, hiddenLabel }, children: (binding) => /* @__PURE__ */ jsx(
    "div",
    {
      className: cx("yg-token-input", className),
      "data-disabled": disabled || void 0,
      "data-invalid": Boolean(error) || void 0,
      children: /* @__PURE__ */ jsx(
        SDKTokenInput,
        {
          disabled,
          value: sdkValue,
          onValueChange: (segments) => {
            const nextTokens = [];
            const textParts = [];
            for (const seg of segments) {
              if (typeof seg === "string") textParts.push(seg);
              else nextTokens.push(seg.value);
            }
            const joined = textParts.join("");
            if (joined.includes(",")) {
              const pieces = joined.split(",");
              const trailing = pieces.pop() ?? "";
              const seen = new Set(nextTokens);
              const added = [];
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
              if (nextTokens.length !== values.length || nextTokens.some((v, idx) => v !== values[idx])) {
                onValuesChange(nextTokens);
              }
            }
          },
          onSubmit: () => {
            if (draft.trim()) commitTokens(draft);
          },
          renderToken: (token) => /* @__PURE__ */ jsxs(TokenInputToken, { className: "yg-token-chip", children: [
            /* @__PURE__ */ jsx("span", { children: token.label }),
            !disabled && /* @__PURE__ */ jsx(
              TokenInputTokenRemove,
              {
                className: "yg-token-chip-remove",
                "aria-label": `Remove ${token.label}`,
                children: /* @__PURE__ */ jsx(Icon, { name: "close", size: 14 })
              }
            )
          ] }),
          children: /* @__PURE__ */ jsx(
            TokenInputEditor,
            {
              id: binding.id,
              "aria-describedby": binding["aria-describedby"],
              "aria-invalid": binding["aria-invalid"],
              className: "yg-token-editor",
              placeholder: values.length === 0 ? placeholder : "",
              onBlur: () => {
                if (draft.trim()) commitTokens(draft);
              }
            }
          )
        }
      )
    }
  ) });
}

export {
  Label,
  HelpText,
  FieldError,
  Field,
  FieldGroup,
  FormRow,
  SpringTextInput,
  TextField,
  SearchField,
  Textarea,
  Select,
  Switch,
  Checkbox,
  RadioGroup,
  Combobox,
  FileDrop,
  TokenInput
};
