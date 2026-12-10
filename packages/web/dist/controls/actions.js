"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { Button as SDKButton } from "@ui-sdk/react/button";
import { Toolbar as SDKToolbar } from "@ui-sdk/react/toolbar";
import { useEffect, useLayoutEffect, useRef, useState, } from "react";
import { cssVars, cx, Icon, Inline, } from "../foundation/foundation.js";
function isButtonMouseEvent(event) {
    return (event.currentTarget instanceof HTMLButtonElement || event.currentTarget.tagName === "BUTTON");
}
function resolveButtonMeta({ status, pending, statusLabel, pendingLabel, ariaDisabled, }) {
    const effectiveStatus = status ?? (pending ? "pending" : "idle");
    const isPending = effectiveStatus === "pending";
    const isOutcome = effectiveStatus === "success" || effectiveStatus === "error";
    const blocked = isPending || ariaDisabled === true || ariaDisabled === "true";
    const resolvedPendingLabel = statusLabel && isPending ? statusLabel : pendingLabel;
    return {
        effectiveStatus,
        isPending,
        isOutcome,
        blocked,
        resolvedPendingLabel,
        hasPendingLabel: Boolean(resolvedPendingLabel),
    };
}
function ButtonLabel({ effectiveStatus, isPending, isOutcome, hasPendingLabel, resolvedPendingLabel, statusLabel, children, }) {
    return (_jsxs("span", { className: "yg-button-label", children: [_jsx("span", { className: "yg-button-content", "aria-hidden": isPending && hasPendingLabel ? true : undefined, children: isOutcome ? (_jsxs(_Fragment, { children: [_jsx(Icon, { name: effectiveStatus === "success" ? "check" : "close", size: 14 }), statusLabel ?? children] })) : (children) }), (hasPendingLabel || isPending) && (_jsxs("span", { className: "yg-button-pending", "data-has-label": hasPendingLabel || undefined, "aria-hidden": !isPending || !hasPendingLabel ? true : undefined, children: [_jsx("span", { className: "yg-spinner", "aria-hidden": "true" }), resolvedPendingLabel] }))] }));
}
export function Button({ emphasis = "filled", tone = "neutral", size = "regular", shape = "rounded", pending = false, pendingLabel, status, statusLabel, children, type = "button", className, onClick, ...props }) {
    const meta = resolveButtonMeta({
        status,
        pending,
        statusLabel,
        pendingLabel,
        ariaDisabled: props["aria-disabled"],
    });
    return (_jsx(SDKButton, { ...props, type: type, className: cx("yg-button", className), "data-emphasis": emphasis, "data-tone": tone, "data-control-size": size, "data-shape": shape, "data-status": meta.effectiveStatus !== "idle" ? meta.effectiveStatus : undefined, "aria-disabled": meta.blocked || props.disabled || undefined, "aria-busy": meta.isPending || undefined, onClick: (event) => {
            if (meta.blocked) {
                event.preventDefault();
                return;
            }
            if (onClick && isButtonMouseEvent(event))
                onClick(event);
        }, children: _jsx(ButtonLabel, { effectiveStatus: meta.effectiveStatus, isPending: meta.isPending, isOutcome: meta.isOutcome, hasPendingLabel: meta.hasPendingLabel, resolvedPendingLabel: meta.resolvedPendingLabel, statusLabel: statusLabel, children: children }) }));
}
export function IconButton({ label, icon, ...props }) {
    const iconSize = props.size === "compact"
        ? 14
        : props.size === "comfortable" || props.size === "spacious" || props.size === "touch"
            ? 20
            : 16;
    return (_jsx(Button, { emphasis: "quiet", ...props, "aria-label": label, "data-icon-only": "", className: cx("yg-icon-button", props.className), children: _jsx(Icon, { name: icon, size: iconSize }) }));
}
export function ButtonGroup({ label, justify, toolbar = false, className, children, }) {
    if (toolbar) {
        return (_jsx(SDKToolbar, { "aria-label": label, className: cx("yg-inline yg-toolbar", className), "data-justify": justify, children: children }));
    }
    return (_jsx(Inline, { role: "group", "aria-label": label, justify: justify, gap: 6, className: className, children: children }));
}
export function BottomAction({ children, label = "Actions", fixed = false, }) {
    return (_jsx("section", { className: "yg-bottom-action", "data-fixed": fixed || undefined, "aria-label": label, children: children }));
}
function writeCopyValue(value, onCopy) {
    return onCopy ? onCopy(value) : navigator.clipboard.writeText(value);
}
export function CopyButton({ value, onCopy, presentation = "standard", size = "compact", label = "Copy", copiedLabel = "Copied", errorLabel = "Try again", className, }) {
    const [state, setState] = useState("idle");
    const [copiedCount, setCopiedCount] = useState(0);
    const request = useRef(0);
    const pending = useRef(null);
    const mounted = useRef(false);
    const activeValue = useRef(value);
    const measuredLabel = useRef("");
    const roll = useRef(null);
    const ready = useRef(null);
    const done = useRef(null);
    const actionLabel = state === "success" ? copiedLabel : state === "error" ? errorLabel : label;
    useLayoutEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
        };
    }, []);
    useLayoutEffect(() => {
        activeValue.current = value;
        request.current++;
        setState(pending.current === null ? "idle" : "pending");
        return () => {
            request.current++;
        };
    }, [value]);
    useLayoutEffect(() => {
        measuredLabel.current = actionLabel;
        const activeNode = state === "success" ? done.current : ready.current;
        const node = roll.current;
        if (!activeNode || !node)
            return;
        const sync = () => {
            node.style.inlineSize = `${activeNode.offsetWidth}px`;
        };
        const resize = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(sync);
        resize?.observe(activeNode);
        if (!resize)
            window.addEventListener("resize", sync);
        sync();
        return () => {
            resize?.disconnect();
            if (!resize)
                window.removeEventListener("resize", sync);
        };
    }, [state, actionLabel]);
    useEffect(() => {
        if (state !== "success" || copiedCount === 0)
            return;
        const reset = setTimeout(() => setState("idle"), 1800);
        return () => clearTimeout(reset);
    }, [copiedCount, state]);
    function finishCopy(current) {
        if (pending.current !== current)
            return;
        pending.current = null;
        if (request.current !== current && mounted.current)
            setState("idle");
    }
    async function copy() {
        if (pending.current !== null)
            return;
        const current = ++request.current;
        pending.current = current;
        setState("pending");
        try {
            await writeCopyValue(value, onCopy);
            if (request.current !== current)
                return;
            setState("success");
            setCopiedCount((count) => count + 1);
        }
        catch {
            if (request.current === current)
                setState("error");
        }
        finally {
            finishCopy(current);
        }
    }
    return (_jsxs("div", { className: cx("yg-copy-action", className), "data-presentation": presentation, children: [_jsxs(Button, { emphasis: presentation === "quiet" ? "quiet" : "soft", size: size, className: "yg-copy-button", style: cssVars({
                    "--yg-copy-roll": Number(state === "success"),
                    "--yg-copy-icon": Number(state === "success"),
                }), "aria-label": actionLabel, "aria-disabled": state === "pending" || undefined, "data-outcome": state, onClick: copy, children: [_jsxs("span", { className: "yg-copy-icons", "aria-hidden": "true", children: [_jsx(Icon, { name: "copy", size: 14 }), _jsx(Icon, { name: "check", size: 14 })] }), _jsx("span", { ref: roll, className: "yg-copy-roll", "aria-hidden": "true", children: _jsxs("span", { children: [_jsx("span", { ref: ready, children: state === "error" ? errorLabel : label }), _jsx("span", { ref: done, children: copiedLabel })] }) })] }), _jsx("span", { role: "status", className: "yg-help", children: state === "error"
                    ? "Copy failed. Select and copy the text."
                    : state === "success"
                        ? "Copied to clipboard."
                        : "" })] }));
}
