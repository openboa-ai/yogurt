import { Button, Heading, Icon, SegmentedControl, Select, Text, Yogurt } from "@openboa/yogurt";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

const options = [
  { id: "overview", label: "Overview" },
  { id: "activity", label: "Activity" },
  { id: "files", label: "Files" },
] as const;
type SegmentId = (typeof options)[number]["id"];

const summaries = {
  overview: "12 open items",
  activity: "4 recent updates",
  files: "8 shared files",
};

const appearanceOptions = [
  { id: "auto", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
] as const;

const workspaces = [
  { id: "studio", label: "Studio" },
  { id: "workshop", label: "Workshop" },
  { id: "library", label: "Library" },
];

function Compare({
  id,
  title,
  instruction,
  action,
  children,
}: {
  id: string;
  title: string;
  instruction: string;
  action?: ReactNode;
  children: (candidate: boolean) => ReactNode;
}) {
  return (
    <section className="motion-scene" aria-labelledby={id}>
      <div className="motion-scene-heading">
        <div>
          <Heading id={id} level={2}>
            {title}
          </Heading>
          <Text variant="help">{instruction}</Text>
        </div>
        {action}
      </div>
      <div className="motion-pair">
        {[false, true].map((candidate) => (
          <fieldset
            className="motion-example"
            key={String(candidate)}
            data-motion-candidate={candidate || undefined}
            data-motion-baseline={!candidate || undefined}
            aria-label={candidate ? "Candidate" : "Current"}
          >
            <span className="motion-variant">{candidate ? "Candidate" : "Current"}</span>
            {children(candidate)}
          </fieldset>
        ))}
      </div>
    </section>
  );
}

function saveButtonLabel(candidate: boolean, state: string): string {
  if (!candidate) return "Save changes";
  if (state === "success") return "Saved";
  if (state === "failure") return "Try again";
  return "Save changes";
}

function saveStatusText(state: string): string {
  if (state === "pending") return "Saving…";
  if (state === "success") return "Changes saved";
  if (state === "failure") return "Couldn’t save";
  return "";
}

function SaveExample({ candidate }: { candidate: boolean }) {
  const [outcome, setOutcome] = useState("success");
  const [state, setState] = useState("idle");
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timeout.current), []);

  function save() {
    setState("pending");
    timeout.current = setTimeout(() => setState(outcome), 650);
  }

  const showCandidateResult = candidate && (state === "success" || state === "failure");

  return (
    <div className="motion-control-stack">
      <Select
        label="Simulated result"
        value={outcome}
        onValueChange={setOutcome}
        options={[
          { id: "success", label: "Success" },
          { id: "failure", label: "Failure" },
        ]}
      />
      <div className="motion-save-row">
        <Button
          className={candidate ? "motion-press" : undefined}
          pending={state === "pending"}
          onClick={save}
          aria-label={saveButtonLabel(candidate, state)}
          data-result={state}
        >
          {showCandidateResult ? (
            <span className="motion-button-result" key={state}>
              <Icon name={state === "success" ? "check" : "close"} />
              {state === "success" ? "Saved" : "Try again"}
            </span>
          ) : (
            "Save changes"
          )}
        </Button>
        <span
          role="status"
          data-result={state}
          className={candidate ? "motion-visually-hidden" : "motion-result"}
        >
          {saveStatusText(state)}
        </span>
      </div>
    </div>
  );
}

function SegmentExample({ replay }: { replay: number }) {
  const [value, setValue] = useState<SegmentId>(options[0].id);
  useEffect(() => {
    if (!replay) return;
    setValue("overview");
    const first = setTimeout(() => setValue("files"), 240);
    const second = setTimeout(() => setValue("activity"), 300);
    return () => {
      clearTimeout(first);
      clearTimeout(second);
    };
  }, [replay]);

  return (
    <div className="motion-control-stack">
      <SegmentedControl
        label="Workspace view"
        options={[...options]}
        value={value}
        onValueChange={(next) => {
          const matched = options.find((option) => option.id === next);
          if (matched) setValue(matched.id);
        }}
      />
      <div data-segment-result={value} className="motion-segment-panel">
        <Text key={value} variant="help">
          {summaries[value]}
        </Text>
      </div>
    </div>
  );
}

type Appearance = "light" | "dark" | "auto";
export function MotionComparison({
  embedded = false,
  guideAppearance,
}: {
  embedded?: boolean;
  guideAppearance?: "light" | "dark";
}) {
  const [appearance, setAppearance] = useState<Appearance>("auto");
  const [replay, setReplay] = useState(0);

  return (
    <Yogurt
      className="motion-comparison-theme"
      appearance={appearance === "auto" ? (guideAppearance ?? "auto") : appearance}
    >
      <main className="motion-comparison">
        <header className="motion-heading">
          <div>
            {!embedded && (
              <nav className="motion-links" aria-label="Yogurt">
                <a className="motion-home" href="index.html">
                  Yogurt
                </a>
                <a className="motion-home" href="components.html">
                  Component library
                </a>
                <a className="motion-home" href="agents.html">
                  Agent motion
                </a>
              </nav>
            )}
            <Heading level={1}>Component motion</Heading>
            <Text>Try the same interaction in both versions.</Text>
          </div>
          <SegmentedControl
            label="Appearance"
            value={appearance}
            onValueChange={(next) => {
              const matched = appearanceOptions.find((option) => option.id === next);
              if (matched) setAppearance(matched.id);
            }}
            options={[...appearanceOptions]}
          />
        </header>
        <Compare
          id="button"
          title="Button"
          instruction="Press and release. Choose a failure result to check recovery."
        >
          {(candidate) => <SaveExample candidate={candidate} />}
        </Compare>
        <Compare
          id="select"
          title="Select"
          instruction="Open and choose a workspace. Picker motion uses browser support."
        >
          {() => <Select label="Workspace" options={workspaces} defaultValue="studio" />}
        </Compare>
        <Compare
          id="segmented-control"
          title="Segmented control"
          instruction="Switch views quickly, or replay the same sequence in both."
          action={
            <Button emphasis="soft" size="compact" onClick={() => setReplay((count) => count + 1)}>
              Replay a quick reversal
            </Button>
          }
        >
          {() => <SegmentExample replay={replay} />}
        </Compare>
      </main>
    </Yogurt>
  );
}

const host = document.getElementById("yogurt-motion-comparison");
if (host) createRoot(host).render(<MotionComparison />);
