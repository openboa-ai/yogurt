import { Button, CausalShutter, Inline, Stack, Status, Text } from "@openboa/yogurt";
import { useState } from "react";
import { CollectionBrowser } from "../../../packages/recipes/collection-browser/web";
import { DecisionReview } from "../../../packages/recipes/decision-review/web";
import { type Preferences, ProjectSettings } from "../../../packages/recipes/project-settings/web";
import { WorkDirection } from "../../../packages/recipes/work-direction/web";
import { scopedExamples } from "./scoped-examples";

const initial: Preferences = { notify: true, digest: "weekly" };
const records = [
  { id: "release", title: "Release review", detail: "Sourdough" },
  { id: "intake", title: "Project intake", detail: "Meatball" },
  { id: "archive", title: "October notes", detail: "Yogurt", archived: true },
];
export function BlockExample({ id }: { id: string }) {
  const ScopedExample = scopedExamples[id];
  return ScopedExample ? <ScopedExample id={id} /> : <RecipeExample key={id} id={id} />;
}

function RecipeExample({ id }: { id: string }) {
  const [draft, setDraft] = useState(initial),
    [saved, setSaved] = useState(initial),
    [status, setStatus] = useState("");
  if (id === "project-settings")
    return (
      <Stack>
        <ProjectSettings
          draft={draft}
          saved={saved}
          onChange={(v) => {
            setDraft(v);
            setStatus("");
          }}
          onSave={(v) => {
            setSaved(v);
            setStatus("Settings saved");
          }}
        />
        {status && <Status>{status}</Status>}
      </Stack>
    );
  if (id === "collection-browser")
    return (
      <Stack>
        <CollectionBrowser
          title="Project views"
          records={records}
          onOpen={(key) => setStatus(`${records.find((r) => r.id === key)?.title} opened`)}
        />
        {status && <Status>{status}</Status>}
      </Stack>
    );
  if (id === "decision-review") return <WeeklyReview />;
  return id === "work-direction" ? (
    <DirectionExample />
  ) : (
    <Text role="status">Preview unavailable.</Text>
  );
}

function WeeklyReview() {
  const [archived, setArchived] = useState(false);
  const review = { id: "weekly-11-20", revision: "3" };
  return (
    <DecisionReview
      title="Weekly review"
      facts={[
        { id: "project", label: "Project", value: "Sourdough · Week of Nov 16" },
        { id: "owner", label: "Owner", value: "Sam Park" },
        { id: "reason", label: "Decisions", value: "All 6 recorded" },
        { id: "retained", label: "Follow-ups", value: "2 stay open in Tasks" },
        {
          id: "location",
          label: "Location",
          value: (
            <CausalShutter triggerKey={archived ? "archived" : "active"}>
              {archived ? "Archived views" : "Active views"}
            </CausalShutter>
          ),
        },
      ]}
      observation={{
        source: `Sample review log · Revision ${review.revision}`,
        asOf: "2026-11-20T09:42:00Z",
        timeLabel: "Nov 20, 09:42 UTC",
      }}
      decision={{
        ...review,
        title: archived ? "Restore the weekly review?" : "Archive the weekly review?",
        consequence: archived
          ? `Return revision ${review.revision} to Sourdough’s active views. Both follow-ups stay open.`
          : `Move revision ${review.revision} to Archived views. Both follow-ups stay open. You can restore this review here.`,
        confirmLabel: archived ? "Restore review" : "Archive review",
        available: true,
        reversibility: "reversible",
      }}
      result={archived ? "Review archived" : undefined}
      onConfirm={({ id, revision }) => {
        if (id === review.id && revision === review.revision) setArchived(!archived);
      }}
    />
  );
}

function DirectionExample() {
  const [source, setSource] = useState({
    objectId: "morning-brief",
    revision: "4",
    value: "Include all readings in the morning brief.",
  });
  const [draft, setDraft] = useState(source);
  const [status, setStatus] = useState("");
  const stale = draft.revision !== source.revision;
  return (
    <Stack gap={12}>
      <Stack gap={4}>
        <Text variant="label">REG-04 has no collection time</Text>
        <Text variant="help">Sol verified the other three readings in the station register.</Text>
      </Stack>
      <WorkDirection
        title="Morning brief"
        label="Inclusion rule"
        observed={source}
        draft={draft}
        scope="Kai will use this rule for today’s private draft only."
        unchanged="The register and future briefs stay unchanged."
        onChange={(next) => {
          setDraft(next);
          setStatus("");
        }}
        onDiscard={() => {
          setDraft(source);
          setStatus("");
        }}
        onSave={(next) => {
          if (next.objectId !== source.objectId || next.revision !== source.revision) return;
          const saved = { ...next, revision: String(Number(source.revision) + 1) };
          setSource(saved);
          setDraft(saved);
          setStatus(`Saved revision ${saved.revision} in this preview.`);
        }}
      />
      {stale ? (
        <Stack gap={6}>
          <Text variant="meta">Current rule · Revision {source.revision}</Text>
          <Text>{source.value}</Text>
          <Inline>
            <Button
              emphasis="soft"
              size="compact"
              onClick={() => setDraft({ ...source, value: draft.value })}
            >
              Keep my edit as a draft
            </Button>
          </Inline>
        </Stack>
      ) : (
        <Inline gap={8} align="center" justify="between">
          <CausalShutter triggerKey={status}>{status && <Status>{status}</Status>}</CausalShutter>
          <Button
            emphasis="quiet"
            size="compact"
            onClick={() => {
              const next = {
                ...source,
                revision: String(Number(source.revision) + 1),
                value: "Include readings with a verified timestamp.",
              };
              setSource(next);
              if (draft.value === source.value) setDraft(next);
              setStatus("");
            }}
          >
            Simulate a newer revision
          </Button>
        </Inline>
      )}
    </Stack>
  );
}
