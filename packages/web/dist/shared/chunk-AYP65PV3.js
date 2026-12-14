"use client";
import {
  useSpringCssVar
} from "./chunk-JIRAHYLO.js";
import {
  cssVars,
  cx
} from "./chunk-FLBH3ER4.js";

// packages/web/src/controls/binary-gate.tsx
import { useId, useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function BinaryGateFormInput({
  name,
  value,
  required,
  disabled,
  checked,
  onCheckedChange
}) {
  if (name === void 0 && !required) return null;
  return /* @__PURE__ */ jsx(
    "input",
    {
      type: "checkbox",
      className: "yg-sr-only",
      tabIndex: -1,
      "aria-hidden": "true",
      name,
      value: value ?? "on",
      required,
      disabled,
      checked,
      onChange: (event) => {
        if (!disabled) onCheckedChange(event.currentTarget.checked);
      }
    }
  );
}
function BinaryGate({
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
  className
}) {
  const labelId = useId();
  const descriptionId = useId();
  const gateRef = useRef(null);
  const inlineMode = !description;
  useSpringCssVar(gateRef, "--yg-gate-x", checked ? 1 : 0, disabled);
  const formInput = /* @__PURE__ */ jsx(
    BinaryGateFormInput,
    {
      name,
      value,
      required,
      disabled,
      checked,
      onCheckedChange
    }
  );
  const gateButton = /* @__PURE__ */ jsxs(
    "button",
    {
      ref: gateRef,
      id,
      type: "button",
      role: "switch",
      className: "yg-binary-gate",
      "aria-checked": checked,
      "aria-required": required || void 0,
      "aria-invalid": invalid || void 0,
      "aria-labelledby": labelId,
      "aria-describedby": description ? descriptionId : void 0,
      disabled,
      "data-armed": checked || void 0,
      style: cssVars({ "--yg-gate-target": checked ? 1 : 0 }),
      onFocus,
      onBlur,
      onClick: () => {
        if (!disabled) onCheckedChange(!checked);
      },
      children: [
        !disabled && /* @__PURE__ */ jsx("span", { className: "yg-binary-gate-carriage", "aria-hidden": "true" }),
        /* @__PURE__ */ jsx("span", { className: "yg-binary-gate-slot", "data-active": !checked || void 0, children: offLabel }),
        /* @__PURE__ */ jsxs("span", { className: "yg-binary-gate-slot", "data-active": checked || void 0, children: [
          /* @__PURE__ */ jsx("span", { className: "yg-binary-gate-dot", "aria-hidden": "true" }),
          onLabel
        ] })
      ]
    }
  );
  if (inlineMode) {
    return /* @__PURE__ */ jsxs(
      "div",
      {
        className: cx("yg-binary-gate-unit", className),
        "data-disabled": disabled || void 0,
        "data-invalid": invalid || void 0,
        children: [
          formInput,
          gateButton,
          /* @__PURE__ */ jsx("span", { id: labelId, className: "yg-binary-gate-label", children: label })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cx("yg-binary-gate-field", className),
      "data-disabled": disabled || void 0,
      "data-invalid": invalid || void 0,
      children: [
        formInput,
        /* @__PURE__ */ jsxs("div", { className: "yg-binary-gate-copy", children: [
          /* @__PURE__ */ jsx("span", { id: labelId, className: "yg-binary-gate-label", children: label }),
          /* @__PURE__ */ jsx("span", { id: descriptionId, className: "yg-help", children: description })
        ] }),
        gateButton
      ]
    }
  );
}

export {
  BinaryGate
};
