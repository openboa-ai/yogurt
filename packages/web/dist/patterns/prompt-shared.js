"use client";
import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { useCallback, useLayoutEffect, useRef, } from "react";
/** The measurement node is presentation-only; the host continues to own input. */
export function PromptEditor({ value, presentation, rows = 1, inputRef, after, ...props }) {
    const editor = useRef(null);
    const measure = useRef(null);
    const textarea = useRef(null);
    const setTextarea = useCallback((node) => {
        textarea.current = node;
        if (typeof inputRef === "function")
            inputRef(node);
        else if (inputRef)
            inputRef.current = node;
    }, [inputRef]);
    const resize = useCallback(() => {
        const target = editor.current, source = measure.current, input = textarea.current;
        if (!target || !source || !input)
            return;
        const computed = getComputedStyle(input);
        const line = Number.parseFloat(computed.lineHeight) || 22;
        const padding = (Number.parseFloat(computed.paddingTop) || 0) +
            (Number.parseFloat(computed.paddingBottom) || 0);
        const minimum = line * rows + padding;
        const maximum = Math.max(minimum, presentation === "prompt" ? 88 : 176);
        target.style.setProperty("--yg-prompt-editor-height", `${Math.max(minimum, Math.min(source.offsetHeight, maximum))}px`);
    }, [presentation, rows]);
    useLayoutEffect(() => {
        void value;
        resize();
    }, [resize, value]);
    useLayoutEffect(() => {
        const source = measure.current;
        if (!source)
            return;
        if (typeof ResizeObserver !== "undefined") {
            const observer = new ResizeObserver(resize);
            observer.observe(source);
            return () => observer.disconnect();
        }
        window.addEventListener("resize", resize);
        return () => window.removeEventListener("resize", resize);
    }, [resize]);
    return (_jsxs("div", { ref: editor, className: `yg-prompt-editor${presentation === "composer" ? " yg-composer-editor" : ""}`, children: [_jsxs("span", { ref: measure, className: "yg-prompt-measure", "aria-hidden": "true", children: [value, "\u200b"] }), _jsx("textarea", { ...props, ref: setTextarea, rows: rows, value: value }), after] }));
}
/** Separate button identities prevent a Stop click from submitting the form. */
export function PromptAction({ presentation, busy, ready, onStop, renderComposer }) {
    const button = useRef(null);
    const restoreFocus = useRef(false);
    const stopping = busy && Boolean(onStop);
    const attachButton = useCallback((node) => {
        if (!node) {
            const previous = button.current;
            restoreFocus.current = Boolean(previous && previous.ownerDocument.activeElement === previous);
            button.current = null;
            return;
        }
        button.current = node;
        const active = node.ownerDocument.activeElement;
        if (restoreFocus.current &&
            (!active || active === node.ownerDocument.body || !active.isConnected)) {
            node.focus({ preventScroll: true });
        }
        restoreFocus.current = false;
    }, []);
    if (presentation === "composer") {
        return renderComposer?.(attachButton, stopping) ?? null;
    }
    return (_jsxs("button", { ref: attachButton, className: "yg-prompt-action yg-shared-action", type: stopping ? "button" : "submit", "aria-label": stopping ? "Stop" : "Send", "data-busy": stopping || undefined, disabled: busy ? !onStop : !ready, onClick: stopping
            ? (event) => {
                event.preventDefault();
                onStop?.();
            }
            : undefined, children: [_jsx("span", { className: "yg-prompt-arrow", "aria-hidden": "true", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.4", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: _jsx("path", { d: "M12 19V5M6 11l6-6 6 6" }) }) }), _jsx("span", { className: "yg-prompt-stop", "aria-hidden": "true" })] }));
}
