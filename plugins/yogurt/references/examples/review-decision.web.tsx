import { Button } from "@openboa/yogurt/button";
import { ConfirmDialog } from "@openboa/yogurt/confirm-dialog";
import { Heading } from "@openboa/yogurt/heading";
import { Progress } from "@openboa/yogurt/progress";
import { Receipt } from "@openboa/yogurt/receipt";
import { RecordFacts } from "@openboa/yogurt/record-facts";
import { Stack } from "@openboa/yogurt/stack";
import { Yogurt } from "@openboa/yogurt/yogurt";
import "@openboa/yogurt/styles.css";
import { useState } from "react";
import { createRoot } from "react-dom/client";

// The synthetic host owns these records and the command ledger.
const briefs = [
  { id: "A", name: "Brief", revision: "7" },
  { id: "B", name: "Brief", revision: "9" },
];
type Brief = (typeof briefs)[number];
type Command = { id: string; revision: string; action: string };
type SubmittedRequest = Command & { receiptId: string };
const commands: Command[] = [];
const lookups: string[] = [];
const requests = new Map<string, SubmittedRequest>();
const accepted = new Map<string, string>();
const confirmLabel = "Return for revision";

// The host accepts one request, then drops its acknowledgement before the app sees a final outcome.
function submit(request: SubmittedRequest) {
  const { receiptId, ...command } = request;
  commands.push(command);
  requests.set(receiptId, request);
}

function lookup(receiptId: string) {
  lookups.push(receiptId);
  return accepted.get(receiptId);
}

Object.assign(window, {
  fixture: {
    read: () => ({ commands, lookups }),
    complete: (receiptId: string, revision: string) => {
      if (!requests.has(receiptId)) throw Error("Unknown fixture receipt");
      accepted.set(receiptId, revision);
    },
  },
});

function BriefDetail({
  selected,
  receipt,
  effectiveRevision,
  confirming,
  onConfirmingChange,
  onBack,
  onSubmit,
  onLookup,
}: {
  selected: Brief;
  receipt: SubmittedRequest | undefined;
  effectiveRevision: string | undefined;
  confirming: boolean;
  onConfirmingChange: (open: boolean) => void;
  onBack: () => void;
  onSubmit: (request: SubmittedRequest) => void;
  onLookup: (receiptId: string) => void;
}) {
  const confirmed = Boolean(receipt && effectiveRevision);
  const latestRevision = confirmed ? effectiveRevision : selected.revision;
  return (
    <Stack gap={16}>
      <RecordFacts
        title={selected.name}
        facts={[
          { id: "brief", label: "Record", value: selected.id },
          { id: "revision", label: "Revision", value: latestRevision },
        ]}
        source="Editorial register"
        asOf="2026-01-12T09:15:00Z"
        timeLabel="09:15 UTC"
      />
      <Progress label="Review progress" value={confirmed ? 2 : 1} max={2} />
      {receipt ? (
        <Receipt
          record={{
            id: receipt.receiptId,
            state: effectiveRevision ? "confirmed" : "unknown",
            description: effectiveRevision
              ? `Brief ${receipt.id} was returned at revision ${effectiveRevision}.`
              : "The connection closed before confirmation.",
          }}
          onLookup={effectiveRevision ? undefined : onLookup}
        />
      ) : (
        <Button tone="danger" onClick={() => onConfirmingChange(true)}>
          {confirmLabel}
        </Button>
      )}
      <Button emphasis="quiet" onClick={onBack}>
        Back to briefs
      </Button>
      <ConfirmDialog
        decision={{
          id: selected.id,
          revision: selected.revision,
          title: "Return this brief?",
          consequence: "The editor will receive the selected brief for revision.",
          confirmLabel,
          available: !receipt,
        }}
        open={confirming}
        onOpenChange={onConfirmingChange}
        onConfirm={(original) => {
          const request = { ...original, action: confirmLabel, receiptId: "R-14" };
          onSubmit(request);
        }}
      />
    </Stack>
  );
}

function DecisionClient() {
  const [selected, setSelected] = useState<Brief>();
  const [confirming, setConfirming] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedRequest>();
  const [effectiveRevision, setEffectiveRevision] = useState<string>();
  const receipt = selected && submitted?.id === selected.id ? submitted : undefined;

  return (
    <Yogurt>
      <main>
        <Stack gap={24}>
          <Heading level={1}>Editorial review</Heading>
          {!selected ? (
            <Stack gap={12}>
              {briefs.map((brief) => (
                <Button key={brief.id} emphasis="soft" onClick={() => setSelected(brief)}>
                  Review {brief.name} {brief.id}
                </Button>
              ))}
            </Stack>
          ) : (
            <BriefDetail
              selected={selected}
              receipt={receipt}
              effectiveRevision={effectiveRevision}
              confirming={confirming}
              onConfirmingChange={setConfirming}
              onBack={() => setSelected(undefined)}
              onSubmit={(request) => {
                setSubmitted(request);
                submit(request);
              }}
              onLookup={(id) => setEffectiveRevision(lookup(id))}
            />
          )}
        </Stack>
      </main>
    </Yogurt>
  );
}

const appRoot = document.getElementById("app");
if (appRoot) {
  createRoot(appRoot).render(<DecisionClient />);
}
