import * as Y from "@openboa/yogurt";
import { useState } from "react";
import { WorkDirection } from "../../../../packages/recipes/work-direction/web";
import {
  type AgentRecord,
  type BriefDecision,
  brief,
  confirmed,
  options,
  type ReviewState,
  stationCount,
  studioAgents,
  type studioFiles,
} from "./fixtures";

export type GateState = "pending" | BriefDecision["state"];
type StudioFile = (typeof studioFiles)[number];

export function buildKaiToolSteps(files: readonly StudioFile[]): Y.ToolStepRecord[] {
  const steps: Y.ToolStepRecord[] = [
    {
      id: "fetch-register",
      title: "Fetch research register",
      tool: "register.read",
      duration: "120ms",
      exitCode: 0,
      state: "done",
      args: `--date ${brief.date} --stations ${stationCount}`,
      stdout: `Loaded ${stationCount} observations for Nov 24 morning brief from shared research register.`,
      artifacts: [{ id: brief.id, label: "Morning brief.md", kind: "doc" }],
      source: "Research register",
      asOf: "08:12Z",
    },
    {
      id: "reconcile-readings",
      title: "Reconcile morning readings",
      tool: "reconcile.diff",
      duration: "210ms",
      exitCode: 0,
      state: "done",
      args: "--variance-cap 0.5%",
      stdout: `${confirmed.map(({ id }) => id).join(", ")} align within 0.4% variance across primary sensors.`,
      artifacts: [{ id: "log", label: "Observation log.csv", kind: "csv" }],
    },
    {
      id: "verify-timestamp",
      title: "Verify source timestamp · REG-04",
      tool: "sensor.verify",
      duration: "84ms",
      exitCode: 1,
      state: "failed",
      stderr: "REG-04 has no verified collection timestamp. This reading stays out of the brief.",
      artifacts: [{ id: "script", label: "validate-observations.ts", kind: "code" }],
    },
  ];
  return steps.map((step) => {
    const missing = step.artifacts?.find((source) => !files.some((file) => file.id === source.id));
    return missing
      ? { ...step, artifacts: [], detail: `${missing.label} is no longer in Files.` }
      : step;
  });
}

const briefDiffSample = `--- a/Morning brief.md
+++ b/Morning brief.md
@@ -12,4 +12,4 @@
${confirmed.map(({ id, time }) => ` ${id}  ${brief.date}T${time}Z  verified`).join("\n")}
-REG-04  pending timestamp  needs-attention
+REG-04  pending timestamp  excluded`;

function BriefRegister({ state }: { state: GateState }) {
  return (
    <div className="studio-register">
      <Y.Inline align="center" justify="between" gap={6}>
        <Y.Text variant="help">Research register</Y.Text>
        <Y.Text variant="meta" mono>
          24 Nov · 08:15Z · rev {brief.revision}
        </Y.Text>
      </Y.Inline>
      <Y.Heading level={3}>Morning brief</Y.Heading>
      <StationReadings state={state} />
    </div>
  );
}

function StationReadings({ state }: { state: GateState }) {
  return (
    <>
      <Y.Progress
        label="Verified readings"
        presentation="segmented"
        value={confirmed.length}
        max={stationCount}
        segments={stationCount}
        valueLabel={`${confirmed.length} of ${stationCount}`}
      />
      <table aria-label="Reading times in UTC">
        <tbody>
          {confirmed.map(({ id, time }) => (
            <tr key={id}>
              <th scope="row">{id}</th>
              <td>{time}Z</td>
              <td>Verified</td>
            </tr>
          ))}
          <tr>
            <th scope="row">REG-04</th>
            <td>Missing time</td>
            <td>
              <Y.CausalShutter triggerKey={state}>
                {state === "pending" ? "Unverified" : state === "held" ? "Held" : "Excluded"}
              </Y.CausalShutter>
            </td>
          </tr>
        </tbody>
      </table>
    </>
  );
}

export function KaiGateCard({
  overview = false,
  decision,
  onDecision,
  onInspectBrief,
}: {
  overview?: boolean;
  decision: BriefDecision | undefined;
  onDecision: (state: BriefDecision["state"]) => void;
  onInspectBrief: (source: HTMLElement) => void;
}) {
  const gateState = decision?.state ?? "pending";
  const badgeLabel = { approved: "Approved", held: "Held", pending: "Needs decision" }[gateState];
  const helpText = {
    approved: "Approved for handoff with three verified readings. REG-04 still lacks a timestamp.",
    held: "REG-04 is on hold until the station confirms its timestamp.",
    pending: "Three readings match. Approve the brief without REG-04 or wait for its timestamp.",
  }[gateState];

  return (
    <div className="studio-gate-card" data-state={gateState}>
      {overview ? (
        <BriefRegister state={gateState} />
      ) : (
        <Y.Inline className="studio-split" align="center" gap={8}>
          <Y.Inline gap={8} align="center">
            <Y.Heading level={4}>Source verification gate</Y.Heading>
            <Y.CausalShutter triggerKey={badgeLabel}>
              <Y.Badge tone={gateState === "approved" ? "success" : "warning"}>
                {badgeLabel}
              </Y.Badge>
            </Y.CausalShutter>
          </Y.Inline>
          <Y.ProvenanceBadge
            source="Research register"
            revision={`rev ${brief.revision}`}
            asOf={`${brief.date}T08:15Z`}
            timeLabel="08:15Z"
            status="unverified"
          />
        </Y.Inline>
      )}
      <Y.CausalShutter triggerKey={gateState}>
        <Y.Stack gap={10}>
          {overview && gateState !== "approved" && (
            <Y.Heading level={4}>
              {gateState === "held"
                ? "Waiting on the station"
                : "Approve the brief with three readings?"}
            </Y.Heading>
          )}
          <Y.Text variant="help" aria-live="polite" aria-atomic="true">
            {overview && gateState === "pending"
              ? "Approval leaves REG-04 out. Hold the brief to wait for its timestamp."
              : helpText}
          </Y.Text>
        </Y.Stack>
      </Y.CausalShutter>
      <Y.Inline justify="between" align="center" gap={8} className="studio-gate-actions">
        <Y.Button
          emphasis="quiet"
          size="compact"
          onClick={(event) => onInspectBrief(event.currentTarget)}
        >
          Inspect brief <Y.Icon name="arrow" />
        </Y.Button>
        {gateState !== "approved" && (
          <Y.Inline gap={8}>
            <Y.Button
              emphasis="soft"
              size="compact"
              disabled={gateState !== "pending"}
              onClick={() => onDecision("held")}
            >
              Hold REG-04
            </Y.Button>
            <Y.Button
              emphasis="filled"
              tone="brand"
              size="compact"
              onClick={() => onDecision("approved")}
            >
              Approve brief
            </Y.Button>
          </Y.Inline>
        )}
      </Y.Inline>
      <Y.CausalShutter mode="dither" triggerKey={Number(gateState === "approved")}>
        {decision?.state === "approved" && <Y.Receipt record={decision.receipt} />}
      </Y.CausalShutter>
    </div>
  );
}

export interface SavedReleaseDraft {
  readonly value: string;
  readonly revision: number;
}

interface WorkDetailProps {
  readonly item: AgentRecord;
  readonly decision: BriefDecision | undefined;
  readonly onDecision: (state: BriefDecision["state"]) => void;
  readonly review: ReviewState;
  readonly setReview: (state: ReviewState) => void;
  readonly files: readonly StudioFile[];
  readonly onOpenFile: (id: string) => void;
  readonly draft: string | undefined;
  readonly setDraft: (value: string | undefined) => void;
  readonly savedDraft: SavedReleaseDraft | undefined;
  readonly setSavedDraft: React.Dispatch<React.SetStateAction<SavedReleaseDraft | undefined>>;
}

function BriefEvidence({ decision, onDecision, files, onOpenFile }: WorkDetailProps) {
  const [inspect, setInspect] = useState(false);
  const [view, setView] = useState("Trace");
  const document = files.find((file) => file.id === brief.id);
  return (
    <>
      <KaiGateCard
        decision={decision}
        onDecision={onDecision}
        onInspectBrief={() => setInspect(true)}
      />
      <Y.Stack gap={10}>
        <Y.Inline align="center" justify="between" gap={8}>
          <Y.Heading level={4}>Brief evidence</Y.Heading>
          <Y.SegmentedControl
            label="Brief evidence"
            value={view}
            onValueChange={setView}
            options={options("Trace", "Diff")}
          />
        </Y.Inline>
        <Y.CausalShutter mode="dither" triggerKey={view}>
          {view === "Trace" ? (
            <Y.ExecutionTimeline
              label="Source checks"
              steps={buildKaiToolSteps(files)}
              streamState="complete"
              onOpenArtifact={onOpenFile}
            />
          ) : (
            <Y.Stack gap={8}>
              <Y.Inline className="studio-split" gap={8}>
                <Y.Text variant="meta">diff · Morning brief.md</Y.Text>
                <Y.CausalShutter triggerKey={Number(decision?.state === "approved")}>
                  <Y.Text variant="help">
                    {decision?.state === "approved" ? "Approved for handoff" : "Proposed change"}
                  </Y.Text>
                </Y.CausalShutter>
              </Y.Inline>
              <Y.DiffViewer
                diff={briefDiffSample}
                riskTier="medium"
                provenance={{
                  source: "Morning brief.md",
                  revision: `rev ${brief.revision}`,
                  asOf: "08:15Z",
                }}
              />
            </Y.Stack>
          )}
        </Y.CausalShutter>
      </Y.Stack>
      <Y.Dialog title="Morning brief.md" open={inspect} onOpenChange={setInspect}>
        <Y.Text>
          {document?.detail ??
            "The brief is no longer in Files. Source checks are still available."}
        </Y.Text>
      </Y.Dialog>
    </>
  );
}

function ObservationReview({
  item,
  decision,
  review,
  setReview,
  files,
  onOpenFile,
}: WorkDetailProps) {
  const log = files.find((file) => file.id === "log");
  const gateState: GateState = decision?.state ?? "pending";
  return (
    <Y.Stack className="studio-panel" gap={16}>
      <Y.Stack gap={6}>
        <Y.Inline className="studio-split" align="center" gap={8}>
          <Y.CausalShutter mode="optical" triggerKey={review}>
            <Y.Heading level={4}>
              <span aria-live="polite" aria-atomic="true">
                Review {review}
              </span>
            </Y.Heading>
          </Y.CausalShutter>
          {review !== "stopped" && (
            <Y.Inline gap={8}>
              <Y.Button
                size="compact"
                emphasis="soft"
                onClick={() => setReview(review === "running" ? "paused" : "running")}
              >
                {review === "running" ? "Pause" : "Resume"}
              </Y.Button>
              <Y.Button
                size="compact"
                emphasis="quiet"
                tone="danger"
                onClick={() => setReview("stopped")}
              >
                Abort
              </Y.Button>
            </Y.Inline>
          )}
        </Y.Inline>
        <Y.Text variant="help">{item.summary}</Y.Text>
      </Y.Stack>
      {log ? (
        <>
          <div className="studio-register">
            <StationReadings state={gateState} />
          </div>
          <Y.Inline className="studio-split" align="center" gap={8}>
            <Y.Button size="compact" emphasis="quiet" onClick={() => onOpenFile(log.id)}>
              Open {log.name} <Y.Icon name="arrow" />
            </Y.Button>
            <Y.CopyButton value={log.detail} presentation="quiet" errorLabel="Copy failed" />
          </Y.Inline>
        </>
      ) : (
        <Y.Text variant="help">The observation log is no longer in Files.</Y.Text>
      )}
    </Y.Stack>
  );
}

function ReleaseNotes({ item, draft, setDraft, savedDraft, setSavedDraft }: WorkDetailProps) {
  const baseline = savedDraft?.value ?? item.summary;
  const revision = savedDraft ? `${brief.revision}.${savedDraft.revision}` : brief.revision;
  const currentValue = draft ?? baseline;
  const hasSavedChange = Boolean(savedDraft && savedDraft.value !== item.summary);
  return (
    <Y.Stack gap={12}>
      <WorkDirection
        title="Weekly release notes"
        label="Release notes draft"
        observed={{ objectId: item.id, revision, value: baseline }}
        draft={{ objectId: item.id, revision, value: currentValue }}
        scope="Your edits stay in this sample until reload."
        unchanged="Noa’s original draft stays in the log."
        onChange={(next) => setDraft(next.value)}
        onDiscard={() => setDraft(undefined)}
        onSave={(next) => {
          setSavedDraft((previous) => ({
            value: next.value,
            revision: (previous?.revision ?? 0) + 1,
          }));
          setDraft(undefined);
        }}
      />
      {hasSavedChange && (
        <Y.Inline className="studio-split" align="center" gap={8}>
          <Y.Status tone="success">
            Saved locally in this sample. Noa’s original draft stays in the log.
          </Y.Status>
          <Y.Button
            emphasis="quiet"
            size="compact"
            onClick={() => {
              setSavedDraft(undefined);
              setDraft(undefined);
            }}
          >
            Restore Noa’s original
          </Y.Button>
        </Y.Inline>
      )}
    </Y.Stack>
  );
}

function WorkSource({ item, decision, files, onOpenFile }: WorkDetailProps) {
  const register = item.id === "kai";
  const source = files.find((file) => file.id === (register ? "log" : brief.id));
  const owner = studioAgents.find((agent) => agent.id === (register ? "sol" : "kai"));
  const state = decision?.state ?? "pending";
  const handoff = {
    pending: "Handoff is waiting for approval of the morning brief.",
    held: "The brief is on hold until the station confirms the REG-04 timestamp.",
    approved: "The brief was approved without REG-04. Its timestamp is still missing.",
  }[state];
  return (
    <Y.Stack className="studio-panel" gap={16}>
      <Y.Inline className="studio-split" align="center" gap={8}>
        <Y.Heading level={4}>{register ? "Research register" : "Morning brief"}</Y.Heading>
        <Y.Text variant="meta" mono>
          24 Nov · rev {brief.revision}
        </Y.Text>
      </Y.Inline>
      {register ? (
        <div className="studio-register">
          <StationReadings state={state} />
        </div>
      ) : (
        <Y.Stack gap={12}>
          {source && <Y.Text variant="reading">{source.detail}</Y.Text>}
          <Y.CausalShutter mode="optical" triggerKey={state}>
            <Y.Text variant="help" aria-live="polite" aria-atomic="true">
              {handoff}
            </Y.Text>
          </Y.CausalShutter>
        </Y.Stack>
      )}
      <Y.Inline className="studio-split" align="center" gap={8}>
        {owner && (
          <Y.Inline align="center" gap={6}>
            <Y.AgentAvatar agent={owner.art} size={24} label="" />
            <Y.Text variant="help">{owner.name}</Y.Text>
          </Y.Inline>
        )}
        {source ? (
          <Y.Button size="compact" emphasis="quiet" onClick={() => onOpenFile(source.id)}>
            Open {source.name} <Y.Icon name="arrow" />
          </Y.Button>
        ) : (
          <Y.Text variant="help">
            {register ? "The observation log" : "The brief"} is no longer in Files.
          </Y.Text>
        )}
      </Y.Inline>
    </Y.Stack>
  );
}

/** Show the selected agent’s work and only the actions available for that record. */
export function WorkDetail(props: WorkDetailProps) {
  const { item } = props;
  return (
    <Y.Stack gap={20}>
      <Y.Inline className="studio-split" align="center" gap={8}>
        <Y.Heading level={3} className="studio-heading">
          {item.topic}
        </Y.Heading>
        <Y.Inline gap={12} align="center">
          <Y.Text variant="help">{item.role}</Y.Text>
          {item.run && (
            <Y.Text variant="meta" mono>
              {item.run.id}
            </Y.Text>
          )}
        </Y.Inline>
      </Y.Inline>
      {item.run ? (
        <div className="studio-split-pane">
          <Y.Stack className="studio-work-detail" gap={20}>
            {item.id === "kai" && <BriefEvidence {...props} />}
            {item.id === "sol" && <ObservationReview {...props} />}
            {item.id === "noa" && <ReleaseNotes {...props} />}
          </Y.Stack>
          <WorkSource {...props} />
        </div>
      ) : (
        <Y.Text>{item.summary}</Y.Text>
      )}
    </Y.Stack>
  );
}
