import * as Y from "@openboa/yogurt";
import { useState } from "react";
import samples from "../../../../../catalog/specimens/components.json";
import { MatrixRow, SpecimenMatrix } from "./specimen-matrix";

function BadgeExample({ variation }: { variation: boolean }) {
  if (variation) {
    return (
      <Y.Inline>
        <Y.Badge tone="neutral" variant="outline">
          Draft
        </Y.Badge>
        <Y.Badge tone="success" variant="outline">
          Saved
        </Y.Badge>
        <Y.Badge tone="warning" variant="outline">
          Pending
        </Y.Badge>
        <Y.Badge tone="danger" variant="outline">
          Blocked
        </Y.Badge>
        <Y.Badge tone="accent" variant="outline">
          Shared
        </Y.Badge>
      </Y.Inline>
    );
  }
  return (
    <SpecimenMatrix>
      <MatrixRow label="Soft">
        <Y.Badge tone="neutral">Draft</Y.Badge>
        <Y.Badge tone="success">Saved</Y.Badge>
        <Y.Badge tone="warning">Pending</Y.Badge>
        <Y.Badge tone="danger">Blocked</Y.Badge>
        <Y.Badge tone="accent">Shared</Y.Badge>
      </MatrixRow>
      <MatrixRow label="Outline">
        <Y.Badge tone="neutral" variant="outline">
          Owner
        </Y.Badge>
        <Y.Badge tone="success" variant="outline">
          Ready
        </Y.Badge>
        <Y.Badge tone="warning" variant="outline">
          Review
        </Y.Badge>
        <Y.Badge tone="danger" variant="outline">
          Failed
        </Y.Badge>
        <Y.Badge tone="accent" variant="outline">
          Pinned
        </Y.Badge>
      </MatrixRow>
    </SpecimenMatrix>
  );
}

function ProgressExample() {
  const [count, setCount] = useState(1);
  return (
    <SpecimenMatrix>
      <MatrixRow label="Interactive" stack>
        <Y.Progress label={samples.progress.label} value={count} max={5} />
        <Y.Button emphasis="soft" onClick={() => setCount((n) => (n >= 5 ? 0 : n + 1))}>
          {count >= 5 ? samples.progress.reset : samples.progress.next}
        </Y.Button>
      </MatrixRow>
      <MatrixRow label="Complete" stack>
        <Y.Progress label="Synced" value={5} max={5} />
      </MatrixRow>
      <MatrixRow label="Segmented" stack>
        <Y.Progress
          label="Source checks"
          value={12}
          max={16}
          presentation="segmented"
          valueLabel="75%"
        />
      </MatrixRow>
      <MatrixRow label="Pending" stack>
        <Y.Progress label="Preparing export" />
      </MatrixRow>
    </SpecimenMatrix>
  );
}

export function FeedbackExample({ id, variation }: { id: string; variation: boolean }) {
  const [open, setOpen] = useState(false);

  switch (id) {
    case "badge":
      return <BadgeExample variation={variation} />;
    case "status":
      return (
        <Y.Status tone={variation ? "warning" : "success"}>
          {variation ? "Awaiting review" : "Saved"}
        </Y.Status>
      );
    case "notice":
      return (
        <Y.Notice
          tone={variation ? "warning" : "neutral"}
          title={variation ? "Review required" : "View updated"}
        >
          {variation ? "Two records need a second look." : "Your team can use the new view."}
        </Y.Notice>
      );
    case "progress":
      return <ProgressExample />;
    case "toast":
      return (
        <Y.Stack>
          <Y.Inline>
            <Y.Button emphasis="soft" onClick={() => setOpen(true)}>
              Save view
            </Y.Button>
          </Y.Inline>
          {open && <Y.Toast message="View saved." onDismiss={() => setOpen(false)} />}
        </Y.Stack>
      );
    default:
      return null;
  }
}
