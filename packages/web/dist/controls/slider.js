"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Slider as SDKSlider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue, } from "@ui-sdk/react/slider";
import { useLayoutEffect, useRef, useState } from "react";
import { cssVars } from "../foundation/foundation.js";
import { animateSliderCues } from "./slider-cue-motion.js";
function clampPercent(value, min, span) {
    return span ? Math.min(100, Math.max(0, ((value - min) / span) * 100)) : 0;
}
function cueCenter(position, width, trackWidth, overhang) {
    const inset = Math.max(0, width / 2 - overhang);
    return Math.max(inset, Math.min(trackWidth - inset, (trackWidth * position) / 100));
}
function isCueJoined(interval, start, finish, trackWidth, tipWidths) {
    if (!interval)
        return false;
    const startCenter = cueCenter(start, tipWidths.start, trackWidth, tipWidths.overhang);
    const endCenter = cueCenter(finish, tipWidths.end, trackWidth, tipWidths.overhang);
    return endCenter - startCenter < (tipWidths.start + tipWidths.end) / 2 + 8;
}
function computeMinStepsBetweenThumbs(interval, trackWidth, minThumbGap, span, increment) {
    if (!interval || trackWidth <= 0 || !Number.isFinite(minThumbGap))
        return 0;
    return Math.max(0, Math.min(Math.floor(span / increment), Math.ceil(((minThumbGap / trackWidth) * span) / increment)));
}
function forwardSliderChange(next, thumb, value, upper, onValueChange, onEndChange) {
    if (typeof next === "number") {
        onValueChange(next);
        return;
    }
    const [nextStart, nextEnd] = next;
    if (thumb !== 1 && nextStart !== undefined && nextStart !== value)
        onValueChange(nextStart);
    if (thumb !== 0 && nextEnd !== undefined && nextEnd !== upper)
        onEndChange?.(nextEnd);
}
function useSliderCues({ track, tips, interval, start, finish, }) {
    const cueMotion = useRef(null);
    const [trackWidth, setTrackWidth] = useState(0);
    const [tipWidths, setTipWidths] = useState({ start: 0, end: 0, overhang: 0 });
    const latestRange = useRef({ start, finish });
    latestRange.current = { start, finish };
    useLayoutEffect(() => {
        const rail = track.current;
        const hints = tips.current;
        if (!rail || !hints)
            return;
        const motion = animateSliderCues(hints);
        cueMotion.current = motion;
        const labels = Array.from(hints.querySelectorAll("[data-tip]"));
        const measure = () => {
            const overhang = ((hints.parentElement?.clientWidth ?? hints.clientWidth) - hints.clientWidth) / 2;
            if (interval) {
                setTrackWidth(rail.clientWidth);
                const startW = labels[0]?.offsetWidth ?? 0;
                const endW = labels[1]?.offsetWidth ?? 0;
                setTipWidths((current) => current.start === startW && current.end === endW && current.overhang === overhang
                    ? current
                    : { start: startW, end: endW, overhang });
            }
            for (const lbl of labels) {
                lbl.style.setProperty("--yg-tip-edge", `${Math.max(0, lbl.offsetWidth / 2 - overhang)}px`);
            }
            motion.measure();
        };
        const observer = new ResizeObserver(measure);
        observer.observe(hints);
        observer.observe(rail);
        for (const lbl of labels)
            observer.observe(lbl);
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
function resolveSliderModel({ value, end, onEndChange, min, max, step, unit, presentation, formatValue, }) {
    const upper = end ?? value;
    const interval = end !== undefined && onEndChange !== undefined;
    const card = presentation === "card" || interval;
    const span = Math.max(0, max - min);
    const increment = Number.isFinite(step) && step > 0 ? step : 1;
    const format = formatValue ?? (unit ? (number) => number + unit : undefined);
    const lowerText = format?.(value) ?? String(value);
    const upperText = format?.(upper) ?? String(upper);
    const start = clampPercent(value, min, span);
    const finish = clampPercent(upper, min, span);
    return { upper, interval, card, span, increment, format, lowerText, upperText, start, finish };
}
function SliderTips({ tipsRef, interval, lowerText, upperText, }) {
    return (_jsxs("div", { ref: tipsRef, className: "yg-value-slider-tips", "aria-hidden": "true", children: [_jsx("span", { className: "yg-value-slider-tip", "data-tip": "start", children: _jsx("span", { children: lowerText }) }), interval && (_jsxs(_Fragment, { children: [_jsx("span", { className: "yg-value-slider-tip", "data-tip": "end", children: _jsx("span", { children: upperText }) }), _jsx("span", { className: "yg-value-slider-tip", "data-tip": "joined", children: _jsxs("span", { children: [lowerText, "\u2013", upperText] }) })] }))] }));
}
export function Slider({ label, value, onValueChange, min = 0, max = 100, step = 1, unit = "", disabled, invalid, presentation = "inline", formatValue, end, onEndChange, detail, minThumbGap = 0, }) {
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
        formatValue,
    });
    const { trackWidth, tipWidths } = useSliderCues({
        track,
        tips,
        interval: model.interval,
        start: model.start,
        finish: model.finish,
    });
    const joined = isCueJoined(model.interval, model.start, model.finish, trackWidth, tipWidths);
    const minStepsBetweenThumbs = computeMinStepsBetweenThumbs(model.interval, trackWidth, minThumbGap, model.span, model.increment);
    return (_jsxs(SDKSlider, { className: "yg-value-slider", "data-presentation": model.card ? "card" : "inline", "data-interval": model.interval || undefined, "data-joined": joined || undefined, "data-invalid": invalid || undefined, "aria-label": label, "aria-invalid": invalid || undefined, value: model.interval ? [value, model.upper] : value, min: min, max: max, step: model.increment, format: model.format, disabled: disabled, minStepsBetweenThumbs: minStepsBetweenThumbs, onValueChange: (next, details) => {
            forwardSliderChange(next, details.thumb, value, model.upper, onValueChange, onEndChange);
        }, style: cssVars({
            "--yg-slider-start": `${model.start}%`,
            "--yg-slider-end": `${model.finish}%`,
        }), children: [_jsxs("div", { className: "yg-value-slider-heading", children: [_jsx("span", { children: label }), (!model.card || detail) && _jsx(SliderValue, { children: detail ?? model.lowerText })] }), _jsxs("div", { className: "yg-value-slider-body", children: [_jsx(SliderControl, { className: "yg-value-slider-control", children: _jsxs(SliderTrack, { ref: track, className: "yg-value-slider-track", children: [_jsx(SliderIndicator, { className: "yg-value-slider-indicator" }), _jsx(SliderThumb, { className: "yg-value-slider-thumb", "data-thumb": "start", "aria-label": model.interval ? `Minimum ${label.toLowerCase()}` : label }), model.interval && (_jsx(SliderThumb, { index: 1, className: "yg-value-slider-thumb", "data-thumb": "end", "aria-label": `Maximum ${label.toLowerCase()}` }))] }) }), _jsx(SliderTips, { tipsRef: tips, interval: model.interval, lowerText: model.lowerText, upperText: model.upperText })] })] }));
}
