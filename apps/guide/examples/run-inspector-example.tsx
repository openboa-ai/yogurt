import { CausalShutter, Stack, Status, Text } from "@openboa/yogurt";
import { useState } from "react";
import { RunInspector, type RunRecord } from "../../../packages/recipes/run-inspector/web";

const initialRuns: RunRecord[] = [
  {
    id: "run-3",
    title: "Release checklist · run 3",
    time: "Nov 20, 10:12 UTC",
    state: "blocked",
    summary:
      "Team drive access expired. Retry queues a fresh read of the notes. The previous checklist stays available.",
    canRetry: true,
    canCancel: true,
    steps: [
      {
        id: "scope",
        title: "Read project instructions",
        state: "complete",
        detail: "Revision 7 requires a launch date and a named support lead.",
      },
      {
        id: "read",
        title: "Read release notes",
        state: "failed",
        detail: "The workspace owner must reconnect Team drive. No checklist was written.",
      },
    ],
  },
  {
    id: "run-2",
    title: "Release checklist · run 2",
    time: "Nov 19, 16:04 UTC",
    state: "complete",
    summary: "Sol checked the four notes available on Nov 19.",
    result: (
      <Stack gap={4}>
        <Text variant="label">Release checklist · 4 reviewed · 2 open</Text>
        <Text variant="help">The launch date and support lead still need confirmation.</Text>
      </Stack>
    ),
    steps: [
      {
        id: "scope",
        title: "Read project instructions",
        state: "complete",
        detail: "Checked revision 6 of the release instructions.",
      },
      {
        id: "read",
        title: "Read release notes",
        state: "complete",
        detail: "Read the date, support, copy and distribution notes.",
      },
      {
        id: "review",
        title: "Write the checklist",
        state: "complete",
        detail: "Cleared copy and distribution. Flagged the two missing details for Sam Park.",
      },
    ],
  },
];

export function RunInspectorExample() {
  const [runs, setRuns] = useState(initialRuns);
  const [selectedId, setSelectedId] = useState(initialRuns[0]?.id ?? "");
  const [status, setStatus] = useState("");
  const queued = runs.find((run) => run.state === "queued");
  const history = queued
    ? runs.map((run) =>
        run.canRetry
          ? {
              ...run,
              canRetry: false,
              canCancel: false,
              summary: `Team drive access expired. ${queued.title} is already queued.`,
            }
          : run,
      )
    : runs;
  return (
    <Stack gap={12}>
      <RunInspector
        runs={history}
        selectedId={selectedId}
        onSelect={(id) => {
          setSelectedId(id);
          setStatus("");
        }}
        onRetry={(id) => {
          const original = history.find((run) => run.id === id);
          if (!original?.canRetry) return;
          const attempt = runs.length - initialRuns.length + 1;
          const retry: RunRecord = {
            id: `${original.id}-retry-${attempt}`,
            title: `Release checklist · retry ${attempt}`,
            time: "From run 3",
            state: "queued",
            summary: "Waiting to read the notes for run 3. Team drive access is still unverified.",
            canRetry: false,
            canCancel: true,
            steps: [],
          };
          setRuns([retry, ...runs]);
          setSelectedId(retry.id);
          setStatus("Retry queued in this preview.");
        }}
        onCancel={(id) => {
          if (!history.some((run) => run.id === id && run.canCancel)) return;
          setRuns((items) =>
            items.map((run) =>
              run.id === id
                ? {
                    ...run,
                    state: "cancelled",
                    summary:
                      run.state === "queued"
                        ? "Stopped before reading any notes. Run 3 is unchanged."
                        : "Stopped after the failed read. The previous checklist is unchanged.",
                    canCancel: false,
                    canRetry: false,
                  }
                : run,
            ),
          );
          setStatus("Run cancelled in this preview.");
        }}
      />
      <CausalShutter triggerKey={status}>{status && <Status>{status}</Status>}</CausalShutter>
    </Stack>
  );
}
