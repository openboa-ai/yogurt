import { Button, Disclosure, FileDrop, Meter, Progress, Select, Text } from "@openboa/yogurt";
import { MentionPicker, StreamingReply, TaskList } from "@openboa/yogurt/agent-kit";
import { useEffect, useRef, useState } from "react";

const people = [
  { id: "kai", label: "Kai" },
  { id: "sol", label: "Sol" },
  { id: "morgan", label: "Morgan" },
];

const steps = [
  { id: "read", label: "Read the brief", detail: "Gather the source notes." },
  { id: "draft", label: "Draft the update", detail: "Prepare the next revision." },
  { id: "handoff", label: "Ask for review", detail: "Wait for a person to respond." },
];

export function MeterExample() {
  const [used, setUsed] = useState(64);
  const [cleanup, setCleanup] = useState<"idle" | "pending" | "success">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  function freeSpace() {
    if (used <= 34 || cleanup === "pending") return;
    setCleanup("pending");
    timer.current = setTimeout(() => {
      setUsed((value) => Math.max(34, value - 12));
      setCleanup("success");
      timer.current = setTimeout(() => setCleanup("idle"), 1600);
    }, 900);
  }
  return (
    <div className="motion-sample-stack">
      <Meter
        label="Workspace storage"
        used={used}
        capacity={100}
        unit="GB"
        categories={[
          {
            id: "files",
            label: "Source files",
            amount: used - 34,
            detail: (
              <>
                <span>Review attachments</span>
                <Button emphasis="soft" status={cleanup} onClick={freeSpace}>
                  {cleanup === "pending"
                    ? "Freeing…"
                    : cleanup === "success"
                      ? "Space freed"
                      : "Free up space"}
                </Button>
              </>
            ),
          },
          {
            id: "exports",
            label: "Exports",
            amount: 22,
            detail: <span>Saved review exports</span>,
          },
          {
            id: "notes",
            label: "Workspace notes",
            amount: 12,
            detail: <span>Notes and decision history</span>,
          },
        ]}
      />
      <div className="motion-sample-actions">
        <Button emphasis="soft" onClick={() => setUsed((value) => Math.min(100, value + 12))}>
          Add files
        </Button>
        <Button
          emphasis="quiet"
          onClick={() => {
            clearTimeout(timer.current);
            setCleanup("idle");
            setUsed(64);
          }}
        >
          Reset
        </Button>
      </div>
    </div>
  );
}

export function MentionExample() {
  const [value, setValue] = useState("");
  return <MentionPicker label="Write a note" people={people} value={value} onChange={setValue} />;
}

export function FilesExample() {
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  function prepare(next: File[]) {
    clearInterval(timer.current);
    setFiles(next);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      return;
    }
    setProgress(0);
    const start = performance.now();
    timer.current = setInterval(() => {
      const fraction = Math.min(1, (performance.now() - start) / 2100);
      const paced =
        fraction < 0.35
          ? fraction * 1.4
          : fraction < 0.6
            ? 0.49 + (fraction - 0.35) * 0.4
            : 0.59 + (fraction - 0.6) * 1.025;
      setProgress(fraction === 1 ? 1 : Math.min(0.99, paced));
      if (fraction === 1) clearInterval(timer.current);
    }, 30);
  }
  return (
    <div className="motion-sample-stack">
      <FileDrop
        label="Attach files"
        onFiles={prepare}
        progress={progress}
        multiple
        accept=".txt,.png,application/pdf"
      />
      {files.length > 0 && (
        <Text variant="help" role="status">
          {files.map((file) => file.name).join(", ")}
        </Text>
      )}
    </div>
  );
}

const answer =
  "The brief is ready to review. I found two decisions to confirm before publishing the next revision.";

const replyWords = answer.match(/\S+\s*/g) ?? [];

export function ConversationExample() {
  const [reply, setReply] = useState("");
  const [active, setActive] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function stop() {
    clearTimeout(timer.current);
    setActive(false);
  }
  function run() {
    clearTimeout(timer.current);
    setReply("");
    setActive(true);
    let next = 0;
    const word = () => {
      const chunk = replyWords[next++];
      setReply((previous) => previous + chunk);
      if (next === replyWords.length) stop();
      else timer.current = setTimeout(word, 70);
    };
    timer.current = setTimeout(word, 600);
  }

  return (
    <div className="motion-sample-stack">
      <div className="motion-sample-actions">
        <Button emphasis="soft" onClick={run} disabled={active}>
          Stream a reply
        </Button>
        <Button emphasis="quiet" onClick={stop} disabled={!active}>
          Stop
        </Button>
      </div>
      {(reply || active) && <StreamingReply value={reply} active={active} />}
    </div>
  );
}

export function StepExample({ agent }: { agent: boolean }) {
  const [index, setIndex] = useState(0);
  const currentStep = steps[index];
  return (
    <div className="motion-sample-stack">
      <Progress
        label={agent ? "Agent steps" : "Step progress"}
        value={index + 1}
        max={steps.length}
      />
      <Text variant="help">
        {currentStep ? `${currentStep.label} — ${currentStep.detail}` : ""}
      </Text>
      <div className="motion-sample-actions">
        <Button
          emphasis="quiet"
          disabled={index === 0}
          onClick={() => setIndex((value) => value - 1)}
        >
          Back
        </Button>
        <Button emphasis="soft" onClick={() => setIndex((value) => (value + 1) % steps.length)}>
          {index === steps.length - 1 ? "Start over" : "Next step"}
        </Button>
      </div>
    </div>
  );
}

const reviewDetails = ["2 files", "1 draft", "1 reviewer"];

function reviewStepState(index: number, active: number, failed: boolean) {
  if (index < active) return "done" as const;
  if (index === active) return failed ? ("failed" as const) : ("running" as const);
  return "queued" as const;
}

function buildReviewSubsteps(active: number) {
  return [
    {
      id: "notes",
      label: "Open the source notes",
      state: active > 0 ? ("done" as const) : ("running" as const),
    },
    {
      id: "references",
      label: "Verify the revision",
      state: active > 0 ? ("done" as const) : ("queued" as const),
    },
  ];
}

export function TaskListExample() {
  const [active, setActive] = useState(1);
  const [failed, setFailed] = useState(false);
  return (
    <div className="motion-sample-stack">
      <TaskList
        label="Review the brief"
        tasks={steps.map((step, index) => ({
          ...step,
          detail: reviewDetails[index],
          state: reviewStepState(index, active, failed),
          steps: index === 0 ? buildReviewSubsteps(active) : undefined,
        }))}
      />
      <Disclosure label="Example controls">
        <div className="motion-sample-actions">
          <Button
            emphasis="soft"
            disabled={active >= steps.length}
            onClick={() => {
              if (failed) setFailed(false);
              else setActive((index) => index + 1);
            }}
          >
            {failed ? "Retry step" : "Complete step"}
          </Button>
          <Button
            emphasis="quiet"
            disabled={failed || active >= steps.length}
            onClick={() => setFailed(true)}
          >
            Mark failed
          </Button>
          <Button
            emphasis="quiet"
            onClick={() => {
              setActive(0);
              setFailed(false);
            }}
          >
            Restart
          </Button>
        </div>
      </Disclosure>
    </div>
  );
}

export function SelectDropdownExample() {
  const [status, setStatus] = useState("active");
  return (
    <Select
      label="Work status"
      value={status}
      onValueChange={setStatus}
      options={[
        { id: "queued", label: "Queued" },
        { id: "active", label: "In progress" },
        { id: "review", label: "In review" },
        { id: "complete", label: "Complete" },
      ]}
    />
  );
}
