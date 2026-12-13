import {
  AgentAvatar,
  AgentMesh,
  type AgentMeshEdge,
  type AgentSummary,
  Button,
  ButtonGroup,
  Card,
  Dialog,
  Heading,
  Icon,
  Inline,
  Notice,
  Progress,
  ProjectMark,
  RecordFacts,
  RuntimePanel,
  Stack,
  Text,
  WorkEvent,
} from "@openboa/yogurt";
import { useLayoutEffect, useRef, useState } from "react";
import { AgentWorkspace } from "../../../../packages/recipes/agent-workspace/web";

import {
  type DirectionDraft,
  WorkDirection,
} from "../../../../packages/recipes/work-direction/web";

const register = { source: "Research register", asOf: "2026-11-21T12:00:00Z" };
const initialRevision = 4;
const initialBrief = {
  objectId: "research-brief",
  revision: `2.${initialRevision}`,
  value: "Which readings are missing a source?",
} as const;
interface Observation extends AgentSummary {
  readonly eventId: string;
  readonly brief?: Readonly<DirectionDraft>;
}
const observations: readonly Observation[] = [
  {
    eventId: "brief-review-request",
    brief: initialBrief,
    id: "kai",
    name: "Kai",
    art: "Kai",
    role: "Research",
    group: "Research desk",
    state: "waiting",
    pinned: true,
    preview: "Two observations need review.",
  },
  {
    eventId: "register-import",
    id: "sol",
    name: "Sol",
    art: "Sol",
    role: "Data review",
    group: "Research desk",
    state: "done",
    preview: "The latest import is ready.",
  },
  {
    eventId: "source-comparison",
    brief: initialBrief,
    id: "reconciliation",
    name: "Vale",
    art: "round-star-right",
    role: "Reconciliation",
    group: "Operations",
    state: "working",
    preview: "Comparing source records.",
  },
];
// This sample transfer to Vale continues independently of the question's review.
const sourceTransfer: AgentMeshEdge = {
  id: "check",
  from: "kai",
  to: "reconciliation",
  kind: "peer_review",
  label: "Transferring records for source comparison",
  active: true,
};
const results: Record<string, string> = {
  kai: "Two readings in the morning brief lack sources. The draft stays private during review.",
  sol: "The import retains source names and observation times where available.",
  reconciliation:
    "Two missing sources are being checked against the original register. The brief stays private.",
};
function reviewsDraft(id: string) {
  return id === "kai" || id === "reconciliation";
}

export function SourdoughPreview() {
  const [current, setCurrent] = useState<string>();
  const [question, setQuestion] = useState<string>(initialBrief.value);
  const [draft, setDraft] = useState<DirectionDraft>();
  const [revision, setRevision] = useState(initialRevision);
  const [reviews, setReviews] = useState<readonly (DirectionDraft & typeof register)[]>([]);
  const [inspected, setInspected] = useState<string>();
  const receipt = reviews.find((review) => `review-${review.revision}` === inspected);
  const observation = observations.find((event) => event.eventId === inspected);
  const brief = `Research brief 2.${revision}`;
  const observed = { objectId: initialBrief.objectId, revision: `2.${revision}`, value: question };
  const reviewed = reviews.some((review) => review.revision === observed.revision);
  const sentence = useRef<HTMLDivElement>(null);
  const editing = draft !== undefined;
  const previous = useRef(editing);
  useLayoutEffect(() => {
    if (previous.current === editing) return;
    previous.current = editing;
    sentence.current?.querySelector<HTMLElement>(editing ? "textarea" : "button")?.focus();
  }, [editing]);
  const team = observations.map((agent): AgentSummary => {
    if (reviewed && agent.id === "kai")
      return {
        ...agent,
        state: "done",
        preview: "Review recorded. Two readings still lack sources.",
      };
    return agent;
  });
  return (
    <Stack gap={16} className="template-sourdough">
      <Inline className="template-sourdough-title">
        <ProjectMark project="sourdough" label="" size={48} />
        <Stack gap={4}>
          <Heading>Sourdough</Heading>
          <Text variant="help">Research workspace · Sample data</Text>
        </Stack>
      </Inline>
      <AgentWorkspace
        agents={team}
        currentId={current}
        onSelectAgent={setCurrent}
        onShowOverview={() => setCurrent(undefined)}
        overview={
          <div className="yg-work-spread">
            <Stack gap={24} className="yg-work-brief">
              <Stack gap={8}>
                <Heading level={2}>18 of 20 observations have a source</Heading>
                <Progress
                  label="Research register · 12:00"
                  value={18}
                  max={20}
                  presentation="segmented"
                  segments={20}
                  valueLabel="2 missing"
                />
              </Stack>
              <div ref={sentence}>
                {draft === undefined ? (
                  <Card className="yg-direction">
                    <Stack gap={12}>
                      <div className="yg-direction-heading">
                        <Text variant="label">{brief} · Private</Text>
                        <Text variant="meta">Review question</Text>
                      </div>
                      <Button
                        aria-label={`Edit review question. ${question}`}
                        className="yg-direction-read"
                        emphasis="quiet"
                        onClick={() => setDraft(observed)}
                      >
                        <span>{question}</span>
                        <Icon name="edit" size={16} />
                      </Button>
                      <Text variant="help" role="status">
                        {revision === initialRevision
                          ? "Kai reviews the question. Vale checks sources."
                          : "Saved for Kai and Vale. Sol’s import stays unchanged."}
                      </Text>
                    </Stack>
                  </Card>
                ) : (
                  <WorkDirection
                    title="Research brief"
                    label="Review question"
                    observed={observed}
                    draft={draft}
                    scope={
                      <span>
                        <strong>Kai and Vale</strong> will use this question in the private draft.
                      </span>
                    }
                    unchanged={
                      <span>
                        <strong>Sol’s import</strong> and published reports stay unchanged.
                      </span>
                    }
                    onChange={setDraft}
                    onDiscard={() => setDraft(undefined)}
                    onSave={(next) => {
                      setQuestion(next.value);
                      setRevision((value) => value + 1);
                      setDraft(undefined);
                    }}
                  />
                )}
              </div>
            </Stack>
            <AgentMesh
              label="Research team"
              variant="pulse"
              nodes={team.map((agent) => ({
                id: agent.id,
                name: agent.name,
                agent: agent.art,
                role: agent.role,
                state: agent.state,
                focusTitle: agent.preview,
              }))}
              edges={[
                {
                  id: "import",
                  from: "sol",
                  to: "kai",
                  kind: "peer_review",
                  label: "Imported observations",
                },
                sourceTransfer,
              ]}
              onOpenNode={setCurrent}
            />
            <Stack gap={4} role="log" aria-label="Recent work">
              <Heading level={4}>Research log</Heading>
              {observations.map((agent) => (
                <WorkEvent
                  key={agent.eventId}
                  variant="log"
                  actor={{
                    name: agent.name,
                    avatar: (
                      <AgentAvatar
                        agent={agent.art}
                        size={22}
                        label=""
                        state={agent.state}
                        animated={false}
                      />
                    ),
                  }}
                  event={{
                    id: agent.eventId,
                    title: agent.preview ?? agent.name,
                    kind: "task",
                  }}
                  actions={
                    agent.brief ? (
                      <Text mono variant="meta">
                        v{agent.brief.revision}
                      </Text>
                    ) : (
                      <Text variant="meta">Import</Text>
                    )
                  }
                  onOpen={setInspected}
                />
              ))}
              {reviews.map((review) => (
                <WorkEvent
                  key={review.revision}
                  variant="log"
                  actor={{ name: "You" }}
                  event={{
                    id: `review-${review.revision}`,
                    title: `Reviewed research brief ${review.revision}.`,
                    kind: "review",
                    reference: review.source,
                  }}
                  onOpen={setInspected}
                />
              ))}
            </Stack>
          </div>
        }
        renderWork={(agent) => (
          <Stack gap={16} key={agent.id}>
            <Heading level={4}>{agent.role}</Heading>
            <Text>
              {reviewed && agent.id === "kai"
                ? "Review recorded for the private draft. Two observations still have no source."
                : results[agent.id]}
            </Text>
            {reviewsDraft(agent.id) && (
              <Text variant="help">
                Current · {brief} · Review question · {question}
              </Text>
            )}
            {agent.id === "kai" && (
              <Notice
                title={reviewed ? "Review recorded" : "Review needed"}
                tone="neutral"
                action={
                  !reviewed ? (
                    <ButtonGroup label="Research review">
                      <Button emphasis="soft" onClick={() => setCurrent(undefined)}>
                        Review later
                      </Button>
                      <Button
                        onClick={() =>
                          setReviews((items) => [...items, { ...observed, ...register }])
                        }
                      >
                        Mark reviewed
                      </Button>
                    </ButtonGroup>
                  ) : undefined
                }
              >
                The two missing sources stay flagged. Acknowledging this draft does not share it.
              </Notice>
            )}
          </Stack>
        )}
        renderRuntime={(agent) => (
          <RuntimePanel
            title="Review inspector"
            state="available"
            detail={`Source context for ${agent.name}.`}
            preview={
              <RecordFacts
                title={reviewsDraft(agent.id) ? brief : "Observation import"}
                facts={[
                  { id: "source", label: "Source", value: register.source },
                  { id: "coverage", label: "Coverage", value: "18 of 20 observations" },
                ]}
                {...register}
              />
            }
          />
        )}
      />
      {observation && (
        <Dialog
          open
          title={`${observation.name} · ${observation.brief ? `Research brief ${observation.brief.revision}` : "Observation import"}`}
          onOpenChange={(open) => {
            if (!open) setInspected(undefined);
          }}
        >
          <Stack gap={12}>
            <Inline align="center">
              <AgentAvatar
                agent={observation.art}
                size={28}
                label=""
                state={observation.state}
                animated={false}
              />
              <Text variant="label">{observation.preview}</Text>
            </Inline>
            {observation.brief && <Text>{observation.brief.value}</Text>}
            <Text variant="help">{results[observation.id]}</Text>
            <Text variant="meta">
              {register.source} · <time dateTime={register.asOf}>{register.asOf}</time>
            </Text>
          </Stack>
        </Dialog>
      )}
      {receipt && (
        <Dialog
          open
          title={`Review · Research brief ${receipt.revision}`}
          onOpenChange={(open) => {
            if (!open) setInspected(undefined);
          }}
        >
          <Stack gap={12}>
            <Text>{receipt.value}</Text>
            <Text variant="help">Two sources were missing. The draft stayed private.</Text>
            <Text variant="meta">
              {receipt.source} · <time dateTime={receipt.asOf}>{receipt.asOf}</time>
            </Text>
          </Stack>
        </Dialog>
      )}
    </Stack>
  );
}
