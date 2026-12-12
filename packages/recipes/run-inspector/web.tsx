"use client";
import {
  Badge,
  Button,
  ButtonGroup,
  Card,
  EmptyResult,
  ExecutionTimeline,
  Heading,
  List,
  ListRow,
  Skeleton,
  Stack,
  Status,
  type Tone,
  type ToolStepRecord,
  type ToolStepState,
  type TraceEvent,
} from "@openboa/yogurt";
import { type ReactNode, useId } from "react";

const states = {
  queued: { label: "Queued", tone: "neutral" },
  running: { label: "Running", tone: "neutral" },
  blocked: { label: "Blocked", tone: "warning" },
  failed: { label: "Failed", tone: "danger" },
  complete: { label: "Complete", tone: "success" },
  cancelled: { label: "Cancelled", tone: "neutral" },
} satisfies Record<string, { label: string; tone: Tone }>;

type RunState = keyof typeof states;

export interface RunRecord {
  id: string;
  title: string;
  time?: string;
  state: RunState;
  summary?: string;
  steps: readonly TraceEvent[];
  result?: ReactNode;
  canRetry?: boolean;
  canCancel?: boolean;
  pending?: boolean;
}

function mapTraceState(state?: TraceEvent["state"]): ToolStepState {
  if (state === "working") return "running";
  if (state === "failed") return "failed";
  if (state === "flagged") return "cancelled";
  return "done";
}

function toToolSteps(steps: readonly TraceEvent[]): ToolStepRecord[] {
  return steps.map((step) => {
    const mapped = mapTraceState(step.state);
    const detailText = typeof step.detail === "string" ? step.detail : undefined;
    const richDetail =
      typeof step.detail !== "string" && step.detail != null ? step.detail : undefined;
    return {
      id: step.id,
      title: step.title,
      state: mapped,
      duration: step.latency,
      stdout: mapped === "failed" ? undefined : detailText,
      stderr: mapped === "failed" ? detailText : undefined,
      detail: richDetail,
    };
  });
}

function RunHistoryCard({
  runs,
  selectedId,
  onSelect,
  loading,
}: {
  runs: readonly RunRecord[];
  selectedId?: string;
  onSelect: (id: string) => void;
  loading?: boolean;
}) {
  return (
    <Card title="Run history" density="compact">
      {loading ? (
        <Skeleton label="Loading runs" />
      ) : runs.length === 0 ? (
        <EmptyResult title="No runs yet" />
      ) : (
        <List label="Runs" divided>
          {runs.map((run) => (
            <ListRow
              key={run.id}
              title={run.title}
              inlineMeta={<Badge tone={states[run.state].tone}>{states[run.state].label}</Badge>}
              description={run.time}
              current={run.id === selectedId}
              onActivate={() => onSelect(run.id)}
            />
          ))}
        </List>
      )}
    </Card>
  );
}

function resolveRunStreamState(state: RunState): "live" | "disconnected" | "complete" {
  if (state === "running") return "live";
  if (state === "blocked" || state === "failed") return "disconnected";
  return "complete";
}

function resolveUnavailableReason(state: RunState): string | undefined {
  if (state === "blocked") {
    return "Execution paused at a verification gate. Review findings before retrying.";
  }
  if (state === "failed") {
    return "Run halted with an error. Inspect step stderr before retrying.";
  }
  return undefined;
}

function canRetryRun(run: RunRecord, onRetry?: (id: string) => void): boolean {
  return Boolean(onRetry && run.canRetry && (run.state === "blocked" || run.state === "failed"));
}

function canCancelRun(run: RunRecord, onCancel?: (id: string) => void): boolean {
  return Boolean(
    onCancel &&
      run.canCancel &&
      (run.state === "queued" || run.state === "running" || run.state === "blocked"),
  );
}

function RunDetailActions({
  run,
  showCancel,
  showRetry,
  onCancel,
  onRetry,
}: {
  run: RunRecord;
  showCancel: boolean;
  showRetry: boolean;
  onCancel?: (id: string) => void;
  onRetry?: (id: string) => void;
}) {
  if (!showCancel && !showRetry) return undefined;
  return (
    <ButtonGroup label="Run actions" justify="end">
      {showCancel && onCancel && (
        <Button
          emphasis="quiet"
          size="compact"
          pending={run.pending}
          onClick={() => onCancel(run.id)}
        >
          Cancel run
        </Button>
      )}
      {showRetry && onRetry && (
        <Button
          emphasis="filled"
          tone="brand"
          pending={run.pending}
          onClick={() => onRetry(run.id)}
        >
          Retry run
        </Button>
      )}
    </ButtonGroup>
  );
}

function RunDetailCard({
  run,
  detailId,
  onRetry,
  onCancel,
  renderResult,
}: {
  run: RunRecord;
  detailId: string;
  onRetry?: (id: string) => void;
  onCancel?: (id: string) => void;
  renderResult?: (run: RunRecord) => ReactNode;
}) {
  const status = states[run.state];
  const showRetry = canRetryRun(run, onRetry);
  const showCancel = canCancelRun(run, onCancel);
  const actions = RunDetailActions({ run, showCancel, showRetry, onCancel, onRetry });

  return (
    <Card
      key={run.id}
      title={run.title}
      description={run.summary}
      headerAction={<Status tone={status.tone}>{status.label}</Status>}
      action={actions}
    >
      <Stack role="region" aria-labelledby={detailId} gap={12}>
        <span id={detailId} className="yg-sr-only">
          {run.title}
        </span>
        {run.steps.length > 0 && (
          <ExecutionTimeline
            label="Steps"
            steps={toToolSteps(run.steps)}
            streamState={resolveRunStreamState(run.state)}
            unavailableReason={resolveUnavailableReason(run.state)}
            onRetryStream={showRetry && onRetry && !run.pending ? () => onRetry(run.id) : undefined}
          />
        )}
        {(run.result != null || renderResult) && (
          <Stack gap={4}>
            <Heading level={4}>Result</Heading>
            {run.result}
            {renderResult?.(run)}
          </Stack>
        )}
      </Stack>
    </Card>
  );
}

export function RunInspector({
  runs,
  selectedId,
  onSelect,
  onRetry,
  onCancel,
  renderResult,
  loading,
}: {
  runs: readonly RunRecord[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onRetry?: (id: string) => void;
  onCancel?: (id: string) => void;
  renderResult?: (run: RunRecord) => ReactNode;
  loading?: boolean;
}) {
  const detailId = useId();
  const current = runs.find((run) => run.id === selectedId);
  return (
    <div className="yg-run-inspector">
      <section aria-label="Run history" className="yg-run-inspector-layout">
        <RunHistoryCard runs={runs} selectedId={selectedId} onSelect={onSelect} loading={loading} />
        {!loading &&
          runs.length > 0 &&
          (current ? (
            <RunDetailCard
              key={current.id}
              run={current}
              detailId={detailId}
              onRetry={onRetry}
              onCancel={onCancel}
              renderResult={renderResult}
            />
          ) : (
            <Card density="compact">
              <EmptyResult title="Select a run to see its details" />
            </Card>
          ))}
      </section>
    </div>
  );
}
