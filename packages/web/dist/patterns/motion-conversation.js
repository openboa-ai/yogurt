"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useLayoutEffect, useRef } from "react";
import { cssVars } from "../foundation/foundation.js";
import { advanceSprings, snap, springPreset } from "../foundation/spring-motion.js";
function tokenizeStreamingText(value) {
    if (!value)
        return [];
    const tokens = [];
    let offset = 0;
    for (const part of value.split(/(\s+)/)) {
        tokens.push({ key: `w-${offset}`, text: part, whitespace: /\s+/.test(part) });
        offset += part.length;
    }
    return tokens;
}
export function StreamingReply({ value, active = false }) {
    const surface = useRef(null);
    const reply = useRef(null);
    const wait = useRef(null);
    const wasActive = useRef(active);
    const streaming = active || wasActive.current;
    useLayoutEffect(() => {
        const box = surface.current;
        const words = reply.current;
        const thinking = wait.current;
        if (!box || !words || !thinking)
            return;
        const resize = () => {
            const max = box.clientWidth;
            box.style.setProperty("--yg-reply-available", `${max}px`);
            const inline = value ? max : Math.min(max, thinking.offsetWidth + 28);
            const block = Math.max(40, words.offsetHeight + 18);
            const waitOpacity = Number(active && !value);
            box.style.setProperty("--yg-reply-width", `${inline}px`);
            box.style.setProperty("--yg-reply-height", `${block}px`);
            box.style.setProperty("--yg-reply-waiting", String(waitOpacity));
        };
        if (active)
            wasActive.current = true;
        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(words);
        observer.observe(box);
        return () => {
            observer.disconnect();
        };
    }, [active, value]);
    return (_jsx("div", { ref: surface, className: "yg-streaming-shell", children: _jsxs("div", { className: "yg-streaming-reply", "aria-busy": active || undefined, "data-streaming": streaming || undefined, children: [_jsx("span", { ref: wait, className: "yg-streaming-wait", "aria-hidden": !active || !!value, children: active || value ? "Thinking" : "" }), _jsx("div", { ref: reply, className: "yg-streaming-body", children: tokenizeStreamingText(value).map((token) => token.whitespace ? (token.text) : (_jsx("span", { className: "yg-streaming-word", children: token.text }, token.key))) })] }) }));
}
export function ThinkingIndicator({ label = "Thinking", active = true, }) {
    const filter = useId();
    const node = useRef(null);
    useLayoutEffect(() => {
        if (!active || !node.current)
            return;
        const dots = Array.from(node.current.querySelectorAll("i"));
        const axes = dots.map(() => springPreset(0, "snappy"));
        const media = matchMedia("(prefers-reduced-motion: reduce)");
        let frame = 0;
        let clock = 0;
        let previous = performance.now();
        let hop = 0.3;
        let index = 0;
        function tick(time) {
            const elapsed = Math.min(1 / 30, (time - previous) / 1000);
            previous = time;
            clock += elapsed;
            if (clock >= hop && axes.length > 0) {
                const currentAxis = axes[index % axes.length];
                if (currentAxis)
                    currentAxis.velocity = -95;
                index++;
                hop += index % axes.length ? 0.16 : 0.46;
            }
            advanceSprings(axes, elapsed);
            dots.forEach((dot, i) => {
                const axis = axes[i];
                if (axis)
                    dot.style.translate = `0 ${axis.position}px`;
            });
            frame = requestAnimationFrame(tick);
        }
        function sync() {
            cancelAnimationFrame(frame);
            if (media.matches) {
                for (const axis of axes)
                    snap(axis, 0);
                for (const dot of dots)
                    dot.style.removeProperty("translate");
            }
            else {
                previous = performance.now();
                frame = requestAnimationFrame(tick);
            }
        }
        sync();
        media.addEventListener("change", sync);
        return () => {
            cancelAnimationFrame(frame);
            media.removeEventListener("change", sync);
        };
    }, [active]);
    if (!active)
        return null;
    return (_jsxs("div", { className: "yg-thinking", role: "status", "aria-label": label, children: [_jsx("svg", { width: "0", height: "0", "aria-hidden": "true", focusable: "false", children: _jsx("defs", { children: _jsxs("filter", { id: filter, children: [_jsx("feGaussianBlur", { in: "SourceGraphic", stdDeviation: "2", result: "blur" }), _jsx("feColorMatrix", { in: "blur", mode: "matrix", values: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" })] }) }) }), _jsxs("span", { ref: node, className: "yg-thinking-dots", "aria-hidden": "true", style: cssVars({ "--yg-thinking-filter": `url(#${filter})` }), children: [_jsx("i", {}), _jsx("i", {}), _jsx("i", {})] })] }));
}
