"use client";
import {
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialog as SDKAlertDialog,
} from "@ui-sdk/react/alert-dialog";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button, ButtonGroup, CopyButton } from "../controls/actions.js";
import {
  KineticGlyph,
  type KineticGlyphTone,
  type KineticGlyphVariant,
} from "../controls/kinetic-glyph.js";
import { Heading, Stack } from "../foundation/foundation.js";
import { InkArrival } from "../foundation/ink-arrival.js";
import { words } from "../foundation/words.js";
import { HonestRealityTray } from "./atelier-instruments.js";
import { HoldButton } from "./motion-confirm.js";

export interface Decision {
  id: string;
  revision: string;
  title: string;
  consequence: string;
  confirmLabel: string;
  available: boolean;
  destructive?: boolean;
  reversibility?: "reversible" | "irreversible";
}

export interface DecisionRef {
  id: string;
  revision: string;
}

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    (typeof value === "object" || typeof value === "function") &&
    value !== null &&
    "then" in value &&
    typeof value.then === "function"
  );
}

function formatConfirmError(error: unknown): string {
  return error instanceof Error && error.message.trim()
    ? error.message
    : "Action failed. Review state and retry.";
}

function ConfirmDialogSubmit({
  decision,
  useHold,
  holdDurationMs,
  changed,
  pending,
  busy,
  onConfirm,
}: {
  decision: Decision;
  useHold: boolean;
  holdDurationMs: number;
  changed: boolean;
  pending: boolean;
  busy: boolean;
  onConfirm: () => Promise<void> | void;
}) {
  if (useHold) {
    return (
      <HoldButton
        label={decision.confirmLabel}
        holdingLabel="Keep holding to confirm"
        pendingLabel="Executing…"
        variant="bayer"
        durationMs={holdDurationMs}
        tone={decision.destructive ? "danger" : "brand"}
        disabled={!decision.available || changed || pending}
        onConfirm={onConfirm}
      />
    );
  }
  return (
    <Button
      tone={decision.destructive ? "danger" : "brand"}
      pending={busy}
      disabled={!decision.available || changed}
      onClick={() => {
        void onConfirm();
      }}
    >
      {decision.confirmLabel}
    </Button>
  );
}

export function ConfirmDialog({
  decision,
  open,
  onOpenChange,
  onConfirm,
  pending = false,
  autoClose = true,
  commitment,
  holdDurationMs = 1200,
  confirmAction,
  children,
}: {
  decision: Decision;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (original: DecisionRef) => unknown;
  pending?: boolean;
  autoClose?: boolean;
  commitment?: "click" | "hold";
  holdDurationMs?: number;
  confirmAction?: ReactNode;
  children?: ReactNode;
}) {
  const sent = useRef(false);
  const mountedRef = useRef(true);
  const sessionRef = useRef(0);
  const [opened, setOpened] = useState<DecisionRef | null>(() =>
    open ? { id: decision.id, revision: decision.revision } : null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [syncConfirmTick, setSyncConfirmTick] = useState(0);
  const [commitError, setCommitError] = useState<string | null>(null);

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

  const changed =
    opened !== null && (opened.id !== decision.id || opened.revision !== decision.revision);
  const useHold =
    commitment === "hold" ||
    (commitment === undefined && decision.reversibility === "irreversible");
  const busy = pending || submitting;

  function executeConfirm(): Promise<void> | void {
    if (
      busy ||
      sent.current ||
      !decision.available ||
      !opened ||
      opened.id !== decision.id ||
      opened.revision !== decision.revision
    ) {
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
          (error: unknown) => {
            if (isCurrentAttempt()) {
              setSubmitting(false);
              sent.current = false;
              if (!useHold) setCommitError(formatConfirmError(error));
            }
            if (useHold) throw error;
          },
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

  return (
    <SDKAlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && busy) return;
        onOpenChange(nextOpen);
      }}
    >
      <AlertDialogBackdrop className="yg-dialog-backdrop" />
      <AlertDialogContent
        className="yg-dialog yg-alert-dialog"
        render={(props, state) => (
          <div {...props} aria-hidden={!state.open || undefined} inert={!state.open} />
        )}
      >
        <InkArrival active={open} className="yg-modal-header">
          <AlertDialogTitle className="yg-heading">{decision.title}</AlertDialogTitle>
        </InkArrival>
        {decision.consequence && (
          <AlertDialogDescription className="yg-help">
            {decision.consequence}
          </AlertDialogDescription>
        )}
        <Stack gap={12}>
          {children}
          {changed && (
            <p className="yg-error" role="status">
              This decision changed. Close and review it again.
            </p>
          )}
          {commitError && !useHold && (
            <p className="yg-error" role="alert">
              {commitError}
            </p>
          )}
          <ButtonGroup label="Decision" justify="end">
            <AlertDialogClose render={<Button emphasis="quiet" disabled={busy} />}>
              {words["action.cancel"]}
            </AlertDialogClose>
            {confirmAction ?? (
              <ConfirmDialogSubmit
                decision={decision}
                useHold={useHold}
                holdDurationMs={holdDurationMs}
                changed={changed}
                pending={pending}
                busy={busy}
                onConfirm={executeConfirm}
              />
            )}
          </ButtonGroup>
        </Stack>
      </AlertDialogContent>
    </SDKAlertDialog>
  );
}

export interface ReceiptFact {
  id: string;
  label: string;
  value: ReactNode;
}

export interface ReceiptRecord {
  id: string;
  state: "pending" | "confirmed" | "failed" | "unknown";
  description: ReactNode;
  source?: string;
  asOf?: string;
  revision?: string;
  facts?: readonly ReceiptFact[];
  unavailable?: string;
}

const RECEIPT_META: Record<
  ReceiptRecord["state"],
  { title: string; glyph: KineticGlyphVariant; tone: KineticGlyphTone }
> = {
  pending: { title: "Awaiting confirmation", glyph: "asterisk", tone: "brand" },
  confirmed: { title: "Confirmed", glyph: "equals", tone: "neutral" },
  failed: { title: "Request failed", glyph: "cross", tone: "danger" },
  unknown: { title: words["state.unknown"], glyph: "minus", tone: "warning" },
};

export function Receipt({
  record,
  onLookup,
  pending = false,
}: {
  record: ReceiptRecord;
  onLookup?: (originalId: string) => void;
  pending?: boolean;
}) {
  const meta = RECEIPT_META[record.state];
  const provenanceParts = [
    record.source,
    record.revision ? `rev ${record.revision}` : undefined,
    record.asOf,
  ].filter(Boolean);

  return (
    <Stack className="yg-receipt" gap={8}>
      <div className="yg-receipt-head">
        <span className="yg-receipt-title-row">
          <KineticGlyph variant={meta.glyph} size={12} tone={meta.tone} />
          <Heading level={5}>{meta.title}</Heading>
        </span>
        <span className="yg-receipt-id-row">
          <span className="yg-meta">Request {record.id}</span>
          <CopyButton
            value={record.id}
            size="compact"
            presentation="quiet"
            label="Copy ID"
            copiedLabel="Copied"
          />
        </span>
      </div>
      {typeof record.description === "string" ? (
        <InkArrival active key={record.description}>
          {record.description}
        </InkArrival>
      ) : (
        <div>{record.description}</div>
      )}
      {record.facts && record.facts.length > 0 && (
        <dl className="yg-receipt-facts">
          {record.facts.map((fact) => (
            <div key={fact.id}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {provenanceParts.length > 0 && <span className="yg-meta">{provenanceParts.join(" · ")}</span>}
      {(record.state === "unknown" || record.unavailable) && (
        <HonestRealityTray
          title="Outcome not yet verified"
          reason={
            record.unavailable ??
            "The upstream service has not returned a final receipt. Look up the original request before retrying."
          }
          tone="stale"
          retryLabel={words["action.lookup-original"]}
          pending={pending}
          onRetry={onLookup ? () => onLookup(record.id) : undefined}
        />
      )}
      {onLookup &&
        record.state !== "unknown" &&
        record.state !== "confirmed" &&
        !record.unavailable && (
          <div>
            <Button emphasis="soft" pending={pending} onClick={() => onLookup(record.id)}>
              {words["action.lookup-original"]}
            </Button>
          </div>
        )}
    </Stack>
  );
}
