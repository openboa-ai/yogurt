import { Button, Icon, Inline, SegmentedControl, Select, Stack, Text } from "@openboa/yogurt";
import { useEffect, useRef, useState } from "react";
import type { PreviewId } from "../../components/component-previews";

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

const workspaces = [
  { id: "studio", label: "Studio" },
  { id: "workshop", label: "Workshop" },
  { id: "library", label: "Library" },
];

function WorkspaceChoice() {
  const [value, setValue] = useState("studio");
  return (
    <Select label="Workspace" value={value} onValueChange={setValue} options={[...workspaces]} />
  );
}

function SaveExample() {
  const [outcome, setOutcome] = useState("success");
  const [state, setState] = useState("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const label = state === "success" ? "Saved" : state === "failure" ? "Try again" : "Save changes";
  return (
    <Stack className="motion-sample-stack">
      <Select
        label="Simulated result"
        value={outcome}
        onValueChange={setOutcome}
        options={[
          { id: "success", label: "Success" },
          { id: "failure", label: "Failure" },
        ]}
      />
      <Button
        pending={state === "pending"}
        data-result={state}
        aria-label={label}
        onClick={() => {
          if (timer.current !== undefined) return;
          setState("pending");
          timer.current = setTimeout(() => {
            timer.current = undefined;
            setState(outcome);
          }, 650);
        }}
      >
        {state === "success" && <Icon name="check" />}
        {state === "failure" && <Icon name="close" />}
        {label}
      </Button>
      <Text role="status" variant="help" data-result={state}>
        {state === "failure"
          ? "Couldn’t save"
          : state === "success"
            ? "Changes saved"
            : state === "pending"
              ? "Saving…"
              : "Ready to save"}
      </Text>
    </Stack>
  );
}
function WorkspaceView() {
  const [value, setValue] = useState<SegmentId>("overview");
  return (
    <Stack className="motion-sample-stack">
      <SegmentedControl
        label="Workspace view"
        options={[...options]}
        value={value}
        onValueChange={(id) => {
          const item = options.find((item) => item.id === id);
          if (item) setValue(item.id);
        }}
      />
      <Text data-segment-result={value} variant="help">
        {summaries[value]}
      </Text>
    </Stack>
  );
}
function FormatExample() {
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  return (
    <Stack className="motion-sample-stack">
      <Inline>
        <Button emphasis="soft" aria-pressed={bold} onClick={() => setBold(!bold)}>
          Bold
        </Button>
        <Button emphasis="soft" aria-pressed={italic} onClick={() => setItalic(!italic)}>
          Italic
        </Button>
      </Inline>
      <Text>
        {bold ? (
          <strong>{italic ? <em>Review notes</em> : "Review notes"}</strong>
        ) : italic ? (
          <em>Review notes</em>
        ) : (
          "Review notes"
        )}
      </Text>
    </Stack>
  );
}

function SelectDropdownExample() {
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

export const actionPreviews = {
  "save-result": <SaveExample />,
  "workspace-view": <WorkspaceView />,
  "text-formatting": <FormatExample />,
  "workspace-choice": <WorkspaceChoice />,
  "spring-dropdown": <SelectDropdownExample />,
};

export type AdditionalPreviewId = Exclude<PreviewId, keyof typeof actionPreviews>;
export function isActionPreview(id: PreviewId): id is keyof typeof actionPreviews {
  return Object.hasOwn(actionPreviews, id);
}
