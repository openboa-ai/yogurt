"use client";
import {
  HoldButton
} from "./chunk-GMDDT6D7.js";
import {
  HonestRealityTray
} from "./chunk-MM7NNP2N.js";
import {
  words
} from "./chunk-5GJUJT3P.js";
import {
  Button,
  ButtonGroup,
  CopyButton
} from "./chunk-OUHUHBEN.js";
import {
  KineticGlyph
} from "./chunk-HWSDHSF2.js";
import {
  InkArrival
} from "./chunk-XQIFJIKJ.js";
import {
  Heading,
  Stack
} from "./chunk-FLBH3ER4.js";

// packages/web/src/patterns/decisions.tsx
import {
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialog as SDKAlertDialog
} from "@ui-sdk/react/alert-dialog";
import { useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function isPromiseLike(value) {
  return (typeof value === "object" || typeof value === "function") && value !== null && "then" in value && typeof value.then === "function";
}
function formatConfirmError(error) {
  return error instanceof Error && error.message.trim() ? error.message : "Action failed. Review state and retry.";
}
function ConfirmDialogSubmit({
  decision,
  useHold,
  holdDurationMs,
  changed,
  pending,
  busy,
  onConfirm
}) {
  if (useHold) {
    return /* @__PURE__ */ jsx(
      HoldButton,
      {
        label: decision.confirmLabel,
        holdingLabel: "Keep holding to confirm",
        pendingLabel: "Executing\u2026",
        variant: "bayer",
        durationMs: holdDurationMs,
        tone: decision.destructive ? "danger" : "brand",
        disabled: !decision.available || changed || pending,
        onConfirm
      }
    );
  }
  return /* @__PURE__ */ jsx(
    Button,
    {
      tone: decision.destructive ? "danger" : "brand",
      pending: busy,
      disabled: !decision.available || changed,
      onClick: () => {
        void onConfirm();
      },
      children: decision.confirmLabel
    }
  );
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
  const mountedRef = useRef(true);
  const sessionRef = useRef(0);
  const [opened, setOpened] = useState(
    () => open ? { id: decision.id, revision: decision.revision } : null
  );
  const [submitting, setSubmitting] = useState(false);
  const [syncConfirmTick, setSyncConfirmTick] = useState(0);
  const [commitError, setCommitError] = useState(null);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      sessionRef.current += 1;
    };
  }, []);
  useEffect(() => {
    if (!open) {
      sessionRef.current += 1;
      setOpened(null);
      setSubmitting(false);
      setCommitError(null);
      sent.current = false;
    } else {
      setOpened((current) => current ?? { id: decision.id, revision: decision.revision });
    }
  }, [open, decision.id, decision.revision]);
  useEffect(() => {
    void syncConfirmTick;
    if (!autoClose && !pending && !submitting) {
      sent.current = false;
    }
  }, [autoClose, pending, submitting, syncConfirmTick]);
  const changed = opened !== null && (opened.id !== decision.id || opened.revision !== decision.revision);
  const useHold = commitment === "hold" || commitment === void 0 && decision.reversibility === "irreversible";
  const busy = pending || submitting;
  function executeConfirm() {
    if (busy || sent.current || !decision.available || !opened || opened.id !== decision.id || opened.revision !== decision.revision) {
      return;
    }
    sent.current = true;
    setCommitError(null);
    const snapshot = { ...opened };
    const attemptSession = sessionRef.current;
    const isCurrentAttempt = () => mountedRef.current && sessionRef.current === attemptSession;
    try {
      const result = onConfirm(snapshot);
      if (isPromiseLike(result)) {
        setSubmitting(true);
        return Promise.resolve(result).then(
          () => {
            if (!isCurrentAttempt()) return;
            setSubmitting(false);
            if (autoClose) onOpenChange(false);
            else sent.current = false;
          },
          (error) => {
            if (isCurrentAttempt()) {
              setSubmitting(false);
              sent.current = false;
              if (!useHold) setCommitError(formatConfirmError(error));
            }
            if (useHold) throw error;
          }
        );
      }
      if (autoClose) onOpenChange(false);
      else setSyncConfirmTick((n) => n + 1);
    } catch (error) {
      sent.current = false;
      setSubmitting(false);
      if (useHold) throw error;
      setCommitError(formatConfirmError(error));
    }
  }
  return /* @__PURE__ */ jsxs(
    SDKAlertDialog,
    {
      open,
      onOpenChange: (nextOpen) => {
        if (!nextOpen && busy) return;
        onOpenChange(nextOpen);
      },
      children: [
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
                commitError && !useHold && /* @__PURE__ */ jsx("p", { className: "yg-error", role: "alert", children: commitError }),
                /* @__PURE__ */ jsxs(ButtonGroup, { label: "Decision", justify: "end", children: [
                  /* @__PURE__ */ jsx(AlertDialogClose, { render: /* @__PURE__ */ jsx(Button, { emphasis: "quiet", disabled: busy }), children: words["action.cancel"] }),
                  confirmAction ?? /* @__PURE__ */ jsx(
                    ConfirmDialogSubmit,
                    {
                      decision,
                      useHold,
                      holdDurationMs,
                      changed,
                      pending,
                      busy,
                      onConfirm: executeConfirm
                    }
                  )
                ] })
              ] })
            ]
          }
        )
      ]
    }
  );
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
        pending,
        onRetry: onLookup ? () => onLookup(record.id) : void 0
      }
    ),
    onLookup && record.state !== "unknown" && record.state !== "confirmed" && !record.unavailable && /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(Button, { emphasis: "soft", pending, onClick: () => onLookup(record.id), children: words["action.lookup-original"] }) })
  ] });
}

export {
  ConfirmDialog,
  Receipt
};
