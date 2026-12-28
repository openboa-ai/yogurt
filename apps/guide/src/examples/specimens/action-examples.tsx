import * as Y from "@openboa/yogurt";
import { useEffect, useRef, useState } from "react";
import samples from "../../../../../catalog/specimens/components.json";
import { SampleStatus } from "./example-data";
import { MatrixRow, SpecimenMatrix } from "./specimen-matrix";

function usePendingSave() {
  const [pending, setPending] = useState(false);
  const [note, setNote] = useState("");
  const lock = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function save() {
    if (lock.current) return;
    lock.current = true;
    setPending(true);
    setNote("");
    timer.current = setTimeout(() => {
      lock.current = false;
      setPending(false);
      setNote("View saved.");
    }, 480);
  }

  return { pending, note, setNote, save };
}

function DraftEditExample() {
  const [phase, setPhase] = useState<"suggested" | "pending" | "applied" | "restored">("suggested");
  const pending = phase === "pending";
  const applied = phase === "applied";
  const status = {
    suggested: "Sol suggests a shorter subject",
    pending: "Applying Sol’s edit…",
    applied: "Subject updated",
    restored: "Original subject restored",
  }[phase];

  useEffect(() => {
    if (!pending) return;
    // Only this local draft changes. Leaving the example cancels the simulated delay.
    const update = setTimeout(() => setPhase("applied"), 480);
    return () => clearTimeout(update);
  }, [pending]);

  return (
    <Y.Card className="draft-example">
      <Y.Grid className="draft-review">
        <Y.AgentAvatar
          agent="arch-ochre"
          size={36}
          state={pending ? "working" : applied ? "done" : "ready"}
        />
        <Y.Stack gap={2}>
          <Y.Text variant="meta">Local draft</Y.Text>
          <Y.Text role="status">{status}</Y.Text>
          <Y.CausalShutter triggerKey={Number(applied)}>
            <Y.Heading level={3}>
              {!applied && <del className="draft-cut">A quick reminder about</del>}
              <span>Friday’s demo</span>
            </Y.Heading>
          </Y.CausalShutter>
        </Y.Stack>
        <Y.Button
          className="draft-action"
          pending={pending}
          emphasis={applied ? "soft" : "filled"}
          onClick={() => setPhase(applied ? "restored" : "pending")}
        >
          {applied ? "Undo edit" : "Apply edit"}
        </Y.Button>
      </Y.Grid>
    </Y.Card>
  );
}

function ButtonVariants() {
  const { pending, note, setNote, save } = usePendingSave();
  return (
    <SpecimenMatrix>
      <MatrixRow label="Emphasis">
        <Y.ButtonGroup label="Button emphasis">
          <Y.Button pending={pending} onClick={save}>
            {samples.button.label}
          </Y.Button>
          <Y.Button emphasis="soft" onClick={() => setNote("Draft kept.")}>
            Keep as draft
          </Y.Button>
          <Y.Button emphasis="quiet" onClick={() => setNote("Changes discarded.")}>
            Discard
          </Y.Button>
        </Y.ButtonGroup>
      </MatrixRow>
      <MatrixRow label="Shape">
        <Y.ButtonGroup label="Button shapes">
          <Y.Button emphasis="soft" onClick={() => setNote("Draft opened.")}>
            Open draft
          </Y.Button>
          <Y.Button emphasis="soft" shape="pill" onClick={() => setNote("Draft kept.")}>
            Keep draft
          </Y.Button>
        </Y.ButtonGroup>
      </MatrixRow>

      <MatrixRow label="Tone">
        <Y.ButtonGroup label="Button tones">
          <Y.Button tone="brand" onClick={() => setNote("Invitation sent.")}>
            Invite member
          </Y.Button>
          <Y.Button tone="danger" onClick={() => setNote("Access removed.")}>
            Remove
          </Y.Button>
          <Y.Button tone="danger" emphasis="soft" onClick={() => setNote("Session revoked.")}>
            Revoke
          </Y.Button>
        </Y.ButtonGroup>
      </MatrixRow>
      <MatrixRow label="Disabled">
        <Y.ButtonGroup label="Disabled actions">
          <Y.Button disabled>Save view</Y.Button>
          <Y.Button emphasis="soft" disabled>
            Keep as draft
          </Y.Button>
          <Y.Button emphasis="quiet" disabled>
            Discard
          </Y.Button>
        </Y.ButtonGroup>
      </MatrixRow>
      <SampleStatus note={note} />
    </SpecimenMatrix>
  );
}

function ButtonGroupExample() {
  const { pending, note, setNote, save } = usePendingSave();
  return (
    <Y.Stack>
      <SpecimenMatrix>
        <MatrixRow label="Decision">
          <Y.ButtonGroup label="Review actions">
            <Y.Button emphasis="quiet" onClick={() => setNote("Changes discarded.")}>
              Discard
            </Y.Button>
            <Y.Button pending={pending} onClick={save}>
              {samples.button.label}
            </Y.Button>
          </Y.ButtonGroup>
        </MatrixRow>
        <MatrixRow label="Brand CTA">
          <Y.ButtonGroup label="Publish actions">
            <Y.Button emphasis="soft" onClick={() => setNote("Draft saved.")}>
              Save draft
            </Y.Button>
            <Y.Button tone="brand" onClick={() => setNote("Published.")}>
              Publish
            </Y.Button>
          </Y.ButtonGroup>
        </MatrixRow>
      </SpecimenMatrix>
      <SampleStatus note={note} />
    </Y.Stack>
  );
}

function IconButtonExample({ variation }: { variation: boolean }) {
  const [count, setCount] = useState(1);
  const [note, setNote] = useState("");
  return (
    <Y.Stack gap={8}>
      {variation ? (
        <Y.Inline gap={12}>
          <Y.IconButton
            label="Add a view"
            icon="plus"
            emphasis="soft"
            onClick={() => setCount((n) => n + 1)}
          />
        </Y.Inline>
      ) : (
        <SpecimenMatrix>
          <MatrixRow label="Emphasis">
            <Y.IconButton
              label="Add a view"
              icon="plus"
              emphasis="soft"
              onClick={() => setCount((n) => n + 1)}
            />
            <Y.IconButton
              label="Bookmark view"
              icon="bookmark"
              emphasis="filled"
              onClick={() => setNote("Bookmarked.")}
            />
            <Y.IconButton
              label="More options"
              icon="more"
              emphasis="quiet"
              onClick={() => setNote("More selected.")}
            />
          </MatrixRow>
          <MatrixRow label="Tones">
            <Y.IconButton
              label="Share view"
              icon="send"
              emphasis="filled"
              tone="brand"
              onClick={() => setNote("Shared.")}
            />
            <Y.IconButton
              label="Delete view"
              icon="close"
              emphasis="soft"
              tone="danger"
              onClick={() => setNote("Removed.")}
            />
          </MatrixRow>
          <MatrixRow label="Disabled">
            <Y.IconButton label="Disabled filled" icon="plus" emphasis="filled" disabled />
            <Y.IconButton label="Disabled soft" icon="plus" emphasis="soft" disabled />
            <Y.IconButton label="Disabled quiet" icon="plus" emphasis="quiet" disabled />
          </MatrixRow>
        </SpecimenMatrix>
      )}
      <Y.Text variant="help" role="status">
        {note || `${count} ${count === 1 ? "view" : "views"}`}
      </Y.Text>
    </Y.Stack>
  );
}

export function ActionExample({ id, variation }: { id: string; variation: boolean }) {
  if (id === "button") return variation ? <ButtonVariants /> : <DraftEditExample />;
  if (id === "button-group") return <ButtonGroupExample />;
  return <IconButtonExample variation={variation} />;
}
