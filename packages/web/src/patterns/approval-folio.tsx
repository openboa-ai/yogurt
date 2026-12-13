"use client";
import { type ReactNode, useId, useRef, useState } from "react";
import { Button } from "../controls/actions.js";
import { Badge } from "../controls/feedback.js";
import { cx, Heading, type Tone } from "../foundation/foundation.js";
import { ProvenanceBadge } from "./agent-native.js";
import { HonestRealityTray } from "./atelier-instruments.js";
import { Receipt, type ReceiptRecord } from "./decisions.js";
import { HoldButton } from "./motion-confirm.js";

export type RiskTier = "tier-1" | "tier-2" | "tier-3";

export interface ApprovalFolioProps {
  id: string;
  revision: string;
  title: string;
  consequence: string;
  reversibility: "reversible" | "irreversible";
  riskTier?: RiskTier;
  source: string;
  asOf: string;
  confirmLabel?: string;
  rejectLabel?: string;
  stale?: boolean;
  pending?: boolean;
  receipt?: ReceiptRecord | null;
  onApprove: (ref: { id: string; revision: string }) => Promise<void> | void;
  onReject?: (ref: { id: string; revision: string }) => void;
  onLookupReceipt?: (receiptId: string) => void;
  children?: ReactNode;
  className?: string;
}

const RISK_COPY: Record<RiskTier, { label: string; tone: Tone }> = {
  "tier-1": { label: "Tier 1 · Low risk", tone: "neutral" },
  "tier-2": { label: "Tier 2 · Review", tone: "warning" },
  "tier-3": { label: "Tier 3 · High risk", tone: "danger" },
};

function ApprovalFolioActions({
  requiresHold,
  riskTier,
  confirmLabel,
  rejectLabel,
  blocked,
  busy,
  onReject,
  onCommit,
}: {
  requiresHold: boolean;
  riskTier: RiskTier;
  confirmLabel: string;
  rejectLabel: string;
  blocked: boolean;
  busy: boolean;
  onReject?: () => void;
  onCommit: () => Promise<void>;
}) {
  return (
    <footer className="yg-approval-folio-actions">
      {onReject && (
        <Button emphasis="quiet" disabled={blocked} onClick={onReject}>
          {rejectLabel}
        </Button>
      )}
      {requiresHold ? (
        <HoldButton
          label={confirmLabel}
          holdingLabel="Keep holding to commit"
          pendingLabel="Committing…"
          doneLabel="Approved"
          variant="bayer"
          tone={riskTier === "tier-3" ? "danger" : "brand"}
          disabled={blocked}
          onConfirm={onCommit}
        />
      ) : (
        <Button
          tone="brand"
          pending={busy}
          disabled={blocked}
          onClick={() => {
            void onCommit();
          }}
        >
          {confirmLabel}
        </Button>
      )}
    </footer>
  );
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
  consequence,
}: {
  headingId: string;
  risk: { label: string; tone: Tone };
  reversibility: "reversible" | "irreversible";
  source: string;
  asOf: string;
  revision: string;
  stale: boolean;
  title: string;
  consequence: string;
}) {
  return (
    <header className="yg-approval-folio-head">
      <div className="yg-approval-folio-title">
        <div className="yg-approval-folio-tags">
          <Badge tone={risk.tone}>{risk.label}</Badge>
          <Badge tone={reversibility === "irreversible" ? "warning" : "neutral"}>
            {reversibility === "irreversible" ? "Irreversible" : "Reversible"}
          </Badge>
          <ProvenanceBadge
            source={source}
            asOf={asOf}
            revision={`rev ${revision}`}
            status={stale ? "stale" : "verified"}
          />
        </div>
        <Heading id={headingId} level={3}>
          {title}
        </Heading>
        <p className="yg-help">{consequence}</p>
      </div>
    </header>
  );
}

function formatApprovalError(error: unknown): string {
  return error instanceof Error && error.message.trim()
    ? error.message
    : "Approval failed. Review state and retry.";
}

function addOutstandingKey(keys: ReadonlySet<string>, key: string): ReadonlySet<string> {
  const next = new Set(keys);
  next.add(key);
  return next;
}

function removeOutstandingKey(keys: ReadonlySet<string>, key: string): ReadonlySet<string> {
  if (!keys.has(key)) return keys;
  const next = new Set(keys);
  next.delete(key);
  return next;
}

export function ApprovalFolio({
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
  className,
}: ApprovalFolioProps) {
  const headingId = useId();
  const [submittingKeys, setSubmittingKeys] = useState<ReadonlySet<string>>(() => new Set());
  const submittingKeysRef = useRef<Set<string>>(new Set());
  const [commitError, setCommitError] = useState<{ key: string; message: string } | null>(null);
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

  return (
    <section
      className={cx("yg-approval-folio", className)}
      aria-labelledby={headingId}
      data-reversibility={reversibility}
      data-stale={stale || undefined}
    >
      <ApprovalFolioHeader
        headingId={headingId}
        risk={risk}
        reversibility={reversibility}
        source={source}
        asOf={asOf}
        revision={revision}
        stale={stale}
        title={title}
        consequence={consequence}
      />

      {children && <div className="yg-approval-folio-preview">{children}</div>}

      {stale && (
        <HonestRealityTray
          title="Revision superseded"
          reason={`Revision ${revision} changed while open. Reload the latest diff before committing.`}
          tone="stale"
        />
      )}

      {visibleCommitError && !receipt && (
        <p className="yg-error" role="alert">
          {visibleCommitError}
        </p>
      )}

      {receipt ? (
        <Receipt record={receipt} onLookup={onLookupReceipt} pending={pending} />
      ) : (
        <ApprovalFolioActions
          key={commitmentKey}
          requiresHold={requiresHold}
          riskTier={riskTier}
          confirmLabel={confirmLabel}
          rejectLabel={rejectLabel}
          blocked={blocked}
          busy={busy}
          onReject={onReject ? () => onReject({ id, revision }) : undefined}
          onCommit={handleCommit}
        />
      )}
    </section>
  );
}
