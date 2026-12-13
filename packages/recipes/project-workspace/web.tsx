"use client";

import {
  Button,
  CausalShutter,
  EmptyResult,
  FilterBar,
  Heading,
  List,
  type Project,
  ProjectMark,
  ResourceRow,
  resourceLabels,
  SearchField,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarItem,
  SidebarLayout,
  SidebarTrigger,
  Stack,
  Tabs,
  Text,
  type WorkspaceResource,
} from "@openboa/yogurt";
import { Fragment, type ReactNode, useState } from "react";

export interface WorkspaceProject {
  id: string;
  title: string;
  description?: string;
  mark?: Project;
  sources: readonly WorkspaceResource[];
  instructions?: string;
}

export interface ProjectWorkspaceProps {
  projects: readonly WorkspaceProject[];
  projectId: string | null;
  onProjectChange: (projectId: string) => void;
  selection?: { projectId: string; sourceId?: string };
  onOpenSource?: (projectId: string, sourceId: string) => void;
  onPinSource?: (projectId: string, sourceId: string, pinned: boolean) => void;
  onAddSource?: (projectId: string) => void;
  onEditInstructions?: (projectId: string) => void;
  onShare?: (projectId: string) => void;
  onCreateProject?: () => void;
  /** Open the project's work alongside its sources and instructions. */
  renderWork?: (project: WorkspaceProject) => ReactNode;
}

function matches(query: string, ...fields: (string | undefined)[]) {
  return fields.join(" ").toLowerCase().includes(query.trim().toLowerCase());
}

function ProjectSourcesPanel({
  project,
  selectedSourceId,
  onOpenSource,
  onPinSource,
  addSource,
}: {
  project: WorkspaceProject;
  selectedSourceId: string | undefined;
  onOpenSource: ProjectWorkspaceProps["onOpenSource"];
  onPinSource: ProjectWorkspaceProps["onPinSource"];
  addSource?: ReactNode;
}) {
  const [search, setSearch] = useState("");
  const onOpen = onOpenSource?.bind(null, project.id);
  const onPinChange = onPinSource?.bind(null, project.id);
  const sources = project.sources.filter((row) =>
    matches(search, row.title, resourceLabels[row.kind], row.detail),
  );
  return (
    <Stack gap={12}>
      {project.sources.length > 0 && (
        <FilterBar
          label="Find a project source"
          hiddenLabel
          placeholder="Find a project source..."
          query={search}
          onQueryChange={setSearch}
        >
          {addSource}
        </FilterBar>
      )}
      {sources.length > 0 ? (
        <List label={`${project.title} sources`}>
          {sources.map((resource) => (
            <ResourceRow
              key={resource.id}
              resource={resource}
              selected={resource.id === selectedSourceId}
              {...(onOpen && { onOpen })}
              {...(onPinChange && { onPinChange })}
            />
          ))}
        </List>
      ) : search.trim() ? (
        <EmptyResult query={search} onClear={() => setSearch("")} />
      ) : (
        <EmptyResult title="No project sources yet" action={addSource}>
          Add files, links or saved work for this project.
        </EmptyResult>
      )}
    </Stack>
  );
}

function useProjectPanel(projectId: string, firstTab: string) {
  const [{ id, tab, pass }, setPanel] = useState({ id: projectId, tab: firstTab, pass: 0 });
  const visibleTab = tab === "sources" || tab === "instructions" ? tab : firstTab;
  if (id !== projectId) {
    // Tabs already reveals an incoming tab. Wipe only a replacement in the same slot.
    setPanel({ id: projectId, tab: firstTab, pass: visibleTab === firstTab ? pass + 1 : pass });
  }
  return { visibleTab, pass, setTab: (tab: string) => setPanel({ id, tab, pass }) };
}

function ProjectView({
  project,
  selection,
  onOpenSource,
  onPinSource,
  onAddSource,
  onEditInstructions,
  onShare,
  renderWork,
}: Omit<ProjectWorkspaceProps, "projects" | "projectId" | "onProjectChange" | "onCreateProject"> & {
  project: WorkspaceProject;
}) {
  const { visibleTab, pass, setTab } = useProjectPanel(project.id, renderWork ? "work" : "sources");
  const current = selection?.projectId === project.id ? selection : undefined;
  const addSource = onAddSource && (
    <Button emphasis="soft" size="compact" onClick={() => onAddSource(project.id)}>
      Add source
    </Button>
  );
  const editInstructions = onEditInstructions && (
    <Button emphasis="soft" size="compact" onClick={() => onEditInstructions(project.id)}>
      Edit instructions
    </Button>
  );
  const sources = (
    <ProjectSourcesPanel
      key={project.id}
      project={project}
      selectedSourceId={current?.sourceId}
      onOpenSource={onOpenSource}
      onPinSource={onPinSource}
      addSource={addSource}
    />
  );
  const firstPanel = (
    <CausalShutter mode="dither" triggerKey={pass}>
      <Fragment key={project.id}>{renderWork ? renderWork(project) : sources}</Fragment>
    </CausalShutter>
  );

  return (
    <Stack gap={16} className="yg-project-view">
      <header className="yg-project-header">
        <div className="yg-project-identity">
          {project.mark && <ProjectMark project={project.mark} label="" />}
          <div>
            <CausalShutter triggerKey={project.title}>
              <Heading level={2}>{project.title}</Heading>
            </CausalShutter>
            <CausalShutter triggerKey={project.description ?? ""}>
              {project.description && (
                <Text variant="help" className="yg-project-description">
                  {project.description}
                </Text>
              )}
            </CausalShutter>
          </div>
        </div>
        {onShare && (
          <Button emphasis="quiet" size="compact" onClick={() => onShare(project.id)}>
            Share
          </Button>
        )}
      </header>
      <Tabs
        label="Project content"
        presentation="underline"
        value={visibleTab}
        onValueChange={setTab}
        items={[
          ...(renderWork ? [{ id: "work", label: "Work", panel: firstPanel }] : []),
          {
            id: "sources",
            label: "Sources",
            panel: renderWork ? sources : firstPanel,
          },
          {
            id: "instructions",
            label: "Instructions",
            panel: project.instructions ? (
              <Stack gap={12}>
                <Text className="yg-project-instructions">{project.instructions}</Text>
                {editInstructions && <div>{editInstructions}</div>}
              </Stack>
            ) : (
              <EmptyResult title="No instructions yet" action={editInstructions}>
                Set guidelines for work in this project.
              </EmptyResult>
            ),
          },
        ]}
      />
    </Stack>
  );
}

export function ProjectWorkspace({
  projects,
  projectId,
  onProjectChange,
  onCreateProject,
  ...view
}: ProjectWorkspaceProps) {
  const [query, setQuery] = useState("");
  const project = projects.find((row) => row.id === projectId);
  const shown = projects.filter((row) => matches(query, row.title, row.description));
  return (
    <section aria-label="Project workspace" className="yg-project-workspace">
      <SidebarLayout
        label="Project directory"
        variant="flat"
        width="12.5rem"
        navigation={
          <>
            <SidebarHeader>
              <Stack gap={8}>
                <Heading level={4}>Projects</Heading>
                {projects.length > 0 && (
                  <SearchField
                    label="Find a project"
                    placeholder="Find a project"
                    hiddenLabel
                    size="compact"
                    value={query}
                    onValueChange={setQuery}
                  />
                )}
              </Stack>
            </SidebarHeader>
            <SidebarContent label="Available projects">
              {shown.map((row) => (
                <SidebarItem
                  key={row.id}
                  label={row.title}
                  active={row.id === projectId}
                  icon={row.mark && <ProjectMark project={row.mark} label="" size={20} />}
                  onSelect={() => onProjectChange(row.id)}
                />
              ))}
              {!shown.length && query.trim() && (
                <EmptyResult query={query} onClear={() => setQuery("")} />
              )}
            </SidebarContent>
            {onCreateProject && (
              <SidebarFooter>
                <Button emphasis="quiet" size="compact" onClick={onCreateProject}>
                  New project
                </Button>
              </SidebarFooter>
            )}
          </>
        }
      >
        <Stack gap={12} className="yg-project-main">
          <div>
            <SidebarTrigger label="Projects" showLabel />
          </div>
          {project ? (
            <ProjectView project={project} {...view} />
          ) : (
            <EmptyResult title={projects.length ? "Choose a project" : "No projects available"}>
              {projects.length
                ? "Pick an available project to see its work and sources."
                : "A project will appear here once it is available to you."}
            </EmptyResult>
          )}
        </Stack>
      </SidebarLayout>
    </section>
  );
}
