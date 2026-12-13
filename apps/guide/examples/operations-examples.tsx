import {
  Button,
  ButtonGroup,
  CausalShutter,
  Dialog,
  type RoutineRecord,
  RoutineRow,
  Select,
  Stack,
  Status,
  Text,
  WorkEvent,
} from "@openboa/yogurt";
import { useState } from "react";
import {
  AttentionInbox,
  type AttentionItem,
  type AttentionReceipt,
} from "../../../packages/recipes/attention-inbox/web";
import {
  type CapabilityRecord,
  OperationsLibrary,
} from "../../../packages/recipes/operations-library/web";

const initialRoutines: RoutineRecord[] = [
  {
    id: "digest",
    title: "Workspace digest",
    cadence: "Weekdays at 09:30",
    nextRun: "Monday, 09:30",
    lastRun: "Ready at 09:32",
    state: "scheduled",
  },
  {
    id: "check",
    title: "Review the intake queue",
    cadence: "Friday at 14:00",
    lastRun: "Team drive access expired",
    state: "failed",
    canRun: false,
  },
];

const skills: CapabilityRecord[] = [
  {
    id: "summarize",
    title: "Summarize a release",
    detail: "Produce a digest from approved notes.",
    state: "ready",
  },
  {
    id: "archive",
    title: "Archive old records",
    detail: "Only project owners can use it.",
    state: "restricted",
  },
];
const connections: CapabilityRecord[] = [
  { id: "calendar", title: "Calendar", detail: "Workspace scheduling", state: "connected" },
  {
    id: "drive",
    title: "Team drive",
    detail: "The intake review needs read access to the project notes folder.",
    state: "disconnected",
  },
];
const initialItems: AttentionItem[] = [
  {
    id: "release",
    title: "Release note drafted",
    detail: "Kai removed the unverified launch date. Revision 7 is ready for the release team.",
    kind: "review",
    time: "09:42",
    dateTime: "2026-11-20T09:42:00Z",
    state: "waiting",
    unread: true,
    attention: true,
    review: {
      revision: "7",
      consequence:
        "Share revision 7 without a launch date in the team’s release folder. The public page stays unchanged. Cancel to keep the draft private.",
      available: true,
      confirmLabel: "Approve draft",
    },
  },
  {
    id: "handoff",
    title: "Sol has the handoff",
    detail: "Sol took over the two open checks for the release date and support coverage.",
    kind: "handoff",
    time: "09:13",
    dateTime: "2026-11-20T09:13:00Z",
    state: "done",
    unread: true,
    attention: false,
  },
  {
    id: "review-summary",
    title: "Weekly review summary",
    detail: "Six decisions recorded. Two checks remain open.",
    kind: "artifact",
    time: "Nov 19",
    dateTime: "2026-11-19",
    state: "ready",
    unread: false,
    attention: false,
  },
];

type Inspection = {
  title: string;
  detail: string;
};

export function OperationsExample({ id }: { id: string }) {
  const [routines, setRoutines] = useState(initialRoutines);
  const [attention, setAttention] = useState(initialItems);
  const [receipts, setReceipts] = useState<Record<string, AttentionReceipt>>({});
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [showOutput, setShowOutput] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [cadence, setCadence] = useState("");
  const [result, setResult] = useState("");

  function runRoutine(routineId: string) {
    const routine = routines.find((item) => item.id === routineId);
    if (!routine || routine.state === "running" || routine.canRun === false) return;
    setRoutines((current) =>
      current.map((item) =>
        item.id === routineId
          ? { ...item, state: "running", nextRun: undefined, lastRun: "Started in this preview" }
          : item,
      ),
    );
    setResult(`${routine.title} started in this preview.`);
  }
  function editRoutine(routineId: string) {
    const routine = routines.find((item) => item.id === routineId);
    if (!routine) return;
    setEditing(routineId);
    setCadence(routine.cadence);
    setResult("");
  }
  function saveCadence() {
    setRoutines((current) =>
      current.map((item) =>
        item.id === editing ? { ...item, cadence, nextRun: undefined } : item,
      ),
    );
    setEditing(null);
    setResult("Schedule updated in this preview.");
  }
  function inspect(group: "routines" | "skills" | "connections", key: string) {
    if (group === "routines") {
      const routine = routines.find((item) => item.id === key);
      if (routine)
        setInspection({
          title: routine.title,
          detail: [
            routine.cadence,
            routine.nextRun && `Next run ${routine.nextRun}`,
            routine.lastRun && `Latest run · ${routine.lastRun}`,
            routine.canRun === false &&
              "The workspace owner must reconnect Team drive before the queue can be read.",
          ]
            .filter(Boolean)
            .join(" · "),
        });
      return;
    }
    const item = (group === "skills" ? skills : connections).find((entry) => entry.id === key);
    if (item) setInspection({ title: item.title, detail: item.detail });
  }

  const sampleEvent = initialItems.find((item) => item.id === "review-summary");
  if (id === "work-event" && sampleEvent) {
    return (
      <Stack gap={12}>
        <WorkEvent
          variant="log"
          actor={{ name: "Kai" }}
          event={sampleEvent}
          onOpen={() => setShowOutput(true)}
        />
        <Dialog title={sampleEvent.title} open={showOutput} onOpenChange={setShowOutput}>
          <Stack gap={8}>
            <Text>Sol verified the copy and distribution list.</Text>
            <Text>The launch date and support lead still need confirmation.</Text>
            <Text variant="meta">Release checklist · Run 2 · Nov 19, 16:04 UTC</Text>
          </Stack>
        </Dialog>
      </Stack>
    );
  }
  if (id === "attention-inbox") {
    return (
      <AttentionInbox
        items={attention}
        receipts={receipts}
        onMarkRead={(itemId) =>
          setAttention((items) =>
            items.map((item) => (item.id === itemId ? { ...item, unread: false } : item)),
          )
        }
        onReview={({ id: itemId, revision }) => {
          const item = attention.find((entry) => entry.id === itemId);
          if (!item?.review?.available || item.review.revision !== revision || receipts[itemId]) {
            return;
          }
          setReceipts((current) => ({
            ...current,
            [itemId]: {
              id: itemId,
              revision,
              state: "confirmed",
              description: "Draft approved in this preview.",
              source: "Team release folder",
            },
          }));
          setAttention((items) =>
            items.map((item) =>
              item.id === itemId
                ? {
                    ...item,
                    attention: false,
                    unread: false,
                    state: "done",
                    detail: "The team copy omits the launch date. The public page is unchanged.",
                  }
                : item,
            ),
          );
        }}
      />
    );
  }
  const cadences = [
    ...new Set(
      [cadence, "Weekdays at 09:30", "Friday at 14:00", "Monday at 10:00"].filter(Boolean),
    ),
  ];
  const firstRoutine = routines[0];
  return (
    <Stack gap={12}>
      {id === "routine-row" && firstRoutine ? (
        <RoutineRow
          routine={firstRoutine}
          onInspect={(key) => inspect("routines", key)}
          onEdit={editRoutine}
          onRun={runRoutine}
        />
      ) : (
        <OperationsLibrary
          routines={routines}
          skills={skills}
          connections={connections}
          onInspect={inspect}
          onEditRoutine={editRoutine}
          onRunRoutine={runRoutine}
        />
      )}
      <CausalShutter triggerKey={result}>{result && <Status>{result}</Status>}</CausalShutter>
      {editing && (
        <Dialog
          title="Edit schedule"
          open
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
        >
          <Stack gap={12}>
            <Text variant="label">{routines.find((routine) => routine.id === editing)?.title}</Text>
            <Text variant="help">Only future runs in this preview use the new schedule.</Text>
            <Select
              label="Run schedule"
              value={cadence}
              onValueChange={setCadence}
              options={cadences.map((schedule) => ({ id: schedule, label: schedule }))}
            />
            <ButtonGroup label="Schedule actions">
              <Button emphasis="quiet" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button onClick={saveCadence}>Save schedule</Button>
            </ButtonGroup>
          </Stack>
        </Dialog>
      )}
      {inspection && (
        <Dialog
          title={inspection.title}
          open
          onOpenChange={(open) => {
            if (!open) setInspection(null);
          }}
        >
          <Text>{inspection.detail}</Text>
        </Dialog>
      )}
    </Stack>
  );
}
