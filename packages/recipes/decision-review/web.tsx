"use client";
import {
  Button,
  ButtonGroup,
  Card,
  ConfirmDialog,
  type Decision,
  type DecisionRef,
  type Fact,
  type Observation,
  Receipt,
  type ReceiptRecord,
  RecordFacts,
  Status,
} from "@openboa/yogurt";
import { useState } from "react";

export function DecisionReview({
  title,
  facts,
  observation,
  decision,
  onConfirm,
  onHold,
  pending = false,
  result,
  receipt,
  state,
}: {
  title: string;
  facts: Fact[];
  observation: Observation;
  decision: Decision;
  onConfirm: (original: DecisionRef) => void;
  onHold?: () => void;
  pending?: boolean;
  result?: string;
  receipt?: ReceiptRecord;
  state?: "pending" | "held" | "approved" | "rejected";
}) {
  const [open, setOpen] = useState(false);
  const destructive = Boolean(decision.destructive);
  const cardState = state ?? (result ? "approved" : destructive ? "destructive" : "pending");
  return (
    <Card
      title={title}
      className="yg-decision-card"
      data-state={cardState}
      headerAction={result ? <Status tone="success">{result}</Status> : undefined}
      action={
        <ButtonGroup label="Decision actions" justify="end">
          {onHold && (
            <Button
              emphasis="soft"
              tone="neutral"
              disabled={!decision.available || pending}
              onClick={onHold}
            >
              Hold
            </Button>
          )}
          <Button
            emphasis="filled"
            tone={destructive ? "danger" : "brand"}
            disabled={!decision.available}
            pending={pending}
            onClick={() => setOpen(true)}
          >
            {decision.confirmLabel}
          </Button>
        </ButtonGroup>
      }
    >
      <RecordFacts facts={facts} {...observation} />
      {receipt && <Receipt record={receipt} pending={pending} />}
      <ConfirmDialog
        decision={decision}
        open={open}
        onOpenChange={setOpen}
        onConfirm={onConfirm}
        pending={pending}
        commitment={decision.reversibility === "irreversible" ? "hold" : "click"}
      />
    </Card>
  );
}
