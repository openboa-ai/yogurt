"use client";
import {
  ProvenanceBadge
} from "./chunk-ENKJF2RE.js";
import {
  Receipt
} from "./chunk-DXLNW6ST.js";
import {
  HonestRealityTray
} from "./chunk-FXKSP6GL.js";
import {
  HoldButton
} from "./chunk-5M3NB4LH.js";
import {
  Badge
} from "./chunk-ETUXGJT6.js";
import {
  Button
} from "./chunk-SSX5QLDC.js";
import {
  Heading,
  cx
} from "./chunk-4SVEAWXY.js";

// packages/web/src/patterns/approval-folio.tsx
import { useId, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var RISK_COPY = {
  "tier-1": { label: "Tier 1 \xB7 Low risk", tone: "neutral" },
  "tier-2": { label: "Tier 2 \xB7 Review", tone: "warning" },
  "tier-3": { label: "Tier 3 \xB7 High risk", tone: "danger" }
};
function ApprovalFolioActions({
  requiresHold,
  riskTier,
  confirmLabel,
  rejectLabel,
  blocked,
  busy,
  onReject,
  onCommit
}) {
  return /* @__PURE__ */ jsxs("footer", { className: "yg-approval-folio-actions", children: [
    onReject && /* @__PURE__ */ jsx(Button, { emphasis: "quiet", disabled: blocked, onClick: onReject, children: rejectLabel }),
    requiresHold ? /* @__PURE__ */ jsx(
      HoldButton,
      {
        label: confirmLabel,
        holdingLabel: "Keep holding to commit",
        pendingLabel: "Committing\u2026",
        doneLabel: "Approved",
        variant: "bayer",
        tone: riskTier === "tier-3" ? "danger" : "brand",
        disabled: blocked,
        onConfirm: onCommit
      }
    ) : /* @__PURE__ */ jsx(
      Button,
      {
        tone: "brand",
        pending: busy,
        disabled: blocked,
        onClick: () => {
          void onCommit();
        },
        children: confirmLabel
      }
    )
  ] });
}
function ApprovalFolioHeader({
  headingId,
  risk,
  reversibility,
  source,
  asOf,
  revision,
  stale,
  title,
  consequence
}) {
  return /* @__PURE__ */ jsx("header", { className: "yg-approval-folio-head", children: /* @__PURE__ */ jsxs("div", { className: "yg-approval-folio-title", children: [
    /* @__PURE__ */ jsxs("div", { className: "yg-approval-folio-tags", children: [
      /* @__PURE__ */ jsx(Badge, { tone: risk.tone, children: risk.label }),
      /* @__PURE__ */ jsx(Badge, { tone: reversibility === "irreversible" ? "warning" : "neutral", children: reversibility === "irreversible" ? "Irreversible" : "Reversible" }),
      /* @__PURE__ */ jsx(
        ProvenanceBadge,
        {
          source,
          asOf,
          revision: `rev ${revision}`,
          status: stale ? "stale" : "verified"
        }
      )
    ] }),
    /* @__PURE__ */ jsx(Heading, { id: headingId, level: 3, children: title }),
    /* @__PURE__ */ jsx("p", { className: "yg-help", children: consequence })
  ] }) });
}
function formatApprovalError(error) {
  return error instanceof Error && error.message.trim() ? error.message : "Approval failed. Review state and retry.";
}
function addOutstandingKey(keys, key) {
  const next = new Set(keys);
  next.add(key);
  return next;
}
function removeOutstandingKey(keys, key) {
  if (!keys.has(key)) return keys;
  const next = new Set(keys);
  next.delete(key);
  return next;
}
function ApprovalFolio({
  id,
  revision,
  title,
  consequence,
  reversibility,
  riskTier = reversibility === "irreversible" ? "tier-3" : "tier-2",
  source,
  asOf,
  confirmLabel = reversibility === "irreversible" ? "Hold to approve" : "Approve",
  rejectLabel = "Reject",
  stale = false,
  pending = false,
  receipt = null,
  onApprove,
  onReject,
  onLookupReceipt,
  children,
  className
}) {
  const headingId = useId();
  const [submittingKeys, setSubmittingKeys] = useState(() => /* @__PURE__ */ new Set());
  const submittingKeysRef = useRef(/* @__PURE__ */ new Set());
  const [commitError, setCommitError] = useState(null);
  const commitmentKey = `${id}:${revision}`;
  const activeKeyRef = useRef(commitmentKey);
  activeKeyRef.current = commitmentKey;
  const visibleCommitError = commitError?.key === commitmentKey ? commitError.message : null;
  const risk = RISK_COPY[riskTier];
  const requiresHold = reversibility === "irreversible" || riskTier === "tier-3";
  const busy = pending || submittingKeys.has(commitmentKey);
  const blocked = stale || busy;
  async function handleCommit() {
    if (blocked) return;
    const targetId = id;
    const targetRevision = revision;
    const targetKey = `${targetId}:${targetRevision}`;
    if (submittingKeysRef.current.has(targetKey)) return;
    submittingKeysRef.current.add(targetKey);
    setCommitError(null);
    setSubmittingKeys((current) => addOutstandingKey(current, targetKey));
    try {
      await onApprove({ id: targetId, revision: targetRevision });
    } catch (error) {
      if (requiresHold) throw error;
      if (activeKeyRef.current === targetKey) {
        setCommitError({ key: targetKey, message: formatApprovalError(error) });
      }
    } finally {
      submittingKeysRef.current.delete(targetKey);
      setSubmittingKeys((current) => removeOutstandingKey(current, targetKey));
    }
  }
  return /* @__PURE__ */ jsxs(
    "section",
    {
      className: cx("yg-approval-folio", className),
      "aria-labelledby": headingId,
      "data-reversibility": reversibility,
      "data-stale": stale || void 0,
      children: [
        /* @__PURE__ */ jsx(
          ApprovalFolioHeader,
          {
            headingId,
            risk,
            reversibility,
            source,
            asOf,
            revision,
            stale,
            title,
            consequence
          }
        ),
        children && /* @__PURE__ */ jsx("div", { className: "yg-approval-folio-preview", children }),
        stale && /* @__PURE__ */ jsx(
          HonestRealityTray,
          {
            title: "Revision superseded",
            reason: `Revision ${revision} changed while open. Reload the latest diff before committing.`,
            tone: "stale"
          }
        ),
        visibleCommitError && !receipt && /* @__PURE__ */ jsx("p", { className: "yg-error", role: "alert", children: visibleCommitError }),
        receipt ? /* @__PURE__ */ jsx(Receipt, { record: receipt, onLookup: onLookupReceipt, pending }) : /* @__PURE__ */ jsx(
          ApprovalFolioActions,
          {
            requiresHold,
            riskTier,
            confirmLabel,
            rejectLabel,
            blocked,
            busy,
            onReject: onReject ? () => onReject({ id, revision }) : void 0,
            onCommit: handleCommit
          },
          commitmentKey
        )
      ]
    }
  );
}

export {
  ApprovalFolio
};
