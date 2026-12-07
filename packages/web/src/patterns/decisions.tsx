"use client";
import { words } from "../foundation/words.js";
import { useEffect, useRef, type ReactNode } from "react";
import {
  AlertDialog as SDKAlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@ui-sdk/react/alert-dialog";
import { Button, ButtonGroup } from "../controls/actions.js";
import { Stack, Heading } from "../foundation/foundation.js";

export interface Decision {
  id: string;
  revision: string;
  title: string;
  consequence: string;
  confirmLabel: string;
  available: boolean;
  destructive?: boolean;
}

export interface DecisionRef {
  id: string;
  revision: string;
}

export function ConfirmDialog({
  decision,
  open,
  onOpenChange,
  onConfirm,
  pending = false,
  autoClose = true,
  confirmAction,
  children,
}: {
  decision: Decision;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (original: DecisionRef) => void | Promise<unknown>;
  pending?: boolean;
  autoClose?: boolean;
  confirmAction?: ReactNode;
  children?: ReactNode;
}) {
  const sent = useRef(false);
  const prevPending = useRef(pending);
  const opened = useRef<DecisionRef | null>(null);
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

  const changed =
    opened.current &&
    (opened.current.id !== decision.id || opened.current.revision !== decision.revision);

  return (
    <SDKAlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogBackdrop className="yg-dialog-backdrop" />
      <AlertDialogContent
        className="yg-dialog yg-alert-dialog"
        render={(props, state) => (
          <div
            {...props}
            aria-hidden={!state.open || undefined}
            inert={!state.open}
          />
        )}
      >
        <div className="yg-modal-header">
          <AlertDialogTitle className="yg-heading">{decision.title}</AlertDialogTitle>
        </div>
        {decision.consequence && (
          <AlertDialogDescription className="yg-help">{decision.consequence}</AlertDialogDescription>
        )}
        <Stack gap={12}>
          {children}
          {changed && (
            <p className="yg-error" role="status">
              This decision changed. Close and review it again.
            </p>
          )}
          <ButtonGroup label="Decision" justify="end">
            <AlertDialogClose render={<Button emphasis="quiet" disabled={pending} />}>
              {words["action.cancel"]}
            </AlertDialogClose>
            {confirmAction ?? (
              <Button
                tone={decision.destructive ? "danger" : "brand"}
                pending={pending}
                disabled={!decision.available || !!changed}
                onClick={() => {
                  if (
                    pending ||
                    sent.current ||
                    !decision.available ||
                    !opened.current ||
                    opened.current.id !== decision.id ||
                    opened.current.revision !== decision.revision
                  ) {
                    return;
                  }
                  sent.current = true;
                  if (autoClose) onOpenChange(false);
                  try {
                    const result = onConfirm({ ...opened.current });
                    if (
                      !autoClose &&
                      result &&
                      typeof (result as PromiseLike<unknown>).then === "function"
                    ) {
                      void Promise.resolve(result).then(
                        () => {
                          sent.current = false;
                        },
                        () => {
                          sent.current = false;
                        },
                      );
                    }
                  } catch (error) {
                    if (!autoClose) sent.current = false;
                    throw error;
                  }
                }}
              >
                {decision.confirmLabel}
              </Button>
            )}
          </ButtonGroup>
        </Stack>
      </AlertDialogContent>
    </SDKAlertDialog>
  );
}

export interface ReceiptRecord {
  id: string;
  state: "pending" | "confirmed" | "failed" | "unknown";
  description: ReactNode;
}

export function Receipt({
  record,
  onLookup,
  pending = false,
}: {
  record: ReceiptRecord;
  onLookup?: (originalId: string) => void;
  pending?: boolean;
}) {
  const titles = {
    pending: "Awaiting confirmation",
    confirmed: "Confirmed",
    failed: "Request failed",
    unknown: words["state.unknown"],
  };
  return (
    <Stack className="yg-receipt" gap={8}>
      <Heading level={5}>{titles[record.state]}</Heading>
      <span className="yg-meta">Request {record.id}</span>
      <div>{record.description}</div>
      {onLookup && (
        <div>
          <Button emphasis="soft" pending={pending} onClick={() => onLookup(record.id)}>
            {words["action.lookup-original"]}
          </Button>
        </div>
      )}
    </Stack>
  );
}
