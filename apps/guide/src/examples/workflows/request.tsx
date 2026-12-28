import { Button, Composer, Heading, Inline, Stack, Status, Surface, Text } from "@openboa/yogurt";
import { StreamingReply, TaskList } from "@openboa/yogurt/agent-kit";
import { useEffect, useState } from "react";

const reply = "I reviewed the release brief and found two items that need an owner before handoff.";
export function RequestWorkflow() {
  const [draft, setDraft] = useState("");
  const [request, setRequest] = useState("");
  const [state, setState] = useState<"ready" | "running" | "done" | "stopped" | "failed">("ready");
  const [length, setLength] = useState(0);
  const [missingNotes, setMissingNotes] = useState(false);

  useEffect(() => {
    if (state !== "running") return;
    const timer = window.setTimeout(() => {
      if (missingNotes) {
        setState("failed");
        return;
      }
      if (length >= reply.length) setState("done");
      else setLength(Math.min(reply.length, length + 10));
    }, 115);
    return () => window.clearTimeout(timer);
  }, [state, length, missingNotes]);

  function start(value: string, simulateMissingNotes = false) {
    if (!value.trim() || state === "running") return;
    setRequest(value.trim());
    setDraft("");
    setLength(0);
    setMissingNotes(simulateMissingNotes);
    setState("running");
  }

  return (
    <section className="workflow-conversation">
      <Surface gap={12}>
        {request ? (
          <Surface variant="recessed" className="workflow-request">
            <Text>{request}</Text>
          </Surface>
        ) : (
          <Stack gap={8}>
            <Heading level={2}>What needs a second look?</Heading>
            <Text variant="help">Try a local release review. No message leaves this page.</Text>
            <Inline>
              <Button
                emphasis="soft"
                onClick={() => setDraft("Review the release brief for handoff.")}
              >
                Review the release brief
              </Button>
              <Button emphasis="quiet" onClick={() => start("Review the missing notes.", true)}>
                Simulate missing notes
              </Button>
            </Inline>
          </Stack>
        )}
        {request && state !== "stopped" && (
          <TaskList
            label="Review the release brief"
            tasks={[
              { id: "read", label: "Read the brief", detail: "Revision 7", state: "done" },
              {
                id: "review",
                label: "Check the handoff",
                state: state === "done" ? "done" : state === "failed" ? "failed" : "running",
              },
            ]}
          />
        )}
        {length > 0 && (
          <StreamingReply value={reply.slice(0, length)} active={state === "running"} />
        )}
        {state === "failed" && (
          <Inline>
            <Status tone="danger">Could not load the supporting notes.</Status>
            <Button emphasis="soft" onClick={() => start(request)}>
              Retry
            </Button>
          </Inline>
        )}
        {state === "stopped" && <Status>Request stopped.</Status>}
      </Surface>
      <Composer
        value={draft}
        onValueChange={setDraft}
        onSend={({ text }) => start(text)}
        pending={state === "running"}
        onStop={() => setState("stopped")}
      />
    </section>
  );
}
