import {
  AgentAvatar,
  EmptyResult,
  List,
  ResourceRow,
  Stack,
  Status,
  ThreadRow,
  WorkEvent,
  type WorkspaceResource,
} from "@openboa/yogurt";
import { useRef, useState } from "react";
import {
  ProjectWorkspace,
  type WorkspaceProject,
} from "../../../packages/recipes/project-workspace/web";

import { useWorkNotes } from "./agent-workspace-examples";

const sampleThread = {
  id: "release-review",
  title: "Review the release brief",
  preview: "Two checklist entries are open.",
  updatedAt: { dateTime: "2026-11-20T14:00:00+09:00", label: "Nov 20" },
  unread: true,
};
const sampleResource: WorkspaceResource = {
  id: "handoff",
  title: "Production handoff.pdf",
  kind: "file",
  detail: "Added Nov 20",
};

const initialProjects: WorkspaceProject[] = [
  {
    id: "sourdough",
    mark: "sourdough",
    title: "Sourdough",
    description: "Product releases and the decisions behind them.",
    sources: [
      sampleResource,
      { id: "guide", title: "Review guidelines", kind: "page", pinned: true },
      { id: "still", title: "Release artwork", kind: "image" },
      { id: "notes", title: "Current release notes", kind: "link" },
      { id: "queue", title: "Review queue", kind: "app", detail: "Shared workspace" },
      { id: "decision", title: "Release decision", kind: "output" },
    ],
    instructions:
      "Bring forward the decision and its source. Flag open questions before sending a draft.",
  },
  {
    id: "meatball",
    mark: "meatball",
    title: "Meatball",
    description: "Plan handoffs and follow ongoing work.",
    sources: [{ id: "handoff", title: "Meatball onboarding", kind: "page" }],
  },
  {
    id: "yogurt",
    mark: "yogurt",
    title: "Yogurt",
    description: "Design decisions and component notes.",
    sources: [],
  },
];

type Selection = { projectId: string; sourceId: string };

function ProjectWork({
  project,
  renderNote,
}: {
  project: WorkspaceProject;
  renderNote: ReturnType<typeof useWorkNotes>["renderNote"];
}) {
  const source = project.sources.find((item) => item.id === "handoff");
  if (!source) return <EmptyResult title="No work reported" />;
  const review = project.id === "sourdough";
  const owner = review ? "Kai" : "Sol";
  return (
    <Stack gap={12}>
      <WorkEvent
        variant="log"
        actor={{
          name: owner,
          avatar: <AgentAvatar agent={owner} label="" size={20} animated={false} />,
        }}
        event={{
          id: source.id,
          kind: review ? "review" : "handoff",
          title: review ? "Two release notes need review" : "Onboarding notes shared",
          detail: `Source · ${source.title}`,
        }}
      />
      {renderNote(review ? "release" : "onboarding")}
    </Stack>
  );
}

export function ProjectWorkspaceExample({ id }: { id: string }) {
  const [projects, setProjects] = useState(initialProjects);
  const [projectId, setProjectId] = useState("sourdough");
  const [selection, setSelection] = useState<Selection>();
  const [status, setStatus] = useState("");
  const [pinned, setPinned] = useState(false);
  const { renderNote } = useWorkNotes();
  const sequence = useRef(0);
  function updateProject(
    projectId: string,
    change: (project: WorkspaceProject) => WorkspaceProject,
  ) {
    setProjects((current) =>
      current.map((project) => (project.id === projectId ? change(project) : project)),
    );
  }

  if (id === "resource-row") {
    return (
      <Stack gap={12}>
        <List label="Sample project resources">
          <ResourceRow
            resource={{ ...sampleResource, pinned }}
            onOpen={() => setStatus("Production handoff.pdf opened")}
            onPinChange={(_, value) => {
              setPinned(value);
              setStatus(value ? "Resource pinned" : "Resource unpinned");
            }}
          />
        </List>
        {status && <Status>{status}</Status>}
      </Stack>
    );
  }

  if (id === "thread-row") {
    return (
      <Stack gap={12}>
        <List label="Sample threads">
          <ThreadRow
            thread={sampleThread}
            selected={Boolean(status)}
            onOpen={() => setStatus("Release brief opened")}
          />
        </List>
        {status && <Status>{status}</Status>}
      </Stack>
    );
  }

  return (
    <Stack gap={12}>
      <ProjectWorkspace
        projects={projects}
        projectId={projectId}
        renderWork={(project) => <ProjectWork project={project} renderNote={renderNote} />}
        selection={selection}
        onProjectChange={(next) => {
          setProjectId(next);
          setSelection(undefined);
          setStatus("");
        }}
        onAddSource={(projectId) => {
          const sourceId = `source-${++sequence.current}`;
          updateProject(projectId, (project) => ({
            ...project,
            sources: [
              { id: sourceId, title: "Project reference", kind: "link" },
              ...project.sources,
            ],
          }));
          setStatus("Project source added");
        }}
        onOpenSource={(projectId, sourceId) => {
          setSelection({ projectId, sourceId });
          setStatus("Project source opened");
        }}
        onPinSource={(projectId, sourceId, pinned) => {
          updateProject(projectId, (project) => ({
            ...project,
            sources: project.sources.map((row) => (row.id === sourceId ? { ...row, pinned } : row)),
          }));
          setStatus(pinned ? "Resource pinned" : "Resource unpinned");
        }}
        onShare={() => setStatus("Project sharing selected")}
      />
      {status && <Status>{status}</Status>}
    </Stack>
  );
}
