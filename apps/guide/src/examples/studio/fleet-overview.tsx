import * as Y from "@openboa/yogurt";
import { useState } from "react";
import { type ActivitySelection, CompanyActivity } from "./activity";
import {
  type AgentRecord,
  type BriefDecision,
  brief,
  type ReviewState,
  type studioFiles,
} from "./fixtures";
import { buildKaiToolSteps, type GateState, KaiGateCard } from "./work";

function parseVariant(variant: string): {
  form?: Y.LivingCultureForm;
  pigment?: Y.LivingCulturePigment;
} {
  const [rawForm, rawPigment] = variant.split("-");
  return {
    form: Y.LIVING_CULTURE_FORMS.find((item) => item === rawForm),
    pigment: Y.LIVING_CULTURE_PIGMENTS.find((item) => item === rawPigment),
  };
}

export interface StudioRun extends Y.FleetRunSummary {
  readonly source: AgentRecord & { run: NonNullable<AgentRecord["run"]> };
}

function summarizeBotRun(bot: AgentRecord, gateState: GateState, review: ReviewState): string {
  if (bot.id === "kai") {
    if (gateState === "approved") return "Brief approved with REG-04 excluded";
    if (gateState === "held") return "REG-04 held pending timestamp";
  }
  if (bot.id === "sol") {
    if (review !== "running") return `Observation review ${review}`;
    return gateState === "approved"
      ? "Checking the delayed station entry"
      : "Sharing observation checks with Kai";
  }
  return bot.run?.title ?? bot.summary;
}

export function buildFleetRuns(
  items: readonly AgentRecord[],
  gateState: GateState,
  review: ReviewState,
  gazeFor: (id: string) => Y.GazeState,
): StudioRun[] {
  return items
    .filter((bot): bot is StudioRun["source"] => !!bot.run)
    .map((bot) => {
      const { form, pigment } = parseVariant(bot.art);
      return {
        id: bot.id,
        agentId: bot.id,
        source: bot,
        form,
        pigment: bot.color ?? pigment,
        name: bot.name,
        roleLabel: bot.role,
        state: gazeFor(bot.id),
        summary: summarizeBotRun(bot, gateState, review),
        elapsed: bot.id === "kai" ? "414ms" : bot.id === "sol" ? "268ms" : bot.time,
        needsAction: bot.id === "kai" && gateState === "pending",
      };
    });
}

function runAvatar(run: Y.FleetRunSummary, size: number, animated = false) {
  return (
    <Y.LivingCultureAvatar
      seed={run.agentId}
      form={run.form}
      pigment={run.pigment}
      size={size}
      state={run.state}
      animated={animated}
      label=""
    />
  );
}

export function briefActivity(
  runs: readonly StudioRun[],
  gateState: GateState,
  review: ReviewState,
) {
  const transfers: Y.AgentMeshEdge[] =
    gateState === "approved"
      ? []
      : [
          {
            id: "observation-review",
            from: "sol",
            to: "kai",
            kind: "peer_review",
            active: review === "running",
            label: "Observation checks for the brief",
          },
          {
            id: "release",
            from: "kai",
            to: "noa",
            kind: "blocker",
            label: "Release notes await the brief",
          },
        ];
  const nodes = (animated: boolean): Y.AgentPulseNode[] =>
    runs.map((run) => ({
      id: run.id,
      name: run.name,
      role: run.roleLabel,
      statusLabel: run.summary,
      state: run.state,
      avatar: runAvatar(run, 36, animated),
    }));
  return { nodes, transfers };
}

export function WorkOverview({
  visible,
  selection,
  runs,
  unassigned,
  decisions,
  files,
  activity,
  onDecision,
  openWork,
}: {
  visible: boolean;
  selection: ActivitySelection;
  runs: readonly StudioRun[];
  unassigned: readonly AgentRecord[];
  decisions: readonly BriefDecision[];
  files: typeof studioFiles;
  activity: ReturnType<typeof briefActivity>;
  onDecision: (state: BriefDecision["state"]) => void;
  openWork: (id: string) => void;
}) {
  const [inspect, setInspect] = useState<string | null>(null);
  const gateState = decisions[0]?.state ?? "pending";
  const records = [
    ...decisions.map(({ title, receipt }) => ({
      id: receipt.id,
      title,
      actor: { name: "You", avatar: <Y.Icon name="person" /> },
      topic: "Morning brief",
      evidence: <Y.Receipt record={receipt} />,
    })),
    ...runs.map((run) => ({
      ...run.source.run,
      actor: { name: run.name, avatar: runAvatar(run, 22) },
      topic: run.source.topic,
      evidence:
        run.source.run.id === brief.runId ? (
          <Y.ExecutionTimeline
            label="Source checks"
            steps={buildKaiToolSteps(files)}
            streamState="complete"
          />
        ) : (
          <Y.Text>{run.source.summary}</Y.Text>
        ),
    })),
  ];
  const inspected = records.find((entry) => entry.id === inspect);
  return (
    <div className="studio-overview">
      {visible && (
        <Y.Surface className="studio-brief" gap={12}>
          <KaiGateCard
            decision={decisions[0]}
            onDecision={onDecision}
            onInspectBrief={() => setInspect(brief.runId)}
            overview
          />
          <Y.Inline className="studio-brief-owner" justify="between" gap={6}>
            <Y.Inline>
              <Y.AgentAvatar
                agent="arch-sage"
                size={26}
                state={gateState === "approved" ? "done" : "waiting"}
                label=""
              />
              <Y.Text variant="help">Kai · Research lead</Y.Text>
            </Y.Inline>
            <Y.Button emphasis="quiet" onClick={() => openWork("kai")}>
              View Kai’s work <Y.Icon name="arrow" />
            </Y.Button>
          </Y.Inline>
        </Y.Surface>
      )}
      <CompanyActivity
        selection={selection}
        visible={visible}
        brief={(playing) => [
          ...activity.nodes(playing),
          ...unassigned.map((item) => ({
            id: item.id,
            name: item.name,
            agent: item.art,
            role: item.role,
            statusLabel: item.topic,
          })),
        ]}
        transfers={activity.transfers}
        openWork={openWork}
        assignments={records.map(({ id, actor, title, topic }) => (
          <Y.WorkEvent
            key={id}
            variant="log"
            actor={actor}
            event={{ id, title, kind: "task", reference: id }}
            actions={
              <Y.Text className="studio-department" variant="help">
                {topic}
              </Y.Text>
            }
            onOpen={setInspect}
          />
        ))}
      />
      {visible && inspected && (
        <Y.Dialog
          title={
            inspected.id === brief.runId ? `Morning brief · rev ${brief.revision}` : inspected.topic
          }
          open
          onOpenChange={(open) => {
            if (!open) setInspect(null);
          }}
        >
          <Y.Stack gap={8}>
            <Y.Text variant="help">
              {inspected.actor.name} · {inspected.title}
            </Y.Text>
            {inspected.evidence}
          </Y.Stack>
        </Y.Dialog>
      )}
    </div>
  );
}
