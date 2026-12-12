"use client";
import {
  words
} from "./chunk-5GJUJT3P.js";
import {
  Button,
  ButtonGroup
} from "./chunk-EKDQ5OA4.js";
import {
  Heading,
  Stack
} from "./chunk-XS6O3APU.js";

// packages/web/src/patterns/decisions.tsx
import {
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialog as SDKAlertDialog
} from "@ui-sdk/react/alert-dialog";
import { useEffect, useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function isPromiseLike(value) {
  return (typeof value === "object" || typeof value === "function") && value !== null && "then" in value && typeof value.then === "function";
}
function ConfirmDialog({
  decision,
  open,
  onOpenChange,
  onConfirm,
  pending = false,
  autoClose = true,
  confirmAction,
  children
}) {
  const sent = useRef(false);
  const prevPending = useRef(pending);
  const opened = useRef(null);
  useEffect(() => {
    if (!open) {
      opened.current = null;
      sent.current = false;
    } else if (!opened.current) {
      opened.current = { id: decision.id, revision: decision.revision };
    }
  }, [open, decision.id, decision.revision]);
  useEffect(() => {
    if (!autoClose && prevPending.current && !pending) {
      sent.current = false;
    }
    prevPending.current = pending;
  }, [autoClose, pending]);
  const changed = opened.current && (opened.current.id !== decision.id || opened.current.revision !== decision.revision);
  return /* @__PURE__ */ jsxs(SDKAlertDialog, { open, onOpenChange, children: [
    /* @__PURE__ */ jsx(AlertDialogBackdrop, { className: "yg-dialog-backdrop" }),
    /* @__PURE__ */ jsxs(
      AlertDialogContent,
      {
        className: "yg-dialog yg-alert-dialog",
        render: (props, state) => /* @__PURE__ */ jsx("div", { ...props, "aria-hidden": !state.open || void 0, inert: !state.open }),
        children: [
          /* @__PURE__ */ jsx("div", { className: "yg-modal-header", children: /* @__PURE__ */ jsx(AlertDialogTitle, { className: "yg-heading", children: decision.title }) }),
          decision.consequence && /* @__PURE__ */ jsx(AlertDialogDescription, { className: "yg-help", children: decision.consequence }),
          /* @__PURE__ */ jsxs(Stack, { gap: 12, children: [
            children,
            changed && /* @__PURE__ */ jsx("p", { className: "yg-error", role: "status", children: "This decision changed. Close and review it again." }),
            /* @__PURE__ */ jsxs(ButtonGroup, { label: "Decision", justify: "end", children: [
              /* @__PURE__ */ jsx(AlertDialogClose, { render: /* @__PURE__ */ jsx(Button, { emphasis: "quiet", disabled: pending }), children: words["action.cancel"] }),
              confirmAction ?? /* @__PURE__ */ jsx(
                Button,
                {
                  tone: decision.destructive ? "danger" : "brand",
                  pending,
                  disabled: !decision.available || !!changed,
                  onClick: () => {
                    if (pending || sent.current || !decision.available || !opened.current || opened.current.id !== decision.id || opened.current.revision !== decision.revision) {
                      return;
                    }
                    sent.current = true;
                    if (autoClose) onOpenChange(false);
                    try {
                      const result = onConfirm({ ...opened.current });
                      if (!autoClose && isPromiseLike(result)) {
                        void Promise.resolve(result).then(
                          () => {
                            sent.current = false;
                          },
                          () => {
                            sent.current = false;
                          }
                        );
                      }
                    } catch (error) {
                      if (!autoClose) sent.current = false;
                      throw error;
                    }
                  },
                  children: decision.confirmLabel
                }
              )
            ] })
          ] })
        ]
      }
    )
  ] });
}
function Receipt({
  record,
  onLookup,
  pending = false
}) {
  const titles = {
    pending: "Awaiting confirmation",
    confirmed: "Confirmed",
    failed: "Request failed",
    unknown: words["state.unknown"]
  };
  return /* @__PURE__ */ jsxs(Stack, { className: "yg-receipt", gap: 8, children: [
    /* @__PURE__ */ jsx(Heading, { level: 5, children: titles[record.state] }),
    /* @__PURE__ */ jsxs("span", { className: "yg-meta", children: [
      "Request ",
      record.id
    ] }),
    /* @__PURE__ */ jsx("div", { children: record.description }),
    onLookup && /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(Button, { emphasis: "soft", pending, onClick: () => onLookup(record.id), children: words["action.lookup-original"] }) })
  ] });
}

export {
  ConfirmDialog,
  Receipt
};
