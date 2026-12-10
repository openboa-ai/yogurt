"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AlertDialogBackdrop, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialog as SDKAlertDialog, } from "@ui-sdk/react/alert-dialog";
import { useEffect, useRef } from "react";
import { Button, ButtonGroup } from "../controls/actions.js";
import { Heading, Stack } from "../foundation/foundation.js";
import { words } from "../foundation/words.js";
function isPromiseLike(value) {
    return ((typeof value === "object" || typeof value === "function") &&
        value !== null &&
        "then" in value &&
        typeof value.then === "function");
}
export function ConfirmDialog({ decision, open, onOpenChange, onConfirm, pending = false, autoClose = true, confirmAction, children, }) {
    const sent = useRef(false);
    const prevPending = useRef(pending);
    const opened = useRef(null);
    useEffect(() => {
        if (!open) {
            opened.current = null;
            sent.current = false;
        }
        else if (!opened.current) {
            opened.current = { id: decision.id, revision: decision.revision };
        }
    }, [open, decision.id, decision.revision]);
    useEffect(() => {
        if (!autoClose && prevPending.current && !pending) {
            sent.current = false;
        }
        prevPending.current = pending;
    }, [autoClose, pending]);
    const changed = opened.current &&
        (opened.current.id !== decision.id || opened.current.revision !== decision.revision);
    return (_jsxs(SDKAlertDialog, { open: open, onOpenChange: onOpenChange, children: [_jsx(AlertDialogBackdrop, { className: "yg-dialog-backdrop" }), _jsxs(AlertDialogContent, { className: "yg-dialog yg-alert-dialog", render: (props, state) => (_jsx("div", { ...props, "aria-hidden": !state.open || undefined, inert: !state.open })), children: [_jsx("div", { className: "yg-modal-header", children: _jsx(AlertDialogTitle, { className: "yg-heading", children: decision.title }) }), decision.consequence && (_jsx(AlertDialogDescription, { className: "yg-help", children: decision.consequence })), _jsxs(Stack, { gap: 12, children: [children, changed && (_jsx("p", { className: "yg-error", role: "status", children: "This decision changed. Close and review it again." })), _jsxs(ButtonGroup, { label: "Decision", justify: "end", children: [_jsx(AlertDialogClose, { render: _jsx(Button, { emphasis: "quiet", disabled: pending }), children: words["action.cancel"] }), confirmAction ?? (_jsx(Button, { tone: decision.destructive ? "danger" : "brand", pending: pending, disabled: !decision.available || !!changed, onClick: () => {
                                            if (pending ||
                                                sent.current ||
                                                !decision.available ||
                                                !opened.current ||
                                                opened.current.id !== decision.id ||
                                                opened.current.revision !== decision.revision) {
                                                return;
                                            }
                                            sent.current = true;
                                            if (autoClose)
                                                onOpenChange(false);
                                            try {
                                                const result = onConfirm({ ...opened.current });
                                                if (!autoClose && isPromiseLike(result)) {
                                                    void Promise.resolve(result).then(() => {
                                                        sent.current = false;
                                                    }, () => {
                                                        sent.current = false;
                                                    });
                                                }
                                            }
                                            catch (error) {
                                                if (!autoClose)
                                                    sent.current = false;
                                                throw error;
                                            }
                                        }, children: decision.confirmLabel }))] })] })] })] }));
}
export function Receipt({ record, onLookup, pending = false, }) {
    const titles = {
        pending: "Awaiting confirmation",
        confirmed: "Confirmed",
        failed: "Request failed",
        unknown: words["state.unknown"],
    };
    return (_jsxs(Stack, { className: "yg-receipt", gap: 8, children: [_jsx(Heading, { level: 5, children: titles[record.state] }), _jsxs("span", { className: "yg-meta", children: ["Request ", record.id] }), _jsx("div", { children: record.description }), onLookup && (_jsx("div", { children: _jsx(Button, { emphasis: "soft", pending: pending, onClick: () => onLookup(record.id), children: words["action.lookup-original"] }) }))] }));
}
