import { Heading, Stack, Status, Surface, Text } from "@openboa/yogurt";
import { DecisionReview } from "@openboa/yogurt/recipes/decision-review";
import { useEffect, useRef, useState } from "react";
import { observation } from "./observation";

export function DecisionWorkflow() {
  const [outcome, setOutcome] = useState("");
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <div className="workflow-decision">
      <Stack gap={12}>
        <Text variant="meta">Release review · Revision 7</Text>
        <Heading level={2}>Return the brief for revision?</Heading>
        <Text variant="help">
          Returning the brief asks the owner to assign both outstanding items before the handoff
          resumes.
        </Text>
        <DecisionReview
          title="Decision details"
          facts={[
            { id: "owner", label: "Owner", value: "Kai" },
            { id: "scope", label: "Outstanding items", value: "2" },
          ]}
          observation={observation}
          decision={{
            id: "release",
            revision: "7",
            title: "Return the brief for revision?",
            consequence: "Kai will receive the brief with both open items.",
            confirmLabel: "Return for revision",
            available: !outcome,
          }}
          result={outcome}
          pending={pending}
          onConfirm={() => {
            if (pending || outcome || timer.current !== undefined) return;
            setPending(true);
            timer.current = window.setTimeout(() => {
              timer.current = undefined;
              setPending(false);
              if (failed) setOutcome("Brief returned to Kai. The handoff is paused.");
              else setFailed(true);
            }, 425);
          }}
        />
        {failed && !outcome && !pending && (
          <Status tone="danger">Could not return the brief. Try again.</Status>
        )}
      </Stack>
      <aside className="workflow-evidence" aria-label="Evidence">
        <Surface gap={8}>
          <Heading level={3}>Open items</Heading>
          <ol>
            <li>Assign an owner for release notes.</li>
            <li>Confirm who signs off the handoff.</li>
          </ol>
        </Surface>
      </aside>
    </div>
  );
}
