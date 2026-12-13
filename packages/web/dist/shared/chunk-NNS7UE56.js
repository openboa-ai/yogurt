"use client";
import {
  BinaryGate
} from "./chunk-YZOBJNWW.js";
import {
  Field,
  describedBy
} from "./chunk-535HX55S.js";
import {
  InkArrival
} from "./chunk-BNSQ6DY6.js";
import {
  Icon,
  cssVars,
  cx
} from "./chunk-4SVEAWXY.js";

// packages/web/src/controls/choice-controls.tsx
import { CheckboxIndicator, Checkbox as SDKCheckbox } from "@ui-sdk/react/checkbox";
import { RadioIndicator, RadioGroup as SDKRadio, Radio as SDKRadioItem } from "@ui-sdk/react/radio";
import {
  Select as SDKSelect,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue
} from "@ui-sdk/react/select";
import { Switch as SDKSwitch, SwitchThumb } from "@ui-sdk/react/switch";
import { useId, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var SELECT_TRIGGER_FORWARDED_KEYS = /* @__PURE__ */ new Set([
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
  "onPointerLeave"
]);
function pickSelectTriggerProps(source) {
  const result = {};
  const entries = [];
  for (const [key, val] of Object.entries(source)) {
    if (val === void 0) continue;
    if (key.startsWith("data-") || key.startsWith("aria-") || SELECT_TRIGGER_FORWARDED_KEYS.has(key)) {
      entries.push([key, val]);
    }
  }
  Object.assign(result, Object.fromEntries(entries));
  return result;
}
function createSelectChangeEvent(value, name) {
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
    },
    timeStamp: nativeEvent.timeStamp,
    type: "change"
  };
}
function resolveSelectValues({
  options,
  placeholder,
  value,
  defaultValue
}) {
  const hasEmptyOption = options.some((option) => option.id === "");
  const normalize = (raw) => raw === "" && !hasEmptyOption ? null : String(raw);
  if (value !== void 0) {
    return { resolvedValue: normalize(value), resolvedDefault: void 0 };
  }
  const resolvedDefault = defaultValue !== void 0 ? normalize(defaultValue) : placeholder ? null : options.find((option) => !option.disabled)?.id ?? null;
  return { resolvedValue: void 0, resolvedDefault };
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
  const triggerRest = pickSelectTriggerProps(restProps);
  const resolvedSize = size ?? controlSize ?? "regular";
  const sdkItems = options.map((option) => ({
    value: option.id,
    label: option.label,
    disabled: option.disabled
  }));
  const { resolvedValue, resolvedDefault } = resolveSelectValues({
    options,
    placeholder,
    value,
    defaultValue
  });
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
        if (onChange) onChange(createSelectChangeEvent(normalized, name ?? ""));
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
            children: ({ open }) => /* @__PURE__ */ jsx(InkArrival, { active: open, children: options.map((option) => /* @__PURE__ */ jsxs(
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
            )) })
          }
        )
      ]
    }
  ) });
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
  className
}) {
  const [uncontrolled, setUncontrolled] = useState(defaultChecked);
  const current = checked ?? uncontrolled;
  return /* @__PURE__ */ jsx(
    BinaryGate,
    {
      id,
      label,
      name,
      value,
      description: help,
      checked: current,
      onCheckedChange: (next) => {
        if (checked === void 0) setUncontrolled(next);
        onCheckedChange?.(next);
      },
      disabled,
      required,
      invalid,
      onFocus,
      onBlur,
      offLabel,
      onLabel,
      className
    }
  );
}
function Switch({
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
}) {
  const generatedId = useId();
  if (variant === "gate") {
    return /* @__PURE__ */ jsx(
      SwitchGate,
      {
        ...props,
        id,
        label,
        help,
        checked,
        defaultChecked,
        onCheckedChange,
        disabled,
        invalid,
        offLabel,
        onLabel,
        className
      }
    );
  }
  const inputId = id ?? generatedId;
  const labelId = `${inputId}-label`;
  const helpId = help ? `${inputId}-help` : void 0;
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
            checked,
            defaultChecked,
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
  help,
  error,
  id,
  className,
  disabled,
  invalid,
  ...props
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const labelId = `${inputId}-label`;
  const helpId = help ? `${inputId}-help` : void 0;
  const errorId = error ? `${inputId}-error` : void 0;
  const describedByIds = [helpId, errorId].filter(Boolean).join(" ") || void 0;
  const isInvalid = Boolean(invalid || error);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cx("yg-choice yg-checkbox", className),
      "data-disabled": disabled || void 0,
      "data-invalid": isInvalid || void 0,
      children: [
        /* @__PURE__ */ jsx(
          SDKCheckbox,
          {
            ...props,
            id: inputId,
            disabled,
            "aria-invalid": isInvalid || void 0,
            "aria-labelledby": labelId,
            "aria-describedby": describedByIds,
            children: /* @__PURE__ */ jsx(CheckboxIndicator, { keepMounted: true, children: /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", children: [
              /* @__PURE__ */ jsx("path", { className: "yg-checkbox-check", d: "M6.24 12.96 10.32 16.8 18.24 7.68" }),
              /* @__PURE__ */ jsx("path", { className: "yg-checkbox-mixed", d: "M7 12h10" })
            ] }) })
          }
        ),
        /* @__PURE__ */ jsx("label", { htmlFor: inputId, children: /* @__PURE__ */ jsxs("span", { children: [
          /* @__PURE__ */ jsx("span", { id: labelId, children: label }),
          help && /* @__PURE__ */ jsx("span", { id: helpId, className: "yg-help", children: help }),
          error && /* @__PURE__ */ jsx("span", { id: errorId, className: "yg-error", role: "alert", children: error })
        ] }) })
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
  help,
  error,
  name,
  presentation = "standard",
  columns
}) {
  const groupId = useId();
  const helpId = help ? `${groupId}-help` : void 0;
  const errorId = error ? `${groupId}-error` : void 0;
  const describedByIds = [helpId, errorId].filter(Boolean).join(" ") || void 0;
  const isInvalid = Boolean(invalid || error);
  return /* @__PURE__ */ jsxs("fieldset", { className: "yg-fieldset", "data-invalid": isInvalid || void 0, children: [
    /* @__PURE__ */ jsx("legend", { className: "yg-label", children: label }),
    /* @__PURE__ */ jsx(
      SDKRadio,
      {
        className: presentation === "swatches" ? "yg-swatch-list" : presentation === "cards" ? "yg-radio yg-radio-cards" : "yg-radio",
        "data-aligned": columns !== void 0 || void 0,
        style: columns === void 0 ? void 0 : cssVars({ "--yg-radio-columns": columns }),
        "aria-label": label,
        "aria-invalid": isInvalid || void 0,
        "aria-describedby": describedByIds,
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
              style: option.column !== void 0 ? cssVars({ "--yg-swatch-column": option.column }) : void 0,
              children: [
                /* @__PURE__ */ jsx(
                  SDKRadioItem,
                  {
                    value: option.id,
                    disabled: option.disabled,
                    "aria-label": option.accessibleLabel,
                    style: cssVars({ "--yg-swatch-color": option.color })
                  }
                ),
                columns === void 0 && /* @__PURE__ */ jsx("span", { className: "yg-meta", "aria-hidden": "true", children: option.label })
              ]
            },
            option.id
          ) : /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsxs(
            "label",
            {
              htmlFor: `${groupId}-${option.id}`,
              "data-disabled": disabled || option.disabled ? "" : void 0,
              children: [
                /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(
                  SDKRadioItem,
                  {
                    id: `${groupId}-${option.id}`,
                    value: option.id,
                    disabled: option.disabled,
                    children: /* @__PURE__ */ jsx(RadioIndicator, {})
                  }
                ) }),
                /* @__PURE__ */ jsxs("span", { className: "yg-radio-copy", children: [
                  /* @__PURE__ */ jsx("span", { children: option.label }),
                  option.description && /* @__PURE__ */ jsx("span", { className: "yg-help", children: option.description })
                ] })
              ]
            }
          ) }, option.id)
        )
      }
    ),
    help && /* @__PURE__ */ jsx("p", { id: helpId, className: "yg-help", children: help }),
    error && /* @__PURE__ */ jsx("p", { id: errorId, className: "yg-error", role: "alert", children: error })
  ] });
}

export {
  Select,
  Switch,
  Checkbox,
  RadioGroup
};
