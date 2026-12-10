"use client";
import {
  Field,
  SpringTextInput
} from "./chunk-GYKXVG2A.js";
import {
  Icon,
  cssVars,
  cx
} from "./chunk-A6E3XWHR.js";
import {
  advanceSprings,
  snap,
  springPreset
} from "./chunk-RQDDDIKW.js";

// packages/web/src/controls/slider.tsx
import {
  Slider as SDKSlider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue
} from "@ui-sdk/react/slider";
import { useLayoutEffect, useRef, useState } from "react";

// packages/web/src/controls/slider-cue-motion.ts
function animateSliderCues(container) {
  const cues = Array.from(container.querySelectorAll("[data-tip]"));
  const springs = cues.map(() => springPreset(0, "gentle"));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let previous = 0;
  let initialized = false;
  let pixelsPerPercent = 0;
  let direction = 1;
  function paint() {
    cues.forEach((cue, index) => {
      const axis = springs[index];
      if (!axis) return;
      const offset = (axis.position - axis.target) * pixelsPerPercent * direction;
      cue.style.setProperty("--yg-tip-current", `${axis.position}%`);
      cue.style.setProperty("--yg-tip-lean", `${Math.max(-28, Math.min(28, offset * 0.9))}deg`);
    });
  }
  function step(time) {
    const moving = advanceSprings(springs, (time - previous) / 1e3);
    previous = time;
    paint();
    frame = moving ? requestAnimationFrame(step) : 0;
  }
  function settle() {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const axis of springs) snap(axis, axis.target);
    paint();
  }
  function preferenceChanged() {
    if (reduced.matches) settle();
  }
  reduced.addEventListener("change", preferenceChanged);
  return {
    measure() {
      pixelsPerPercent = container.clientWidth / 100;
      direction = getComputedStyle(container).direction === "rtl" ? -1 : 1;
    },
    move(start, end) {
      const targets = [start, end, (start + end) / 2];
      if (initialized && springs.every((axis, index) => axis.target === targets[index])) return;
      springs.forEach((axis, index) => {
        const target = targets[index];
        if (target !== void 0) axis.target = target;
      });
      if (!initialized || reduced.matches) settle();
      else if (!frame) {
        previous = performance.now();
        frame = requestAnimationFrame(step);
      }
      initialized = true;
    },
    dispose() {
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", preferenceChanged);
    }
  };
}

// packages/web/src/controls/slider.tsx
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function clampPercent(value, min, span) {
  return span ? Math.min(100, Math.max(0, (value - min) / span * 100)) : 0;
}
function cueCenter(position, width, trackWidth, overhang) {
  const inset = Math.max(0, width / 2 - overhang);
  return Math.max(inset, Math.min(trackWidth - inset, trackWidth * position / 100));
}
function isCueJoined(interval, start, finish, trackWidth, tipWidths) {
  if (!interval) return false;
  const startCenter = cueCenter(start, tipWidths.start, trackWidth, tipWidths.overhang);
  const endCenter = cueCenter(finish, tipWidths.end, trackWidth, tipWidths.overhang);
  return endCenter - startCenter < (tipWidths.start + tipWidths.end) / 2 + 8;
}
function computeMinStepsBetweenThumbs(interval, trackWidth, minThumbGap, span, increment) {
  if (!interval || trackWidth <= 0 || !Number.isFinite(minThumbGap)) return 0;
  return Math.max(
    0,
    Math.min(
      Math.floor(span / increment),
      Math.ceil(minThumbGap / trackWidth * span / increment)
    )
  );
}
function forwardSliderChange(next, thumb, value, upper, onValueChange, onEndChange) {
  if (typeof next === "number") {
    onValueChange(next);
    return;
  }
  const [nextStart, nextEnd] = next;
  if (thumb !== 1 && nextStart !== void 0 && nextStart !== value) onValueChange(nextStart);
  if (thumb !== 0 && nextEnd !== void 0 && nextEnd !== upper) onEndChange?.(nextEnd);
}
function useSliderCues({
  track,
  tips,
  interval,
  start,
  finish
}) {
  const cueMotion = useRef(null);
  const [trackWidth, setTrackWidth] = useState(0);
  const [tipWidths, setTipWidths] = useState({ start: 0, end: 0, overhang: 0 });
  const latestRange = useRef({ start, finish });
  latestRange.current = { start, finish };
  useLayoutEffect(() => {
    const rail = track.current;
    const hints = tips.current;
    if (!rail || !hints) return;
    const motion = animateSliderCues(hints);
    cueMotion.current = motion;
    const labels = Array.from(hints.querySelectorAll("[data-tip]"));
    const measure = () => {
      const overhang = ((hints.parentElement?.clientWidth ?? hints.clientWidth) - hints.clientWidth) / 2;
      if (interval) {
        setTrackWidth(rail.clientWidth);
        const startW = labels[0]?.offsetWidth ?? 0;
        const endW = labels[1]?.offsetWidth ?? 0;
        setTipWidths(
          (current) => current.start === startW && current.end === endW && current.overhang === overhang ? current : { start: startW, end: endW, overhang }
        );
      }
      for (const lbl of labels) {
        lbl.style.setProperty("--yg-tip-edge", `${Math.max(0, lbl.offsetWidth / 2 - overhang)}px`);
      }
      motion.measure();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(hints);
    observer.observe(rail);
    for (const lbl of labels) observer.observe(lbl);
    measure();
    motion.move(latestRange.current.start, latestRange.current.finish);
    return () => {
      observer.disconnect();
      motion.dispose();
      cueMotion.current = null;
    };
  }, [interval, tips, track]);
  useLayoutEffect(() => {
    cueMotion.current?.move(start, finish);
  }, [start, finish]);
  return { trackWidth, tipWidths };
}
function resolveSliderModel({
  value,
  end,
  onEndChange,
  min,
  max,
  step,
  unit,
  presentation,
  formatValue
}) {
  const upper = end ?? value;
  const interval = end !== void 0 && onEndChange !== void 0;
  const card = presentation === "card" || interval;
  const span = Math.max(0, max - min);
  const increment = Number.isFinite(step) && step > 0 ? step : 1;
  const format = formatValue ?? (unit ? (number) => number + unit : void 0);
  const lowerText = format?.(value) ?? String(value);
  const upperText = format?.(upper) ?? String(upper);
  const start = clampPercent(value, min, span);
  const finish = clampPercent(upper, min, span);
  return { upper, interval, card, span, increment, format, lowerText, upperText, start, finish };
}
function SliderTips({
  tipsRef,
  interval,
  lowerText,
  upperText
}) {
  return /* @__PURE__ */ jsxs("div", { ref: tipsRef, className: "yg-value-slider-tips", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("span", { className: "yg-value-slider-tip", "data-tip": "start", children: /* @__PURE__ */ jsx("span", { children: lowerText }) }),
    interval && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("span", { className: "yg-value-slider-tip", "data-tip": "end", children: /* @__PURE__ */ jsx("span", { children: upperText }) }),
      /* @__PURE__ */ jsx("span", { className: "yg-value-slider-tip", "data-tip": "joined", children: /* @__PURE__ */ jsxs("span", { children: [
        lowerText,
        "\u2013",
        upperText
      ] }) })
    ] })
  ] });
}
function Slider({
  label,
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  unit = "",
  disabled,
  invalid,
  presentation = "inline",
  formatValue,
  end,
  onEndChange,
  detail,
  minThumbGap = 0
}) {
  const track = useRef(null);
  const tips = useRef(null);
  const model = resolveSliderModel({
    value,
    end,
    onEndChange,
    min,
    max,
    step,
    unit,
    presentation,
    formatValue
  });
  const { trackWidth, tipWidths } = useSliderCues({
    track,
    tips,
    interval: model.interval,
    start: model.start,
    finish: model.finish
  });
  const joined = isCueJoined(model.interval, model.start, model.finish, trackWidth, tipWidths);
  const minStepsBetweenThumbs = computeMinStepsBetweenThumbs(
    model.interval,
    trackWidth,
    minThumbGap,
    model.span,
    model.increment
  );
  return /* @__PURE__ */ jsxs(
    SDKSlider,
    {
      className: "yg-value-slider",
      "data-presentation": model.card ? "card" : "inline",
      "data-interval": model.interval || void 0,
      "data-joined": joined || void 0,
      "data-invalid": invalid || void 0,
      "aria-label": label,
      "aria-invalid": invalid || void 0,
      value: model.interval ? [value, model.upper] : value,
      min,
      max,
      step: model.increment,
      format: model.format,
      disabled,
      minStepsBetweenThumbs,
      onValueChange: (next, details) => {
        forwardSliderChange(next, details.thumb, value, model.upper, onValueChange, onEndChange);
      },
      style: cssVars({
        "--yg-slider-start": `${model.start}%`,
        "--yg-slider-end": `${model.finish}%`
      }),
      children: [
        /* @__PURE__ */ jsxs("div", { className: "yg-value-slider-heading", children: [
          /* @__PURE__ */ jsx("span", { children: label }),
          (!model.card || detail) && /* @__PURE__ */ jsx(SliderValue, { children: detail ?? model.lowerText })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "yg-value-slider-body", children: [
          /* @__PURE__ */ jsx(SliderControl, { className: "yg-value-slider-control", children: /* @__PURE__ */ jsxs(SliderTrack, { ref: track, className: "yg-value-slider-track", children: [
            /* @__PURE__ */ jsx(SliderIndicator, { className: "yg-value-slider-indicator" }),
            /* @__PURE__ */ jsx(
              SliderThumb,
              {
                className: "yg-value-slider-thumb",
                "data-thumb": "start",
                "aria-label": model.interval ? `Minimum ${label.toLowerCase()}` : label
              }
            ),
            model.interval && /* @__PURE__ */ jsx(
              SliderThumb,
              {
                index: 1,
                className: "yg-value-slider-thumb",
                "data-thumb": "end",
                "aria-label": `Maximum ${label.toLowerCase()}`
              }
            )
          ] }) }),
          /* @__PURE__ */ jsx(
            SliderTips,
            {
              tipsRef: tips,
              interval: model.interval,
              lowerText: model.lowerText,
              upperText: model.upperText
            }
          )
        ] })
      ]
    }
  );
}

// packages/web/src/controls/inputs.tsx
import { Input as SDKInput, InputGroup as SDKInputGroup } from "@ui-sdk/react/input";
import {
  createOTPInputController,
  OTPInputGroup,
  OTPInputSlot,
  OTPInput as SDKOTP
} from "@ui-sdk/react/otp-input";
import { Toggle as SDKToggle, ToggleGroup as SDKToggleGroup } from "@ui-sdk/react/toggle";
import {
  createElement,
  useLayoutEffect as useLayoutEffect2,
  useRef as useRef2,
  useState as useState2
} from "react";
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var OTP_SLOT_KEYS = Array.from({ length: 12 }, (_, n) => `otp-slot-${n}`);
function mergeDescribedBy(a, b) {
  return [a, b].filter(Boolean).join(" ") || void 0;
}
function cancelOverMaxLength(next, details, maxLength) {
  if (details.reason === "imperative" && maxLength !== void 0 && maxLength >= 0 && next.length > maxLength) {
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
      return void 0;
  }
}
function InputGroupControl({
  input,
  binding,
  sharedInput,
  motion
}) {
  if (!sharedInput) {
    return /* @__PURE__ */ jsx2("input", { ...input, ...binding });
  }
  const ariaInvalid = binding["aria-invalid"] ?? input["aria-invalid"];
  const ariaDescribedBy = mergeDescribedBy(input["aria-describedby"], binding["aria-describedby"]);
  if (motion === "spring" && (input.type ?? "text") === "text") {
    return /* @__PURE__ */ jsx2(
      SpringTextInput,
      {
        ...input,
        ...binding,
        "aria-invalid": ariaInvalid,
        "aria-describedby": ariaDescribedBy
      }
    );
  }
  const { onSelect, ...sharedProps } = input;
  return /* @__PURE__ */ jsx2(
    SDKInput,
    {
      ...sharedProps,
      ...binding,
      "aria-invalid": ariaInvalid,
      "aria-describedby": ariaDescribedBy,
      render: onSelect ? /* @__PURE__ */ jsx2("input", { onSelect }) : void 0,
      value: input.value == null ? void 0 : String(input.value),
      defaultValue: input.defaultValue == null ? void 0 : String(input.defaultValue),
      onValueChange: (next, details) => cancelOverMaxLength(next, details, input.maxLength)
    }
  );
}
function InputGroup({
  label,
  leading,
  trailing,
  help,
  error,
  id,
  size = "featured",
  motion,
  containerClassName,
  ...input
}) {
  const sharedInput = ["text", "search", "email", "url", "tel", "password"].includes(input.type ?? "text") && !Array.isArray(input.value) && !Array.isArray(input.defaultValue);
  return /* @__PURE__ */ jsx2(Field, { ...{ id, label, help, error }, children: (binding) => /* @__PURE__ */ jsxs2(
    SDKInputGroup,
    {
      className: cx("yg-input yg-input-group", `yg-input-size-${size}`, containerClassName),
      children: [
        leading,
        /* @__PURE__ */ jsx2(
          InputGroupControl,
          {
            input,
            binding,
            sharedInput,
            motion
          }
        ),
        trailing
      ]
    }
  ) });
}
function OtpDigit({ value }) {
  return /* @__PURE__ */ jsx2("span", { className: "yg-otp-digit", children: value });
}
function insertOTPDigits(field, digits, count) {
  const start = field.selectionStart ?? field.value.length;
  const end = field.selectionEnd ?? start;
  return (field.value.slice(0, start) + digits + field.value.slice(end)).slice(0, count);
}
function InputOTP({
  label,
  length = 6,
  value,
  onValueChange,
  name,
  disabled,
  verified = false,
  help,
  error
}) {
  const count = Math.max(1, Math.min(12, Math.trunc(length) || 6));
  const [controller] = useState2(createOTPInputController);
  const root = useRef2(null);
  useLayoutEffect2(() => {
    const host = root.current;
    const field = host?.querySelector("input");
    if (!host || !field) return;
    field.removeAttribute("maxlength");
    field.removeAttribute("minlength");
    field.pattern = "[0-9]*";
    const cleanReplacement = (event) => {
      const text = event.data;
      if (event.defaultPrevented || !event.cancelable || event.isComposing || !event.inputType.startsWith("insert") || !text || event.target !== field) {
        return;
      }
      const digits = text.replace(/\D/g, "");
      if (!digits || digits === text) return;
      event.preventDefault();
      event.stopPropagation();
      controller.setValue(insertOTPDigits(field, digits, count), { reason: "input-change", event });
    };
    host.addEventListener("beforeinput", cleanReplacement, true);
    return () => host.removeEventListener("beforeinput", cleanReplacement, true);
  }, [controller, count]);
  const confirmed = verified && value.length >= count;
  return /* @__PURE__ */ jsx2(Field, { ...{ label, help, error }, children: (binding) => /* @__PURE__ */ jsxs2(
    SDKOTP,
    {
      ...binding,
      ref: root,
      "aria-label": label,
      className: "yg-otp",
      "data-agent-secret": "",
      "data-partial": value.length > 0 && value.length < count || void 0,
      "data-verified": confirmed || void 0,
      maxLength: count,
      pattern: "digits",
      controller,
      onInputCapture: (event) => {
        const field = event.target;
        if (!(field instanceof HTMLInputElement)) return;
        const raw = field.value;
        const digits = raw.replace(/\D/g, "").slice(0, count);
        if (raw === digits) return;
        event.stopPropagation();
        field.value = value;
        controller.setValue(digits, { reason: "input-change", event: event.nativeEvent });
      },
      onPasteCapture: (event) => {
        const text = event.clipboardData.getData("text/plain");
        if (!/[^\d\s-]/.test(text) || !(event.target instanceof HTMLInputElement)) return;
        const digits = text.replace(/\D/g, "");
        if (!digits) return;
        event.stopPropagation();
        event.preventDefault();
        controller.setValue(insertOTPDigits(event.target, digits, count), {
          reason: "paste",
          event: event.nativeEvent
        });
      },
      name,
      disabled,
      value,
      onValueChange,
      style: cssVars({ "--yg-digits": count }),
      children: [
        /* @__PURE__ */ jsx2(OTPInputGroup, { className: "yg-otp-slots", children: OTP_SLOT_KEYS.slice(0, count).map((slotKey, index) => /* @__PURE__ */ jsx2(OTPInputSlot, { index, render: /* @__PURE__ */ jsx2("span", {}), children: ({ char }) => char && /* @__PURE__ */ jsx2("span", { className: "yg-otp-ink", children: /* @__PURE__ */ jsx2(OtpDigit, { value: char }, char) }) }, slotKey)) }),
        confirmed && /* @__PURE__ */ jsxs2("span", { role: "status", className: "yg-otp-confirmation", children: [
          /* @__PURE__ */ jsx2(Icon, { name: "check", size: 14 }),
          " Verified"
        ] })
      ]
    }
  ) });
}
function Toggle({
  pressed,
  defaultPressed,
  onPressedChange,
  children,
  disabled,
  invalid,
  size = "regular",
  className
}) {
  const [internal, setInternal] = useState2(Boolean(defaultPressed));
  const active = pressed ?? internal;
  return /* @__PURE__ */ jsx2(
    SDKToggle,
    {
      pressed: active,
      onPressedChange: (next) => {
        if (pressed === void 0) setInternal(next);
        onPressedChange?.(next);
      },
      className: cx("yg-button yg-toggle", className),
      "data-control-size": size,
      "data-shape": "rounded",
      "data-pressed": active || void 0,
      "aria-invalid": invalid || void 0,
      disabled,
      children: /* @__PURE__ */ jsx2("span", { className: "yg-button-inner", children: /* @__PURE__ */ jsx2("span", { className: "yg-button-label", children: /* @__PURE__ */ jsx2("span", { className: "yg-button-content", children }) }) })
    }
  );
}
function ToggleGroup({
  label,
  items,
  value,
  onValueChange,
  multiple = false,
  size = "regular",
  className
}) {
  return /* @__PURE__ */ jsx2(
    SDKToggleGroup,
    {
      className: cx("yg-toggle-group", className),
      "data-control-size": size,
      "aria-label": label,
      render: (props) => /* @__PURE__ */ jsx2("div", { ...props, role: multiple ? "toolbar" : "radiogroup" }),
      multiple,
      deselectable: true,
      value: multiple ? value : value.slice(0, 1),
      onValueChange: (next) => {
        if (next.some(
          (id) => !value.includes(id) && !items.some((item) => item.id === id && !item.disabled)
        )) {
          return;
        }
        const selected = new Set(next);
        onValueChange(
          multiple ? [
            ...value.filter((id) => selected.has(id)),
            ...next.filter((id) => !value.includes(id))
          ] : next
        );
      },
      onKeyDownCapture: (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (!(event.target instanceof HTMLElement)) return;
        const current = event.target.closest("button[data-yg-toggle-id]");
        const enabled = items.filter((item) => !item.disabled);
        const index = enabled.findIndex((item) => item.id === current?.dataset.ygToggleId);
        if (index < 0) return;
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        const next = nextHorizontalIndex(event.key, index, enabled.length, rtl);
        const target = next === void 0 ? void 0 : enabled[next];
        if (!target) return;
        event.preventDefault();
        [...event.currentTarget.querySelectorAll("button[data-yg-toggle-id]")].find((button) => button.dataset.ygToggleId === target.id)?.focus();
      },
      children: items.map((item) => /* @__PURE__ */ jsx2(
        SDKToggle,
        {
          value: item.id,
          disabled: item.disabled,
          className: "yg-toggle-item",
          "data-yg-toggle-id": item.id,
          render: (props, state) => multiple ? /* @__PURE__ */ jsx2(
            "button",
            {
              ...props,
              disabled: item.disabled,
              "aria-pressed": state.pressed,
              "data-state": state.pressed ? "on" : "off"
            }
          ) : createElement("button", {
            type: "button",
            ...props,
            disabled: item.disabled,
            role: "radio",
            "aria-checked": state.pressed,
            "aria-pressed": void 0,
            "data-state": state.pressed ? "on" : "off"
          }),
          children: item.label
        },
        item.id
      ))
    }
  );
}

export {
  Slider,
  InputGroup,
  InputOTP,
  Toggle,
  ToggleGroup
};
