"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Input as SDKInput, InputGroup as SDKInputGroup } from "@ui-sdk/react/input";
import { createOTPInputController, OTPInputGroup, OTPInputSlot, OTPInput as SDKOTP, } from "@ui-sdk/react/otp-input";
import { Toggle as SDKToggle, ToggleGroup as SDKToggleGroup } from "@ui-sdk/react/toggle";
import { createElement, useLayoutEffect, useRef, useState, } from "react";
import { cssVars, cx, Icon } from "../foundation/foundation.js";
import { Field, SpringTextInput } from "./forms.js";
const OTP_SLOT_KEYS = Array.from({ length: 12 }, (_, n) => `otp-slot-${n}`);
function mergeDescribedBy(a, b) {
    return [a, b].filter(Boolean).join(" ") || undefined;
}
function cancelOverMaxLength(next, details, maxLength) {
    if (details.reason === "imperative" &&
        maxLength !== undefined &&
        maxLength >= 0 &&
        next.length > maxLength) {
        details.cancel();
    }
}
function nextHorizontalIndex(key, index, length, rtl) {
    switch (key) {
        case "ArrowRight":
            return (index + (rtl ? -1 : 1) + length) % length;
        case "ArrowLeft":
            return (index + (rtl ? 1 : -1) + length) % length;
        case "Home":
            return 0;
        case "End":
            return length - 1;
        default:
            return undefined;
    }
}
function InputGroupControl({ input, binding, sharedInput, motion, }) {
    if (!sharedInput) {
        return _jsx("input", { ...input, ...binding });
    }
    const ariaInvalid = binding["aria-invalid"] ?? input["aria-invalid"];
    const ariaDescribedBy = mergeDescribedBy(input["aria-describedby"], binding["aria-describedby"]);
    if (motion === "spring" && (input.type ?? "text") === "text") {
        return (_jsx(SpringTextInput, { ...input, ...binding, "aria-invalid": ariaInvalid, "aria-describedby": ariaDescribedBy }));
    }
    const { onSelect, ...sharedProps } = input;
    return (_jsx(SDKInput, { ...sharedProps, ...binding, "aria-invalid": ariaInvalid, "aria-describedby": ariaDescribedBy, render: onSelect ? _jsx("input", { onSelect: onSelect }) : undefined, value: input.value == null ? undefined : String(input.value), defaultValue: input.defaultValue == null ? undefined : String(input.defaultValue), onValueChange: (next, details) => cancelOverMaxLength(next, details, input.maxLength) }));
}
export function InputGroup({ label, leading, trailing, help, error, id, size = "featured", motion, containerClassName, ...input }) {
    const sharedInput = ["text", "search", "email", "url", "tel", "password"].includes(input.type ?? "text") &&
        !Array.isArray(input.value) &&
        !Array.isArray(input.defaultValue);
    return (_jsx(Field, { id, label, help, error, children: (binding) => (_jsxs(SDKInputGroup, { className: cx("yg-input yg-input-group", `yg-input-size-${size}`, containerClassName), children: [leading, _jsx(InputGroupControl, { input: input, binding: binding, sharedInput: sharedInput, motion: motion }), trailing] })) }));
}
function OtpDigit({ value }) {
    return _jsx("span", { className: "yg-otp-digit", children: value });
}
function insertOTPDigits(field, digits, count) {
    const start = field.selectionStart ?? field.value.length;
    const end = field.selectionEnd ?? start;
    return (field.value.slice(0, start) + digits + field.value.slice(end)).slice(0, count);
}
export function InputOTP({ label, length = 6, value, onValueChange, name, disabled, verified = false, help, error, }) {
    const count = Math.max(1, Math.min(12, Math.trunc(length) || 6));
    const [controller] = useState(createOTPInputController);
    const root = useRef(null);
    useLayoutEffect(() => {
        const host = root.current;
        const field = host?.querySelector("input");
        if (!host || !field)
            return;
        field.removeAttribute("maxlength");
        field.removeAttribute("minlength");
        field.pattern = "[0-9]*";
        const cleanReplacement = (event) => {
            const text = event.data;
            if (event.defaultPrevented ||
                !event.cancelable ||
                event.isComposing ||
                !event.inputType.startsWith("insert") ||
                !text ||
                event.target !== field) {
                return;
            }
            const digits = text.replace(/\D/g, "");
            if (!digits || digits === text)
                return;
            event.preventDefault();
            event.stopPropagation();
            controller.setValue(insertOTPDigits(field, digits, count), { reason: "input-change", event });
        };
        host.addEventListener("beforeinput", cleanReplacement, true);
        return () => host.removeEventListener("beforeinput", cleanReplacement, true);
    }, [controller, count]);
    const confirmed = verified && value.length >= count;
    return (_jsx(Field, { label, help, error, children: (binding) => (_jsxs(SDKOTP, { ...binding, ref: root, "aria-label": label, className: "yg-otp", "data-agent-secret": "", "data-partial": (value.length > 0 && value.length < count) || undefined, "data-verified": confirmed || undefined, maxLength: count, pattern: "digits", controller: controller, onInputCapture: (event) => {
                const field = event.target;
                if (!(field instanceof HTMLInputElement))
                    return;
                const raw = field.value;
                const digits = raw.replace(/\D/g, "").slice(0, count);
                if (raw === digits)
                    return;
                event.stopPropagation();
                field.value = value;
                controller.setValue(digits, { reason: "input-change", event: event.nativeEvent });
            }, onPasteCapture: (event) => {
                const text = event.clipboardData.getData("text/plain");
                if (!/[^\d\s-]/.test(text) || !(event.target instanceof HTMLInputElement))
                    return;
                const digits = text.replace(/\D/g, "");
                if (!digits)
                    return;
                event.stopPropagation();
                event.preventDefault();
                controller.setValue(insertOTPDigits(event.target, digits, count), {
                    reason: "paste",
                    event: event.nativeEvent,
                });
            }, name: name, disabled: disabled, value: value, onValueChange: onValueChange, style: cssVars({ "--yg-digits": count }), children: [_jsx(OTPInputGroup, { className: "yg-otp-slots", children: OTP_SLOT_KEYS.slice(0, count).map((slotKey, index) => (_jsx(OTPInputSlot, { index: index, render: _jsx("span", {}), children: ({ char }) => char && (_jsx("span", { className: "yg-otp-ink", children: _jsx(OtpDigit, { value: char }, char) })) }, slotKey))) }), confirmed && (_jsxs("span", { role: "status", className: "yg-otp-confirmation", children: [_jsx(Icon, { name: "check", size: 14 }), " Verified"] }))] })) }));
}
export { Slider } from "./slider.js";
export function Toggle({ pressed, defaultPressed, onPressedChange, children, disabled, invalid, size = "regular", className, }) {
    const [internal, setInternal] = useState(Boolean(defaultPressed));
    const active = pressed ?? internal;
    return (_jsx(SDKToggle, { pressed: active, onPressedChange: (next) => {
            if (pressed === undefined)
                setInternal(next);
            onPressedChange?.(next);
        }, className: cx("yg-button yg-toggle", className), "data-control-size": size, "data-shape": "rounded", "data-pressed": active || undefined, "aria-invalid": invalid || undefined, disabled: disabled, children: _jsx("span", { className: "yg-button-inner", children: _jsx("span", { className: "yg-button-label", children: _jsx("span", { className: "yg-button-content", children: children }) }) }) }));
}
export function ToggleGroup({ label, items, value, onValueChange, multiple = false, size = "regular", className, }) {
    return (_jsx(SDKToggleGroup, { className: cx("yg-toggle-group", className), "data-control-size": size, "aria-label": label, render: (props) => _jsx("div", { ...props, role: multiple ? "toolbar" : "radiogroup" }), multiple: multiple, deselectable: true, value: multiple ? value : value.slice(0, 1), onValueChange: (next) => {
            if (next.some((id) => !value.includes(id) && !items.some((item) => item.id === id && !item.disabled))) {
                return;
            }
            const selected = new Set(next);
            onValueChange(multiple
                ? [
                    ...value.filter((id) => selected.has(id)),
                    ...next.filter((id) => !value.includes(id)),
                ]
                : next);
        }, onKeyDownCapture: (event) => {
            if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
                return;
            if (!(event.target instanceof HTMLElement))
                return;
            const current = event.target.closest("button[data-yg-toggle-id]");
            const enabled = items.filter((item) => !item.disabled);
            const index = enabled.findIndex((item) => item.id === current?.dataset.ygToggleId);
            if (index < 0)
                return;
            const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
            const next = nextHorizontalIndex(event.key, index, enabled.length, rtl);
            const target = next === undefined ? undefined : enabled[next];
            if (!target)
                return;
            event.preventDefault();
            [...event.currentTarget.querySelectorAll("button[data-yg-toggle-id]")]
                .find((button) => button.dataset.ygToggleId === target.id)
                ?.focus();
        }, children: items.map((item) => (_jsx(SDKToggle, { value: item.id, disabled: item.disabled, className: "yg-toggle-item", "data-yg-toggle-id": item.id, render: (props, state) => multiple ? (_jsx("button", { ...props, disabled: item.disabled, "aria-pressed": state.pressed, "data-state": state.pressed ? "on" : "off" })) : (createElement("button", {
                type: "button",
                ...props,
                disabled: item.disabled,
                role: "radio",
                "aria-checked": state.pressed,
                "aria-pressed": undefined,
                "data-state": state.pressed ? "on" : "off",
            })), children: item.label }, item.id))) }));
}
