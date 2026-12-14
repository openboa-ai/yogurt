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
  type Tone,
} from "@openboa/yogurt";
import { useState } from "react";

const RESULT_TONES: Record<
  "pending" | "held" | "approved" | "rejected" | "destructive",
  Exclude<Tone, "accent">
> = {
  approved: "success",
  held: "warning",
  rejected: "danger",
  pending: "neutral",
  destructive: "danger",
};

export function DecisionReview({
  title,
  facts,
  observation,
  decision,
  onConfirm,
  onHold,
  onLookup,
  pending = false,
  result,
  receipt,
  state,
}: {
  title: string;
  facts: Fact[];
  observation: Observation;
  decision: Decision;
  onConfirm: (original: DecisionRef) => void | Promise<void>;
  onHold?: () => void;
  onLookup?: (originalId: string) => void;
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
      headerAction={result ? <Status tone={RESULT_TONES[cardState]}>{result}</Status> : undefined}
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
      {receipt && <Receipt record={receipt} onLookup={onLookup} pending={pending} />}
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
