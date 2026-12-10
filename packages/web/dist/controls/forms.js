"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { CheckboxIndicator, Checkbox as SDKCheckbox } from "@ui-sdk/react/checkbox";
import { ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxItemIndicator, ComboboxList, createComboboxController, Combobox as SDKCombobox, } from "@ui-sdk/react/combobox";
import { Field as SDKField, FieldDescription as SDKFieldDescription, FieldError as SDKFieldError, FieldLabel as SDKFieldLabel, FieldLegend as SDKFieldLegend, FieldSet as SDKFieldSet, } from "@ui-sdk/react/field";
import { FileInputDropzone, FileInputItem, FileInputItemRemove, FileInputList, FileInputTrigger, formatFileSize, FileInput as SDKFileInput, } from "@ui-sdk/react/file-input";
import { Input as SDKInput, InputGroup as SDKInputGroup } from "@ui-sdk/react/input";
import { RadioIndicator, RadioGroup as SDKRadio, Radio as SDKRadioItem } from "@ui-sdk/react/radio";
import { Select as SDKSelect, SelectContent, SelectItem, SelectItemIndicator, SelectTrigger, SelectValue, } from "@ui-sdk/react/select";
import { Switch as SDKSwitch, SwitchThumb } from "@ui-sdk/react/switch";
import { createInputController, Textarea as SDKTextarea } from "@ui-sdk/react/textarea";
import { TokenInput as SDKTokenInput, TokenInputEditor, TokenInputToken, TokenInputTokenRemove, } from "@ui-sdk/react/token-input";
import { useEffect, useId, useLayoutEffect, useRef, useState, } from "react";
import { cssVars, cx, Icon } from "../foundation/foundation.js";
import { words } from "../foundation/words.js";
import { IconButton } from "./actions.js";
export function Label({ htmlFor, children, className, ...props }) {
    return (_jsx("label", { ...props, htmlFor: htmlFor, className: cx("yg-label", className), children: children }));
}
export function HelpText(props) {
    return _jsx("p", { ...props, className: cx("yg-help", props.className) });
}
export function FieldError(props) {
    return _jsx("p", { ...props, className: cx("yg-error", props.className) });
}
function describedBy(...values) {
    const ids = values.flatMap((value) => typeof value === "string" ? value.trim().split(/\s+/).filter(Boolean) : []);
    return [...new Set(ids)].join(" ") || undefined;
}
export function Field({ id, label, help, error, layout = "vertical", hiddenLabel = false, labelEnd, className, children, }) {
    const fallback = useId();
    const input = id ?? fallback;
    const description = [help && `${input}-help`, error && `${input}-error`].filter(Boolean).join(" ") || undefined;
    const labelEl = (_jsx(SDKFieldLabel, { htmlFor: input, className: cx("yg-label", hiddenLabel && "yg-sr-only"), children: label }));
    const labelNode = labelEnd ? (_jsxs("div", { className: "yg-ghost-head", children: [labelEl, labelEnd] })) : (labelEl);
    const controlNode = children({
        id: input,
        "aria-describedby": description,
        "aria-invalid": error ? true : undefined,
    });
    const feedbackNode = (_jsxs(_Fragment, { children: [help && (_jsx(SDKFieldDescription, { id: `${input}-help`, className: "yg-help", children: help })), error && (_jsx(SDKFieldError, { id: `${input}-error`, match: true, className: "yg-error", children: error }))] }));
    if (layout === "responsive") {
        return (_jsx("div", { className: cx("yg-field-responsive", className), children: _jsxs(SDKField, { invalid: Boolean(error), className: "yg-field", "data-layout": "responsive", children: [_jsx("div", { className: "yg-field-label-col", children: labelNode }), _jsxs("div", { className: "yg-field-control-col", children: [controlNode, feedbackNode] })] }) }));
    }
    if (layout === "horizontal") {
        return (_jsxs(SDKField, { invalid: Boolean(error), className: cx("yg-field", className), "data-layout": "horizontal", children: [_jsx("div", { className: "yg-field-label-col", children: labelNode }), _jsxs("div", { className: "yg-field-control-col", children: [controlNode, feedbackNode] })] }));
    }
    return (_jsxs(SDKField, { invalid: Boolean(error), className: cx("yg-field", className), "data-layout": "vertical", children: [labelNode, controlNode, feedbackNode] }));
}
export function FieldGroup({ legend, description, className, children, ...props }) {
    return (_jsxs(SDKFieldSet, { ...props, className: cx("yg-fieldset yg-field-group", className), children: [legend && _jsx(SDKFieldLegend, { className: "yg-field-group-legend", children: legend }), description && _jsx("p", { className: "yg-help yg-field-group-description", children: description }), _jsx("div", { className: "yg-field-group-fields", children: children })] }));
}
export function FormRow({ align = "end", className, children, ...props }) {
    return (_jsx("div", { ...props, className: cx("yg-form-row", className), "data-align": align, children: children }));
}
function cancelImperativeOverflow(next, details, maxLength) {
    if (details.reason === "imperative" &&
        maxLength !== undefined &&
        maxLength >= 0 &&
        next.length > maxLength) {
        details.cancel();
    }
}
export function SpringTextInput({ value, defaultValue, onSelect, ...props }) {
    return (_jsx(SDKInput, { ...props, value: value == null ? undefined : String(value), defaultValue: defaultValue == null ? undefined : String(defaultValue), render: onSelect ? _jsx("input", { onSelect: onSelect }) : undefined, onValueChange: (next, details) => cancelImperativeOverflow(next, details, props.maxLength) }));
}
export function TextField({ id, label, help, error, layout, hiddenLabel, className, value, defaultValue, motion, busy, size = "regular", ...props }) {
    const useSpring = motion === "spring" &&
        (props.type ?? "text") === "text" &&
        !Array.isArray(value) &&
        !Array.isArray(defaultValue);
    return (_jsx(Field, { id, label, help, error, layout, hiddenLabel, children: (binding) => {
            const ariaBusy = busy || props["aria-busy"];
            const ariaDescribedBy = describedBy(props["aria-describedby"], binding["aria-describedby"]);
            const ariaInvalid = binding["aria-invalid"] ?? props["aria-invalid"];
            return (_jsxs(SDKInputGroup, { className: cx("yg-input", `yg-input-size-${size}`, className), "data-busy": busy || undefined, children: [useSpring ? (_jsx(SpringTextInput, { ...props, ...binding, "aria-busy": ariaBusy, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, value: value, defaultValue: defaultValue })) : (_jsx(SDKInput, { ...props, ...binding, "aria-busy": ariaBusy, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, value: value == null ? undefined : String(value), defaultValue: defaultValue == null ? undefined : String(defaultValue), onValueChange: (next, details) => cancelImperativeOverflow(next, details, props.maxLength) })), busy && _jsx("span", { className: "yg-spinner", "aria-hidden": "true" })] }));
        } }));
}
export function SearchField({ id, label, help, error, layout, hiddenLabel, value, onValueChange, placeholder, disabled, busy, name, onKeyDown, size = "regular", }) {
    const ref = useRef(null);
    return (_jsx(Field, { id, label, help, error, layout, hiddenLabel, children: (binding) => (_jsxs(SDKInputGroup, { className: cx("yg-input", `yg-input-size-${size}`), "data-busy": busy || undefined, children: [_jsx(Icon, { name: "search", size: size === "compact" ? 14 : 16 }), _jsx(SDKInput, { ...binding, name: name, ref: ref, type: "search", value: value, disabled: disabled, "aria-busy": busy || undefined, placeholder: placeholder, onChange: (e) => onValueChange(e.target.value), onKeyDown: onKeyDown }), busy ? (_jsx("span", { className: "yg-spinner", "aria-hidden": "true" })) : value && !disabled ? (_jsx(IconButton, { label: `Clear ${label.toLowerCase()}`, icon: "close", size: size === "compact" ? "compact" : "regular", onClick: () => {
                        onValueChange("");
                        ref.current?.focus();
                    } })) : undefined] })) }));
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
function SuggestionLetters({ text, interval, cap, }) {
    return Array.from(text.matchAll(/\s+|\S+/gu), (match) => {
        const offset = match.index;
        return /^\s/u.test(match[0]) ? (_jsx("span", { children: match[0] }, offset)) : (_jsx("span", { className: "yg-ghost-word", children: toGhostLetters(match[0], offset, interval, cap).map((item) => (_jsx("span", { style: cssVars({ "--yg-ghost-delay": `${item.delay}ms` }), children: item.letter }, item.key))) }, offset));
    });
}
function isCaretAtEnd(input) {
    return input.selectionStart === input.value.length && input.selectionEnd === input.value.length;
}
function isCaretIdleOrAtEnd(input) {
    return input.ownerDocument.activeElement !== input || isCaretAtEnd(input);
}
function exceedsMaxLength(length, maxLength) {
    return maxLength != null && maxLength >= 0 && length > maxLength;
}
function textareaCountTone(charCount, maxLen) {
    if (maxLen == null || maxLen <= 0)
        return undefined;
    if (charCount >= maxLen)
        return "danger";
    if (charCount >= Math.floor(maxLen * 0.85))
        return "warning";
    return undefined;
}
function resolveTextareaLabelEnd({ suggestion, available, showCount, charCount, maxLen, }) {
    if (suggestion !== undefined && available) {
        return (_jsx("span", { className: "yg-ghost-key", "aria-hidden": "true", children: "Tab \u21B9" }));
    }
    if (showCount && maxLen != null && maxLen > 0) {
        return (_jsxs("span", { className: "yg-meta yg-textarea-count", "data-tone": textareaCountTone(charCount, maxLen), "aria-live": "polite", children: [charCount, "/", maxLen] }));
    }
    return undefined;
}
function GhostMirror({ rolling, accepted, current, available, suffix, }) {
    return (_jsxs("div", { className: "yg-ghost-mirror", "aria-hidden": "true", "data-accepted": rolling || undefined, children: [_jsx("span", { children: rolling ? accepted?.prefix : current }), available && (_jsx("span", { className: "yg-ghost-suffix", children: _jsx(SuggestionLetters, { text: suffix, interval: 8, cap: 200 }) })), rolling && accepted && (_jsx("span", { className: "yg-ghost-accepted", children: _jsx(SuggestionLetters, { text: accepted.suffix, interval: 16, cap: 400 }) }))] }));
}
function canAcceptSuggestionKey(event, input, current, suggestion, disabled, readOnly, maxLength) {
    const keySuffix = input.value && suggestion.startsWith(input.value) ? suggestion.slice(input.value.length) : "";
    const hasModifier = event.shiftKey || event.altKey || event.ctrlKey || event.metaKey;
    const isAcceptKey = event.key === "Tab" || event.key === "ArrowRight";
    if (!keySuffix ||
        disabled ||
        readOnly ||
        exceedsMaxLength(suggestion.length, maxLength) ||
        event.defaultPrevented ||
        event.nativeEvent.isComposing ||
        hasModifier ||
        !isAcceptKey ||
        !isCaretAtEnd(input) ||
        input.value !== current) {
        return null;
    }
    return keySuffix;
}
function useTextareaGhostEffects({ textarea, suggestion, formAttr, isControlledRef, setLocalValue, setAtEnd, setAccepted, }) {
    useLayoutEffect(() => {
        const input = textarea.current;
        if (suggestion === undefined || !input)
            return;
        if (!isControlledRef.current)
            setLocalValue(input.value);
        setAtEnd(isCaretIdleOrAtEnd(input));
        setAccepted(null);
    }, [isControlledRef, setAccepted, setAtEnd, setLocalValue, suggestion, textarea]);
    useEffect(() => {
        const input = textarea.current;
        const form = formAttr
            ? (input?.ownerDocument.forms.namedItem(formAttr) ?? input?.form)
            : input?.form;
        if (suggestion === undefined || !input || !form)
            return;
        let timer;
        const reset = (event) => {
            if (timer)
                clearTimeout(timer);
            timer = setTimeout(() => {
                if (event.defaultPrevented || textarea.current !== input)
                    return;
                if (!isControlledRef.current)
                    setLocalValue(input.value);
                setAtEnd(isCaretIdleOrAtEnd(input));
                setAccepted(null);
            }, 0);
        };
        form.addEventListener("reset", reset);
        return () => {
            form.removeEventListener("reset", reset);
            if (timer)
                clearTimeout(timer);
        };
    }, [formAttr, isControlledRef, setAccepted, setAtEnd, setLocalValue, suggestion, textarea]);
}
export function Textarea({ id, label, help, error, layout, hiddenLabel, className, value, defaultValue, onSubmit, onSelect, suggestion, showCount = false, busy = false, rows = 3, ...props }) {
    const [localValue, setLocalValue] = useState(() => String(defaultValue ?? ""));
    const [completionController] = useState(createInputController);
    const [atEnd, setAtEnd] = useState(true);
    const [accepted, setAccepted] = useState(null);
    const accepting = useRef(false);
    const textarea = useRef(null);
    const isControlledRef = useRef(value != null);
    isControlledRef.current = value != null;
    const hasSuggestion = suggestion !== undefined;
    const current = value == null ? localValue : String(value);
    const suffix = current && suggestion?.startsWith(current) ? suggestion.slice(current.length) : "";
    const available = Boolean(suffix) &&
        atEnd &&
        !props.disabled &&
        !props.readOnly &&
        !exceedsMaxLength(suggestion?.length ?? 0, props.maxLength);
    const rolling = accepted !== null && accepted.prefix + accepted.suffix === current;
    useEffect(() => {
        if (!accepted)
            return;
        const timer = setTimeout(() => setAccepted(null), Math.min(400, Array.from(accepted.suffix).length * 16) + 420);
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
    function handleSuggestionKeyDown(event) {
        props.onKeyDown?.(event);
        if (!suggestion)
            return;
        const input = event.currentTarget;
        const keySuffix = canAcceptSuggestionKey(event, input, current, suggestion, props.disabled, props.readOnly, props.maxLength);
        if (!keySuffix)
            return;
        accepting.current = true;
        try {
            const prefix = input.value;
            if (completionController.setValue(suggestion)) {
                event.preventDefault();
                setAccepted({ prefix, suffix: keySuffix });
                if (value == null)
                    setLocalValue(input.value);
            }
        }
        finally {
            accepting.current = false;
        }
    }
    function handleChange(event) {
        if (hasSuggestion) {
            if (!accepting.current)
                setAccepted(null);
            setAtEnd(isCaretAtEnd(event.currentTarget));
        }
        if (value == null)
            setLocalValue(event.currentTarget.value);
        props.onChange?.(event);
    }
    const handleKeyUp = hasSuggestion
        ? (event) => {
            setAtEnd(isCaretAtEnd(event.currentTarget));
            props.onKeyUp?.(event);
        }
        : props.onKeyUp;
    const handleMouseUp = hasSuggestion
        ? (event) => {
            setAtEnd(isCaretAtEnd(event.currentTarget));
            props.onMouseUp?.(event);
        }
        : props.onMouseUp;
    const handleSelect = hasSuggestion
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
    return (_jsx(Field, { id, label, help, error, layout, hiddenLabel, labelEnd: labelEndNode, children: (binding) => (_jsxs(_Fragment, { children: [_jsxs(SDKInputGroup, { className: groupClassName, "data-busy": busy || undefined, children: [hasSuggestion && (_jsx(GhostMirror, { rolling: rolling, accepted: accepted, current: current, available: available, suffix: suffix })), _jsx(SDKTextarea, { ...props, ...binding, rows: rows, "aria-busy": ariaBusy, controller: hasSuggestion ? completionController : undefined, "aria-describedby": describedBy(props["aria-describedby"], binding["aria-describedby"], available && `${binding.id}-suggestion`), "aria-invalid": binding["aria-invalid"] ?? props["aria-invalid"], "data-accepted": rolling || undefined, value: textareaValue, defaultValue: textareaDefaultValue, onChange: handleChange, onKeyUp: handleKeyUp, onMouseUp: handleMouseUp, onKeyDown: textareaKeyDown, onValueChange: (next, details) => cancelImperativeOverflow(next, details, props.maxLength), render: _jsx("textarea", { ref: textarea, onSubmit: onSubmit, onSelect: handleSelect }) })] }), hasSuggestion && (_jsx("span", { className: "yg-ghost-hint", id: `${binding.id}-suggestion`, "aria-hidden": !available, "data-visible": available, children: "Press Tab or right arrow to accept" }))] })) }));
}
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
function pickSelectTriggerProps(source) {
    const result = {};
    const entries = [];
    for (const [key, val] of Object.entries(source)) {
        if (val === undefined)
            continue;
        if (key.startsWith("data-") ||
            key.startsWith("aria-") ||
            SELECT_TRIGGER_FORWARDED_KEYS.has(key)) {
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
        persist() { },
        timeStamp: nativeEvent.timeStamp,
        type: "change",
    };
}
function resolveSelectValues({ options, placeholder, value, defaultValue, }) {
    const hasEmptyOption = options.some((option) => option.id === "");
    const normalize = (raw) => (raw === "" && !hasEmptyOption ? null : String(raw));
    if (value !== undefined) {
        return { resolvedValue: normalize(value), resolvedDefault: undefined };
    }
    const resolvedDefault = defaultValue !== undefined
        ? normalize(defaultValue)
        : placeholder
            ? null
            : (options.find((option) => !option.disabled)?.id ?? null);
    return { resolvedValue: undefined, resolvedDefault };
}
export function Select({ id, label, help, error, layout, hiddenLabel, options, placeholder, size, controlSize, value, defaultValue, onValueChange, onChange, name, disabled, required, className, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, autoComplete: _autoComplete, form: _form, multiple: _multiple, ...restProps }) {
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
    return (_jsx(Field, { id, label, help, error, layout, hiddenLabel, children: (binding) => (_jsxs(SDKSelect, { items: sdkItems, value: resolvedValue, defaultValue: resolvedDefault, name: name, disabled: disabled, required: required, onValueChange: (next) => {
                const normalized = next ?? "";
                onValueChange?.(normalized);
                if (onChange)
                    onChange(createSelectChangeEvent(normalized, name ?? ""));
            }, children: [_jsxs(SelectTrigger, { ...triggerRest, id: binding.id, "aria-describedby": describedBy(ariaDescribedBy, binding["aria-describedby"]), "aria-invalid": binding["aria-invalid"] ?? ariaInvalid, className: cx("yg-select", "yg-select-trigger", `yg-input-size-${resolvedSize}`, className), children: [_jsx(SelectValue, { placeholder: placeholder, className: "yg-select-value" }), _jsx(Icon, { name: "down", size: 14 })] }), _jsx(SelectContent, { className: "yg-popup-menu yg-select-popup", sideOffset: 6, align: "start", collisionPadding: 8, children: options.map((option) => (_jsxs(SelectItem, { value: option.id, label: option.label, disabled: option.disabled, className: "yg-select-option", children: [_jsx("span", { className: "yg-select-option-label", children: option.label }), _jsx(SelectItemIndicator, { className: "yg-select-option-check", children: _jsx(Icon, { name: "check", size: 14 }) })] }, option.id))) })] })) }));
}
export function Switch({ label, help, id, className, disabled, invalid, presentation = "row", onCheckedChange, ...props }) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const labelId = `${inputId}-label`;
    const helpId = help ? `${inputId}-help` : undefined;
    return (_jsxs("div", { className: cx("yg-choice yg-switch", className), "data-presentation": presentation, "data-disabled": disabled || undefined, "data-invalid": invalid || undefined, children: [_jsx(SDKSwitch, { ...props, id: inputId, disabled: disabled, "aria-invalid": invalid || undefined, "aria-labelledby": labelId, "aria-describedby": helpId, onCheckedChange: onCheckedChange, children: _jsx(SwitchThumb, {}) }), _jsx("label", { htmlFor: inputId, children: _jsxs("span", { children: [_jsx("span", { id: labelId, children: label }), help && (_jsx("span", { id: helpId, className: "yg-help", children: help }))] }) })] }));
}
export function Checkbox({ label, id, className, disabled, invalid, ...props }) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    return (_jsxs("div", { className: cx("yg-choice yg-checkbox", className), "data-disabled": disabled || undefined, "data-invalid": invalid || undefined, children: [_jsx(SDKCheckbox, { ...props, id: inputId, disabled: disabled, "aria-invalid": invalid || undefined, children: _jsx(CheckboxIndicator, { keepMounted: true, children: _jsxs("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", children: [_jsx("path", { className: "yg-checkbox-check", d: "M6.24 12.96 10.32 16.8 18.24 7.68" }), _jsx("path", { className: "yg-checkbox-mixed", d: "M7 12h10" })] }) }) }), _jsx("label", { htmlFor: inputId, children: _jsx("span", { children: label }) })] }));
}
export function RadioGroup({ label, options, value, onValueChange, disabled, invalid, name, presentation = "standard", columns, }) {
    const groupId = useId();
    return (_jsxs("fieldset", { className: "yg-fieldset", "data-invalid": invalid || undefined, children: [_jsx("legend", { className: "yg-label", children: label }), _jsx(SDKRadio, { className: presentation === "swatches"
                    ? "yg-swatch-list"
                    : presentation === "cards"
                        ? "yg-radio yg-radio-cards"
                        : "yg-radio", "data-aligned": columns !== undefined || undefined, style: columns === undefined
                    ? undefined
                    : { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }, "aria-label": label, "aria-invalid": invalid || undefined, value: value, name: name, disabled: disabled, onValueChange: (next) => {
                    if (next !== null)
                        onValueChange(next);
                }, children: options.map((option) => presentation === "swatches" && "color" in option ? (_jsxs("div", { className: "yg-swatch-choice", "data-step": option.label, style: option.column !== undefined
                        ? cssVars({ "--yg-swatch-column": option.column })
                        : undefined, children: [_jsx(SDKRadioItem, { value: option.id, disabled: option.disabled, "aria-label": option.accessibleLabel, style: cssVars({ "--yg-swatch-color": option.color }) }), columns === undefined && (_jsx("span", { className: "yg-meta", "aria-hidden": "true", children: option.label }))] }, option.id)) : (_jsx("div", { children: _jsxs("label", { htmlFor: `${groupId}-${option.id}`, "data-disabled": disabled || option.disabled ? "" : undefined, children: [_jsx("div", { children: _jsx(SDKRadioItem, { id: `${groupId}-${option.id}`, value: option.id, disabled: option.disabled, children: _jsx(RadioIndicator, {}) }) }), _jsxs("span", { className: "yg-radio-copy", children: [_jsx("span", { children: option.label }), option.description && _jsx("span", { className: "yg-help", children: option.description })] })] }) }, option.id))) })] }));
}
export function Combobox({ id, label, options, value, onValueChange, disabled, name, help, error, layout, hiddenLabel, placeholder, size = "regular", className, }) {
    const [controller] = useState(() => createComboboxController());
    return (_jsx(Field, { id, label, help, error, layout, hiddenLabel, children: (binding) => (_jsxs(SDKCombobox, { controller: controller, value: value || null, name: name, disabled: disabled, itemToLabel: (id) => options.find((option) => option.id === id)?.label ?? "", onValueChange: (next, details) => {
                if (next === null) {
                    details.cancel();
                    return;
                }
                onValueChange(next);
            }, children: [_jsxs("span", { className: "yg-combobox-wrap", children: [_jsx(ComboboxInput, { ...binding, className: cx("yg-standalone yg-combobox-input", `yg-input-size-${size}`, className), placeholder: placeholder, autoComplete: "off", onFocus: (event) => event.currentTarget.select(), onClick: (event) => {
                                if (event.currentTarget.getAttribute("aria-expanded") === "true")
                                    return;
                                controller.open();
                                controller.setQuery("");
                            } }), _jsx("span", { className: "yg-combobox-chevron", "aria-hidden": "true", children: _jsx(Icon, { name: "down", size: 14 }) })] }), _jsxs(ComboboxContent, { className: "yg-popup-menu yg-combobox-popup", sideOffset: 6, align: "start", collisionPadding: 8, children: [_jsx(ComboboxList, { "aria-label": label, children: options.map((option) => (_jsxs(ComboboxItem, { value: option.id, label: option.label, disabled: option.disabled, className: "yg-select-option", children: [_jsx("span", { className: "yg-select-option-label", children: option.label }), _jsx(ComboboxItemIndicator, { className: "yg-select-option-check", children: _jsx(Icon, { name: "check", size: 14 }) })] }, option.id))) }), _jsx(ComboboxEmpty, { className: "yg-help", children: words["state.no-matches"] })] })] })) }));
}
export function FileDrop({ label, onFiles, accept, multiple = false, disabled = false, progress, className, }) {
    const id = useId();
    const [selectedCount, setSelectedCount] = useState(0);
    const [message, setMessage] = useState("");
    const percent = selectedCount > 0 && progress !== undefined && Number.isFinite(progress)
        ? Math.round(Math.min(1, Math.max(0, progress)) * 100)
        : null;
    const processing = percent !== null && percent < 100;
    const complete = selectedCount > 0 && !processing;
    const formats = accept
        ?.split(",")
        .map((rule) => rule.trim())
        .filter(Boolean)
        .map((rule) => rule.endsWith("/*")
        ? `${rule.split("/")[0]} files`
        : (rule.split("/").at(-1) ?? rule).replace(/^\./, "").toUpperCase())
        .join(", ");
    return (_jsxs("div", { className: cx("yg-file-drop-wrap", className), children: [_jsx("span", { className: "yg-label", id: `${id}-label`, children: label }), _jsxs(SDKFileInput, { accept: accept, multiple: multiple, disabled: disabled, onValueChange: (files) => {
                    setSelectedCount(files.length);
                    setMessage(files.length
                        ? `${files.length} ${files.length === 1 ? "file" : "files"} selected.`
                        : "");
                    onFiles(files);
                }, onReject: (rejections) => {
                    if (!rejections.length)
                        return;
                    setMessage(`${rejections.length} ${rejections.length === 1 ? "file was" : "files were"} not added${accept ? ` (accepted: ${accept})` : ""}.`);
                }, children: [_jsxs(FileInputDropzone, { className: "yg-file-drop", "data-processing": processing || undefined, "data-accepted": complete || undefined, "aria-labelledby": `${id}-label`, children: [_jsxs("span", { className: "yg-file-drop-core", children: [_jsx(Icon, { name: "upload", size: 20, className: "yg-file-drop-mark" }), _jsx(Icon, { name: "check", size: 20, className: "yg-file-drop-check" }), percent !== null && (_jsxs("span", { className: "yg-file-drop-progress", "data-complete": !processing || undefined, role: "progressbar", "aria-label": "Preparing selected files", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": percent, "aria-hidden": !processing || undefined, children: [_jsx("svg", { viewBox: "0 0 72 72", "aria-hidden": "true", children: _jsx("circle", { cx: "36", cy: "36", r: "33", pathLength: "100", style: cssVars({ "--yg-file-progress-offset": 100 - percent }) }) }), _jsxs("span", { children: [percent, "%"] })] }))] }), _jsxs("div", { className: "yg-file-drop-copy", children: [_jsx("strong", { children: processing ? "Preparing files" : complete ? "Files selected" : "Drop files here" }), _jsx("span", { id: `${id}-formats`, children: formats || "Choose a file from your device" })] }), _jsx(FileInputTrigger, { className: "yg-button yg-file-drop-trigger", "data-emphasis": "soft", "data-control-size": "compact", children: "Browse" })] }), _jsx(FileInputList, { className: "yg-file-drop-list", "aria-label": "Selected files", children: _jsx(FileInputItem, { className: "yg-file-drop-item", children: ({ file }) => (_jsxs(_Fragment, { children: [_jsx(Icon, { name: "file", size: 14 }), _jsx("span", { className: "yg-file-drop-item-name", children: file.name }), _jsx("span", { className: "yg-meta", children: formatFileSize(file.size) }), _jsx(FileInputItemRemove, { className: "yg-button yg-icon-button", "data-emphasis": "quiet", "data-control-size": "compact", "aria-label": `Remove ${file.name}`, children: _jsx(Icon, { name: "close", size: 14 }) })] })) }) })] }), message && (_jsx("span", { className: "yg-file-drop-status", role: "status", children: message }))] }));
}
function collectUniqueTokens(pieces, existing) {
    const seen = new Set(existing);
    const added = [];
    for (const part of pieces) {
        const cleaned = part.trim();
        if (cleaned.length > 0 && !seen.has(cleaned)) {
            seen.add(cleaned);
            added.push(cleaned);
        }
    }
    return added;
}
function parseTokenSegments(segments, values) {
    const nextTokens = [];
    const textParts = [];
    for (const seg of segments) {
        if (typeof seg === "string")
            textParts.push(seg);
        else
            nextTokens.push(seg.value);
    }
    const joined = textParts.join("");
    if (joined.includes(",")) {
        const pieces = joined.split(",");
        const trailing = pieces.pop() ?? "";
        const added = collectUniqueTokens(pieces, nextTokens);
        return { nextDraft: trailing, nextValues: [...nextTokens, ...added] };
    }
    const changed = nextTokens.length !== values.length || nextTokens.some((v, idx) => v !== values[idx]);
    return { nextDraft: joined, nextValues: changed ? nextTokens : undefined };
}
export function TokenInput({ id, label, help, error, layout, hiddenLabel, values, onValuesChange, placeholder = "Add item and press Enter", disabled, className, }) {
    const [draft, setDraft] = useState("");
    function commitTokens(raw) {
        const additions = collectUniqueTokens(raw.split(","), values);
        if (additions.length) {
            onValuesChange([...values, ...additions]);
        }
        setDraft("");
    }
    const tokens = values.map((v) => ({
        id: v,
        type: "tag",
        value: v,
        label: v,
    }));
    const sdkValue = draft ? [...tokens, draft] : tokens;
    return (_jsx(Field, { id, label, help, error, layout, hiddenLabel, children: (binding) => (_jsx("div", { className: cx("yg-token-input", className), "data-disabled": disabled || undefined, "data-invalid": Boolean(error) || undefined, children: _jsx(SDKTokenInput, { disabled: disabled, value: sdkValue, onValueChange: (segments) => {
                    const { nextDraft, nextValues } = parseTokenSegments(segments, values);
                    setDraft(nextDraft);
                    if (nextValues)
                        onValuesChange(nextValues);
                }, onSubmit: () => {
                    if (draft.trim())
                        commitTokens(draft);
                }, renderToken: (token) => (_jsxs(TokenInputToken, { className: "yg-token-chip", children: [_jsx("span", { children: token.label }), !disabled && (_jsx(TokenInputTokenRemove, { className: "yg-token-chip-remove", "aria-label": `Remove ${token.label}`, children: _jsx(Icon, { name: "close", size: 14 }) }))] })), children: _jsx(TokenInputEditor, { id: binding.id, "aria-describedby": binding["aria-describedby"], "aria-invalid": binding["aria-invalid"], className: "yg-token-editor", placeholder: values.length === 0 ? placeholder : "", onBlur: () => {
                        if (draft.trim())
                            commitTokens(draft);
                    } }) }) })) }));
}
