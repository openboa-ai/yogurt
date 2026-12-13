"use client";
import {
  HonestRealityTray
} from "./chunk-B26LMBZF.js";
import {
  HoldButton
} from "./chunk-LM3HMK4D.js";
import {
  words
} from "./chunk-5GJUJT3P.js";
import {
  Button,
  ButtonGroup,
  CopyButton
} from "./chunk-UNXMTVH5.js";
import {
  KineticGlyph
} from "./chunk-OTYHR5EF.js";
import {
  InkArrival
} from "./chunk-YOLIKX52.js";
import {
  Heading,
  Stack
} from "./chunk-JCDICPP3.js";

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
  commitment,
  holdDurationMs = 1200,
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
  const useHold = commitment === "hold" || commitment === void 0 && decision.reversibility === "irreversible";
  function executeConfirm() {
    if (pending || sent.current || !decision.available || !opened.current || opened.current.id !== decision.id || opened.current.revision !== decision.revision) {
      return;
    }
    sent.current = true;
    if (autoClose) onOpenChange(false);
    try {
      const result = onConfirm({ ...opened.current });
      if (isPromiseLike(result)) {
        return Promise.resolve(result).then(
          () => {
            if (!autoClose) sent.current = false;
          },
          (error) => {
            if (!autoClose) sent.current = false;
            throw error;
          }
        );
      }
    } catch (error) {
      if (!autoClose) sent.current = false;
      throw error;
    }
  }
  return /* @__PURE__ */ jsxs(SDKAlertDialog, { open, onOpenChange, children: [
    /* @__PURE__ */ jsx(AlertDialogBackdrop, { className: "yg-dialog-backdrop" }),
    /* @__PURE__ */ jsxs(
      AlertDialogContent,
      {
        className: "yg-dialog yg-alert-dialog",
        render: (props, state) => /* @__PURE__ */ jsx("div", { ...props, "aria-hidden": !state.open || void 0, inert: !state.open }),
        children: [
          /* @__PURE__ */ jsx(InkArrival, { active: open, className: "yg-modal-header", children: /* @__PURE__ */ jsx(AlertDialogTitle, { className: "yg-heading", children: decision.title }) }),
          decision.consequence && /* @__PURE__ */ jsx(AlertDialogDescription, { className: "yg-help", children: decision.consequence }),
          /* @__PURE__ */ jsxs(Stack, { gap: 12, children: [
            children,
            changed && /* @__PURE__ */ jsx("p", { className: "yg-error", role: "status", children: "This decision changed. Close and review it again." }),
            /* @__PURE__ */ jsxs(ButtonGroup, { label: "Decision", justify: "end", children: [
              /* @__PURE__ */ jsx(AlertDialogClose, { render: /* @__PURE__ */ jsx(Button, { emphasis: "quiet", disabled: pending }), children: words["action.cancel"] }),
              confirmAction ?? (useHold ? /* @__PURE__ */ jsx(
                HoldButton,
                {
                  label: decision.confirmLabel,
                  holdingLabel: "Keep holding to confirm",
                  pendingLabel: "Executing\u2026",
                  variant: "bayer",
                  durationMs: holdDurationMs,
                  tone: decision.destructive ? "danger" : "brand",
                  disabled: !decision.available || !!changed || pending,
                  onConfirm: executeConfirm
                }
              ) : /* @__PURE__ */ jsx(
                Button,
                {
                  tone: decision.destructive ? "danger" : "brand",
                  pending,
                  disabled: !decision.available || !!changed,
                  onClick: () => {
                    const result = executeConfirm();
                    if (isPromiseLike(result)) {
                      void Promise.resolve(result).catch(() => void 0);
                    }
                  },
                  children: decision.confirmLabel
                }
              ))
            ] })
          ] })
        ]
      }
    )
  ] });
}
var RECEIPT_META = {
  pending: { title: "Awaiting confirmation", glyph: "asterisk", tone: "brand" },
  confirmed: { title: "Confirmed", glyph: "equals", tone: "neutral" },
  failed: { title: "Request failed", glyph: "cross", tone: "danger" },
  unknown: { title: words["state.unknown"], glyph: "minus", tone: "warning" }
};
function Receipt({
  record,
  onLookup,
  pending = false
}) {
  const meta = RECEIPT_META[record.state];
  const provenanceParts = [
    record.source,
    record.revision ? `rev ${record.revision}` : void 0,
    record.asOf
  ].filter(Boolean);
  return /* @__PURE__ */ jsxs(Stack, { className: "yg-receipt", gap: 8, children: [
    /* @__PURE__ */ jsxs("div", { className: "yg-receipt-head", children: [
      /* @__PURE__ */ jsxs("span", { className: "yg-receipt-title-row", children: [
        /* @__PURE__ */ jsx(KineticGlyph, { variant: meta.glyph, size: 12, tone: meta.tone }),
        /* @__PURE__ */ jsx(Heading, { level: 5, children: meta.title })
      ] }),
      /* @__PURE__ */ jsxs("span", { className: "yg-receipt-id-row", children: [
        /* @__PURE__ */ jsxs("span", { className: "yg-meta", children: [
          "Request ",
          record.id
        ] }),
        /* @__PURE__ */ jsx(
          CopyButton,
          {
            value: record.id,
            size: "compact",
            presentation: "quiet",
            label: "Copy ID",
            copiedLabel: "Copied"
          }
        )
      ] })
    ] }),
    typeof record.description === "string" ? /* @__PURE__ */ jsx(InkArrival, { active: true, children: record.description }, record.description) : /* @__PURE__ */ jsx("div", { children: record.description }),
    record.facts && record.facts.length > 0 && /* @__PURE__ */ jsx("dl", { className: "yg-receipt-facts", children: record.facts.map((fact) => /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("dt", { children: fact.label }),
      /* @__PURE__ */ jsx("dd", { children: fact.value })
    ] }, fact.id)) }),
    provenanceParts.length > 0 && /* @__PURE__ */ jsx("span", { className: "yg-meta", children: provenanceParts.join(" \xB7 ") }),
    (record.state === "unknown" || record.unavailable) && /* @__PURE__ */ jsx(
      HonestRealityTray,
      {
        title: "Outcome not yet verified",
        reason: record.unavailable ?? "The upstream service has not returned a final receipt. Look up the original request before retrying.",
        tone: "stale",
        retryLabel: words["action.lookup-original"],
        onRetry: onLookup ? () => onLookup(record.id) : void 0
      }
    ),
    onLookup && record.state !== "unknown" && !record.unavailable && /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(Button, { emphasis: "soft", pending, onClick: () => onLookup(record.id), children: words["action.lookup-original"] }) })
  ] });
}

export {
  ConfirmDialog,
  Receipt
};
